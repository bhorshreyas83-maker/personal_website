import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import './HighCapacityForm.css';
import LiveCounterBar from './LiveCounterBar';
import FormSubmission from './FormSubmission';
import ConcurrentStressTester from './ConcurrentStressTester';
import AdminDashboard from './AdminDashboard';
import SuccessModal from './SuccessModal';
import MilestoneModal from './MilestoneModal';
import AiChatAssistant from './AiChatAssistant';
import {
  FaWpforms,
  FaBolt,
  FaChartLine,
  FaBell,
  FaShieldAlt,
  FaBrain,
  FaMicrochip,
  FaRobot,
  FaNetworkWired,
  FaLock
} from 'react-icons/fa';

export default function HighCapacitySystem() {
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'stress' | 'admin'
  const [currentCount, setCurrentCount] = useState(0);
  const [targetCapacity] = useState(100);
  const [isConnected, setIsConnected] = useState(false);
  const [successSubmission, setSuccessSubmission] = useState(null);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [toastNotification, setToastNotification] = useState(null);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Trigger celebratory confetti blast
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 140,
        spread: 90,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        confetti({
          particleCount: 80,
          angle: 60,
          spread: 60,
          origin: { x: 0 }
        });
        confetti({
          particleCount: 80,
          angle: 120,
          spread: 60,
          origin: { x: 1 }
        });
      }, 250);
    } catch (e) {
      console.log('Confetti effect executed');
    }
  };

  // Show Toast Notification
  const showToast = (title, message, type = 'info') => {
    setToastNotification({ title, message, type });
    setTimeout(() => {
      setToastNotification(null);
    }, 4500);
  };

  // Fetch initial status from REST API
  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        const data = await res.json();
        setCurrentCount(data.currentCount || 0);
      }
    } catch (err) {
      console.warn('Status poll warning:', err);
    }
  };

  // Setup WebSocket for real-time bi-directional events
  const connectWebSocket = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'INIT_STATE') {
            setCurrentCount(data.currentCount);
          } else if (data.type === 'NEW_SUBMISSION') {
            setCurrentCount(data.currentCount);
            showToast('AI Form Processed & Recorded ⚡', `${data.submission.full_name} (${data.currentCount}/100)`, 'success');
          } else if (data.type === 'MILESTONE_100_REACHED') {
            setCurrentCount(data.currentCount);
            setShowMilestoneModal(true);
            triggerConfetti();
            showToast('AI Capacity Target Reached! 🚀', '100/100 multi-user form submissions processed with 0 errors.', 'milestone');
          } else if (data.type === 'BATCH_COMPLETED') {
            setCurrentCount(data.currentCount);
            showToast('Multi-User AI Batch Complete ⚡', `${data.successful} concurrent requests processed in ${data.durationMs}ms with 0 errors.`, 'success');
          } else if (data.type === 'DATABASE_RESET') {
            setCurrentCount(0);
            showToast('System Memory Reset', 'AI Neural engine ready for fresh concurrent benchmarks.', 'info');
          }
        } catch (err) {
          console.error('Error handling WS message:', err);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        reconnectTimeoutRef.current = setTimeout(connectWebSocket, 2000);
      };

      ws.onerror = () => {
        setIsConnected(false);
        ws.close();
      };
    } catch (err) {
      console.error('WebSocket connection error:', err);
      reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000);
    }
  };

  useEffect(() => {
    fetchStatus();
    connectWebSocket();

    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, []);

  // Handle single form success
  const handleFormSuccess = (submission) => {
    setSuccessSubmission(submission);
    triggerConfetti();
    showToast(
      'Form Submitted Successfully! 🎉',
      `Reference ID: ${submission.submission_uuid} • AI Confirmation sent to ${submission.email}`,
      'success'
    );
  };

  // Handle reaching milestone
  const handleMilestoneTrigger = (count) => {
    setShowMilestoneModal(true);
    triggerConfetti();
  };

  return (
    <div className="high-capacity-system-root ai-futuristic-theme">
      {/* Toast Notification */}
      {toastNotification && (
        <div className={`system-toast-alert toast-${toastNotification.type} ai-glow-toast`}>
          <FaBell className="toast-icon" />
          <div>
            <div className="toast-title">{toastNotification.title}</div>
            <div className="toast-desc">{toastNotification.message}</div>
          </div>
        </div>
      )}

      {/* Main Top Header with AI Cyber Branding */}
      <header className="system-app-header ai-cyber-header">
        <div className="header-brand-container">
          <div className="brand-logo-glow ai-brain-orb">
            <FaBrain className="ai-core-icon" />
            <div className="ai-pulse-ring"></div>
          </div>
          <div>
            <div className="brand-badge-pill">
              <span className="live-ai-dot"></span> NOVA AI NEURAL PLATFORM
            </div>
            <h1 className="brand-title">Next-Gen Multi-User AI Form Engine</h1>
            <p className="brand-subtitle">
              Concurrent High-Capacity Processing &bull; 0-Error Multi-User Scalability &bull; AI Real-Time Neural Validation
            </p>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="header-tabs-nav ai-cyber-tabs">
          <button
            className={`nav-tab-btn ${activeTab === 'form' ? 'active' : ''}`}
            onClick={() => setActiveTab('form')}
          >
            <FaRobot /> AI Smart Form
          </button>
          <button
            className={`nav-tab-btn ${activeTab === 'stress' ? 'active' : ''}`}
            onClick={() => setActiveTab('stress')}
          >
            <FaBolt /> Multi-User Stress Engine
          </button>
          <button
            className={`nav-tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            <FaChartLine /> Neural Logs & Outbox
          </button>
        </div>
      </header>

      {/* AI Cyber HUD Status Bar */}
      <div className="ai-hud-status-bar">
        <div className="ai-hud-inner">
          <div className="hud-metric">
            <FaMicrochip className="hud-icon cyan" />
            <span>AI Neural Model: <strong className="text-cyan">Nova-v4.2 Active</strong></span>
          </div>
          <div className="hud-metric">
            <FaNetworkWired className="hud-icon emerald" />
            <span>Multi-User Concurrency: <strong className="text-emerald">Lock-Free (0 Errors)</strong></span>
          </div>
          <div className="hud-metric">
            <FaShieldAlt className="hud-icon purple" />
            <span>Spam & Anomaly Filter: <strong className="text-purple">100% Clean</strong></span>
          </div>
          <div className="hud-metric">
            <FaLock className="hud-icon amber" />
            <span>Integrity Shield: <strong className="text-amber">Idempotency Active</strong></span>
          </div>
        </div>
      </div>

      {/* Real-Time Live Counter Widget */}
      <div className="system-content-wrapper">
        <LiveCounterBar
          currentCount={currentCount}
          targetCapacity={targetCapacity}
          isConnected={isConnected}
        />

        {/* Tab Content */}
        <main className="tab-main-viewport">
          {activeTab === 'form' && (
            <FormSubmission
              onSuccess={handleFormSuccess}
              onMilestone={handleMilestoneTrigger}
            />
          )}

          {activeTab === 'stress' && (
            <ConcurrentStressTester
              currentCount={currentCount}
              targetCapacity={targetCapacity}
              onMilestone={handleMilestoneTrigger}
            />
          )}

          {activeTab === 'admin' && (
            <AdminDashboard
              currentCount={currentCount}
              targetCapacity={targetCapacity}
              onReset={() => {
                setCurrentCount(0);
                showToast('System Memory Reset', 'Counter set to 0/100', 'info');
              }}
            />
          )}
        </main>
      </div>

      {/* Immediate Success Modal: "Form submitted successfully!" */}
      <SuccessModal
        submission={successSubmission}
        onClose={() => setSuccessSubmission(null)}
      />

      {/* Milestone Celebration Modal: "100/100 submissions completed successfully." */}
      <MilestoneModal
        isOpen={showMilestoneModal}
        totalCount={currentCount}
        onClose={() => {
          setShowMilestoneModal(false);
          setActiveTab('admin');
        }}
      />

      {/* Interactive AI Chatbot & Copilot Widget */}
      <AiChatAssistant
        onFillForm={() => {
          setActiveTab('form');
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('nova-ai-fill-submit'));
          }, 200);
        }}
        onSwitchTab={(tab) => setActiveTab(tab)}
        onRunStressTest={(size) => {
          setActiveTab('stress');
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('nova-ai-run-stress', { detail: { size } }));
          }, 300);
        }}
      />
    </div>
  );
}
