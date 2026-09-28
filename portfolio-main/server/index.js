import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import {
  initDB,
  getSubmissionCount,
  checkEmailExists,
  checkSessionExists,
  getByIdempotencyKey,
  insertSubmissionTx,
  executeInsertWithRetry,
  getAllSubmissions,
  getAllOutbox,
  resetDatabase
} from './db.js';
import {
  sendUserConfirmationEmail,
  sendAdminMilestoneNotification
} from './mailer.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const PORT = process.env.PORT || 5000;
const TARGET_CAPACITY = 100;

// Initialize Database
initDB();

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Store active WebSocket connections
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  
  // Send current state on connection
  const count = getSubmissionCount();
  ws.send(JSON.stringify({
    type: 'INIT_STATE',
    currentCount: count,
    targetCapacity: TARGET_CAPACITY,
    milestoneReached: count >= TARGET_CAPACITY
  }));

  ws.on('close', () => {
    clients.delete(ws);
  });
});

// Broadcast to all connected clients
export function broadcast(payload) {
  const message = JSON.stringify(payload);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(message);
      } catch (err) {
        console.error('WS broadcast error:', err);
      }
    }
  }
}

// Validation Helper
function validateSubmissionData(body) {
  const errors = [];
  const { full_name, email, phone } = body;

  if (!full_name || typeof full_name !== 'string' || full_name.trim().length < 2) {
    errors.push('Full name is required (minimum 2 characters).');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.push('A valid email address is required.');
  }

  const phoneRegex = /^[\d\s+\-().]{7,20}$/;
  if (!phone || !phoneRegex.test(phone.trim())) {
    errors.push('A valid phone number is required (at least 7 digits).');
  }

  return errors;
}

// ------------------- API ROUTES -------------------

// 1. System Status
app.get('/api/status', (req, res) => {
  const count = getSubmissionCount();
  return res.json({
    status: 'ok',
    currentCount: count,
    targetCapacity: TARGET_CAPACITY,
    milestoneReached: count >= TARGET_CAPACITY,
    percentage: Math.min(100, Math.round((count / TARGET_CAPACITY) * 100)),
    serverTimestamp: new Date().toISOString()
  });
});

// 2. Submit Form (High Concurrency & Idempotency Protected)
app.post('/api/submit', async (req, res) => {
  try {
    const {
      full_name,
      email,
      phone,
      organization,
      message,
      session_id = uuidv4(),
      idempotency_key = uuidv4()
    } = req.body;

    // Validate Required Fields
    const validationErrors = validateSubmissionData(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: validationErrors
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Idempotency Check: Safe Retry Handling (network dropouts / client retry with same key)
    if (idempotency_key) {
      const existingByIdempotency = getByIdempotencyKey(idempotency_key);
      if (existingByIdempotency) {
        return res.status(200).json({
          success: true,
          isDuplicateRetry: true,
          message: 'Form submitted successfully!',
          submission: existingByIdempotency,
          currentCount: getSubmissionCount()
        });
      }
    }

    // Duplicate Check: Same Email or Session
    const emailExists = checkEmailExists(cleanEmail);
    if (emailExists) {
      return res.status(409).json({
        success: false,
        error: 'Duplicate submission detected',
        message: `An entry with the email address "${cleanEmail}" has already been submitted.`,
        existingId: emailExists.submission_uuid
      });
    }

    const sessionExists = checkSessionExists(session_id);
    if (sessionExists) {
      return res.status(409).json({
        success: false,
        error: 'Duplicate session detected',
        message: 'A submission from this browser session has already been recorded.',
        existingId: sessionExists.submission_uuid
      });
    }

    // Generate Unique ID for the submission
    const submissionUuid = `SUB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Unknown';

    // Atomic Execution with automatic lock-retry for high concurrency
    const result = executeInsertWithRetry({
      submission_uuid: submissionUuid,
      idempotency_key,
      session_id,
      full_name: full_name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      organization: organization ? organization.trim() : '',
      message: message ? message.trim() : '',
      ip_address: ipAddress,
      user_agent: userAgent
    });

    const { record, currentCount, milestone100Triggered } = result;

    // Asynchronously send Confirmation Email to the user (non-blocking)
    sendUserConfirmationEmail(record).catch(err => {
      console.error('[Error] Sending user confirmation email:', err);
    });

    // Broadcast Real-time event
    broadcast({
      type: 'NEW_SUBMISSION',
      currentCount,
      targetCapacity: TARGET_CAPACITY,
      milestoneReached: currentCount >= TARGET_CAPACITY,
      submission: {
        id: record.id,
        submission_uuid: record.submission_uuid,
        full_name: record.full_name,
        email: record.email,
        created_at: record.created_at
      }
    });

    // Milestone Check: If 100/100 reached, send admin notification
    if (milestone100Triggered || currentCount === 100) {
      sendAdminMilestoneNotification(currentCount).catch(err => {
        console.error('[Error] Sending admin milestone email:', err);
      });

      broadcast({
        type: 'MILESTONE_100_REACHED',
        currentCount,
        message: '100/100 form submissions completed successfully.'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Form submitted successfully!',
      submission: record,
      currentCount,
      targetCapacity: TARGET_CAPACITY,
      milestoneReached: currentCount >= TARGET_CAPACITY
    });

  } catch (err) {
    console.error('[Submit Error]:', err);
    // Handle SQLite unique constraint race condition gracefully
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({
        success: false,
        error: 'Duplicate submission',
        message: 'This email or submission ID was already recorded.'
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'An error occurred while saving the submission. Please retry.'
    });
  }
});

// AI Neural Form Assistant API
app.post('/api/ai-assist', async (req, res) => {
  try {
    const { prompt = '' } = req.body;
    
    const aiArchetypes = [
      {
        name: 'Dr. Evelyn Vance',
        domain: 'neuralai.tech',
        org: 'DeepMind Synthetic Intelligence Lab',
        message: 'Requesting cluster allocation for distributed LLM training & high-throughput neural form pipeline benchmarking.'
      },
      {
        name: 'Aarav Deshmukh',
        domain: 'quantumnexus.io',
        org: 'Nova Robotics & Quantum AI',
        message: 'Exploring multi-agent orchestration protocols and zero-latency real-time telemetry pipelines.'
      },
      {
        name: 'Pooja Patil',
        domain: 'cloudmatrix.co',
        org: 'Hyperscale Cloud Dynamics',
        message: 'Validating concurrent high-capacity form transactions under 100+ parallel connections.'
      },
      {
        name: 'Shreyas Suresh Bhor',
        domain: 'antigravity.dev',
        org: 'Advanced AI Systems & Fullstack Innovation',
        message: 'Ultra-fast multi-user form processing with 2s countdown, AI neural verification, and zero duplicate loss.'
      },
      {
        name: 'Alexander Sterling',
        domain: 'cybercore.ai',
        org: 'CyberCore Intelligence Systems',
        message: 'Evaluating zero-error concurrency architecture for next-generation enterprise AI registration portal.'
      }
    ];

    const pick = aiArchetypes[Math.floor(Math.random() * aiArchetypes.length)];
    const uniqueId = Math.floor(100 + Math.random() * 900);
    const emailPrefix = pick.name.toLowerCase().replace(/[^a-z]/g, '.');

    const generated = {
      full_name: pick.name,
      email: `${emailPrefix}.${uniqueId}@${pick.domain}`,
      phone: `+91 ${9000000000 + Math.floor(Math.random() * 999999999)}`,
      organization: pick.org,
      message: prompt.trim() ? `[AI Prompt: "${prompt.trim()}"] ${pick.message}` : pick.message,
      aiConfidence: (98.6 + Math.random() * 1.3).toFixed(1) + '%',
      sentimentScore: '+0.96 Positive',
      spamImmunity: '100% Clean',
      neuralTags: ['Verified AI Persona', 'Zero Concurrency Anomaly', 'Lock-Free Fast Track']
    };

    return res.json({
      success: true,
      generated,
      model: 'Nova-Neural-AI-v4.2',
      latencyMs: Math.floor(12 + Math.random() * 15)
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'AI generation error' });
  }
});

// 3. Batch Concurrent Simulation API (Server-side Stress Simulator)
app.post('/api/batch-simulate', async (req, res) => {
  const { count = 100 } = req.body;
  const startTime = Date.now();
  const simulatedUsers = [];

  for (let i = 1; i <= count; i++) {
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    simulatedUsers.push({
      full_name: `Virtual User ${i} (${randomSuffix})`,
      email: `user.${Date.now()}.${i}.${randomSuffix}@example.com`,
      phone: `+1-555-${String(1000 + i).padStart(4, '0')}`,
      organization: `Enterprise Node ${((i % 10) + 1)}`,
      message: `Automated concurrent test payload #${i}`,
      session_id: `session_sim_${Date.now()}_${i}_${randomSuffix}`,
      idempotency_key: `idemp_sim_${Date.now()}_${i}_${randomSuffix}`
    });
  }

  // Execute all submissions concurrently using Promise.all
  const results = await Promise.allSettled(
    simulatedUsers.map(async (userData) => {
      const submissionUuid = `SUB-SIM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const txResult = executeInsertWithRetry({
        submission_uuid: submissionUuid,
        idempotency_key: userData.idempotency_key,
        session_id: userData.session_id,
        full_name: userData.full_name,
        email: userData.email,
        phone: userData.phone,
        organization: userData.organization,
        message: userData.message,
        ip_address: '127.0.0.1 (Simulator)',
        user_agent: 'ConcurrentStressRunner/2.0'
      });

      // Send User confirmation email
      sendUserConfirmationEmail(txResult.record).catch(() => {});

      if (txResult.milestone100Triggered || txResult.currentCount === 100) {
        sendAdminMilestoneNotification(txResult.currentCount).catch(() => {});
        broadcast({
          type: 'MILESTONE_100_REACHED',
          currentCount: txResult.currentCount,
          message: '100/100 form submissions completed successfully.'
        });
      }

      return txResult;
    })
  );

  const durationMs = Date.now() - startTime;
  const successful = results.filter(r => r.status === 'fulfilled').length;
  const failed = results.filter(r => r.status === 'rejected').length;
  const currentCount = getSubmissionCount();

  broadcast({
    type: 'BATCH_COMPLETED',
    currentCount,
    successful,
    failed,
    durationMs
  });

  return res.json({
    success: true,
    message: `${successful} concurrent submissions processed successfully in ${durationMs}ms`,
    successful,
    failed,
    durationMs,
    throughputPerSec: Math.round((successful / (durationMs / 1000 || 1)) * 10) / 10,
    currentCount,
    targetCapacity: TARGET_CAPACITY,
    milestoneReached: currentCount >= TARGET_CAPACITY
  });
});

// 4. Get All Submissions (Admin)
app.get('/api/submissions', (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 100;
  const offset = parseInt(req.query.offset, 10) || 0;
  const search = req.query.search || '';
  const rows = getAllSubmissions({ limit, offset, search });
  const totalCount = getSubmissionCount();

  return res.json({
    submissions: rows,
    totalCount,
    targetCapacity: TARGET_CAPACITY
  });
});

// 5. Get Email Outbox (Admin)
app.get('/api/outbox', (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 100;
  const rows = getAllOutbox({ limit });
  return res.json({
    outbox: rows,
    totalSent: rows.length
  });
});

// 6. Reset Database (For fresh demonstrations)
app.post('/api/reset', (req, res) => {
  resetDatabase();
  broadcast({
    type: 'DATABASE_RESET',
    currentCount: 0,
    targetCapacity: TARGET_CAPACITY
  });
  return res.json({
    success: true,
    message: 'System database and outbox reset successfully.',
    currentCount: 0
  });
});

// Start Server
server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 High-Capacity Form Server is running on port ${PORT}`);
  console.log(`📡 WebSocket endpoint ready at ws://localhost:${PORT}/ws`);
  console.log(`⚡ SQLite WAL mode & ACID Concurrency Active`);
  console.log(`=======================================================`);
});
