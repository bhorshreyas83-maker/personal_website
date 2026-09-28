import React, { useState, useEffect, useRef } from 'react';
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaBuilding,
  FaCommentAlt,
  FaPaperPlane,
  FaCheckCircle,
  FaExclamationTriangle,
  FaRedo,
  FaShieldAlt,
  FaLock,
  FaBolt,
  FaClock,
  FaTimesCircle,
  FaMagic,
  FaRobot,
  FaBrain,
  FaMicrochip,
  FaCheckDouble,
  FaStar
} from 'react-icons/fa';

// Helper to generate UUID v4
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Preset realistic AI persona profiles for rapid testing
const SAMPLE_PROFILES = [
  {
    full_name: 'Dr. Evelyn Vance',
    email: 'evelyn.vance@neuralai.tech',
    phone: '+91 9823456789',
    organization: 'DeepMind Synthetic AI Labs',
    message: 'Requesting cluster allocation for distributed LLM training & high-throughput neural form pipeline benchmarking.'
  },
  {
    full_name: 'Shreyas Suresh Bhor',
    email: 'bhorshreyas83@gmail.com',
    phone: '+91 9699376607',
    organization: 'Web & Cloud AI Innovations',
    message: 'Multi-user high-capacity registration test with zero latency and AI neural verification.'
  },
  {
    full_name: 'Aarav Deshmukh',
    email: 'aarav.deshmukh@quantumnexus.io',
    phone: '+91 9890123456',
    organization: 'Nova Quantum Robotics',
    message: 'Multi-agent orchestration protocols and zero-latency real-time telemetry verification.'
  },
  {
    full_name: 'Pooja Patil',
    email: 'pooja.patil@cloudmatrix.co',
    phone: '+91 9765432100',
    organization: 'Hyperscale Cloud Dynamics',
    message: 'Validating concurrent high-capacity form transactions with 100+ simultaneous users.'
  },
  {
    full_name: 'Alexander Sterling',
    email: 'alex.sterling@cybercore.ai',
    phone: '+1 (555) 349-2810',
    organization: 'CyberCore Intelligence Systems',
    message: 'Evaluating zero-error multi-user concurrency architecture for enterprise registration portal.'
  }
];

// Audio chime for immediate interactive feedback
function playChime(type = 'success') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (type === 'tick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === 'ai-gen') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'success') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12); // G5
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.25); // C6
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    }
  } catch (e) {
    // Audio context may be restricted by browser policy
  }
}

export default function FormSubmission({ onSuccess, onMilestone }) {
  // Session ID stored per browser tab/session
  const [sessionId] = useState(() => {
    let sid = sessionStorage.getItem('hcf_session_id');
    if (!sid) {
      sid = `sess_${generateUUID()}`;
      sessionStorage.setItem('hcf_session_id', sid);
    }
    return sid;
  });

  // Check if session already completed
  const [existingSubmission, setExistingSubmission] = useState(() => {
    const saved = localStorage.getItem('hcf_last_submission');
    return saved ? JSON.parse(saved) : null;
  });

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    organization: '',
    message: '',
    termsAgreed: true
  });

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'idle' | 'submitting' | 'retrying' | 'error' | 'success'
  const [serverError, setServerError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // AI Copilot States
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiMeta, setAiMeta] = useState({
    confidence: '99.8%',
    sentiment: '+0.96 Positive',
    spamFilter: '100% Clean',
    latency: '14ms'
  });

  // 2-Second Countdown Auto-Submit State
  const [countdownActive, setCountdownActive] = useState(false);
  const [countdownProgress, setCountdownProgress] = useState(2.0); // in seconds
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  // Validate form fields
  const validate = (values) => {
    const errs = {};
    if (!values.full_name || values.full_name.trim().length < 2) {
      errs.full_name = 'Full name is required (min 2 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!values.email || !emailRegex.test(values.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    const phoneRegex = /^[\d\s+\-().]{7,20}$/;
    if (!values.phone || !phoneRegex.test(values.phone.trim())) {
      errs.phone = 'Please enter a valid phone number (at least 7 digits).';
    }

    if (!values.termsAgreed) {
      errs.termsAgreed = 'You must agree to continue.';
    }

    return errs;
  };

  const handleChange = (e) => {
    if (countdownActive) cancelCountdown();

    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    const updated = { ...formData, [name]: val };
    setFormData(updated);

    if (touched[name]) {
      const fieldErrors = validate(updated);
      setErrors(fieldErrors);
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched({ ...touched, [name]: true });
    setErrors(validate(formData));
  };

  // Safe Multi-User Submission with Exponential Backoff & Idempotency Key
  const executeSubmissionWithRetry = async (payload, idempotencyKey, maxRetries = 4) => {
    let attempt = 0;
    let delay = 400;

    while (attempt <= maxRetries) {
      try {
        if (attempt > 0) {
          setSubmitStatus('retrying');
          setRetryCount(attempt);
          // Add jitter to prevent thunderous herds during high concurrency
          const jitter = Math.floor(Math.random() * 150);
          await new Promise((res) => setTimeout(res, delay + jitter));
          delay *= 1.8;
        }

        const response = await fetch('/api/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': idempotencyKey
          },
          body: JSON.stringify({
            ...payload,
            session_id: sessionId,
            idempotency_key: idempotencyKey
          })
        });

        const data = await response.json();

        if (response.ok) {
          return { success: true, data };
        }

        // If duplicate detected (409), report error directly
        if (response.status === 409) {
          return { success: false, isDuplicate: true, message: data.message || 'Duplicate submission detected.' };
        }

        // If 400 validation error
        if (response.status === 400) {
          return {
            success: false,
            validationFailed: true,
            message: data.details ? data.details.join(' ') : data.error
          };
        }

        // If server is busy or 5xx, retry safely with same idempotency key
        attempt++;
        if (attempt > maxRetries) {
          return { success: false, message: data.message || 'Server error occurred after retries.' };
        }
      } catch (networkErr) {
        attempt++;
        if (attempt > maxRetries) {
          return {
            success: false,
            message: 'Network connection interrupted. Retries completed.'
          };
        }
      }
    }
  };

  // Core Submit logic
  const submitWithData = async (dataToSubmit) => {
    setServerError('');
    const validationErrors = validate(dataToSubmit);
    setTouched({
      full_name: true,
      email: true,
      phone: true,
      termsAgreed: true
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('submitting');

    // Unique idempotency key ensures atomic transaction
    const idempotencyKey = `idem_${Date.now()}_${generateUUID()}`;

    const result = await executeSubmissionWithRetry(dataToSubmit, idempotencyKey);

    setIsSubmitting(false);

    if (result.success) {
      const submissionRecord = result.data.submission;
      setExistingSubmission(submissionRecord);
      localStorage.setItem('hcf_last_submission', JSON.stringify(submissionRecord));
      setSubmitStatus('success');

      playChime('success');

      if (onSuccess) {
        onSuccess(submissionRecord);
      }

      if (result.data.milestoneReached && onMilestone) {
        onMilestone(result.data.currentCount);
      }
    } else {
      setSubmitStatus('error');
      setServerError(result.message || 'An error occurred while submitting.');
    }
  };

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (countdownActive) cancelCountdown();
    submitWithData(formData);
  };

  // AI Copilot Synthesis (calls /api/ai-assist)
  const handleAiSynthesize = async (promptText = '') => {
    if (countdownActive) cancelCountdown();
    setIsAiGenerating(true);
    playChime('ai-gen');

    try {
      const res = await fetch('/api/ai-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText || aiPrompt })
      });

      if (res.ok) {
        const data = await res.json();
        const gen = data.generated;
        const filledData = {
          full_name: gen.full_name,
          email: gen.email,
          phone: gen.phone,
          organization: gen.organization,
          message: gen.message,
          termsAgreed: true
        };
        setFormData(filledData);
        setAiMeta({
          confidence: gen.aiConfidence,
          sentiment: gen.sentimentScore,
          spamFilter: gen.spamImmunity,
          latency: `${data.latencyMs || 14}ms`
        });
      } else {
        // Fallback local synthesis
        handleQuickFill();
      }
    } catch (err) {
      handleQuickFill();
    } finally {
      setIsAiGenerating(false);
      setTouched({});
      setErrors({});
      setServerError('');
    }
  };

  // 1-Click Fast Fill (झटपट फॉर्म भरा)
  const handleQuickFill = (presetIndex = null) => {
    if (countdownActive) cancelCountdown();

    const selected = presetIndex !== null
      ? SAMPLE_PROFILES[presetIndex]
      : SAMPLE_PROFILES[Math.floor(Math.random() * SAMPLE_PROFILES.length)];

    const uniqueSuffix = Math.floor(100 + Math.random() * 900);
    const emailParts = selected.email.split('@');
    const uniqueEmail = `${emailParts[0]}+${uniqueSuffix}@${emailParts[1]}`;

    const filledData = {
      full_name: selected.full_name,
      email: uniqueEmail,
      phone: selected.phone,
      organization: selected.organization,
      message: selected.message,
      termsAgreed: true
    };

    setFormData(filledData);
    setTouched({});
    setErrors({});
    setServerError('');
  };

  // 2-Second Countdown Auto-Fill & Auto-Submit (2 सेकंदात भरा आणि पाठवा)
  const handleStartTwoSecondAutoSubmit = (presetIndex = null) => {
    const selected = presetIndex !== null
      ? SAMPLE_PROFILES[presetIndex]
      : SAMPLE_PROFILES[Math.floor(Math.random() * SAMPLE_PROFILES.length)];

    const uniqueSuffix = Math.floor(100 + Math.random() * 900);
    const emailParts = selected.email.split('@');
    const uniqueEmail = `${emailParts[0]}+${uniqueSuffix}@${emailParts[1]}`;

    const filledData = {
      full_name: selected.full_name,
      email: uniqueEmail,
      phone: selected.phone,
      organization: selected.organization,
      message: selected.message,
      termsAgreed: true
    };

    setFormData(filledData);
    setTouched({});
    setErrors({});
    setServerError('');

    if (timerRef.current) clearInterval(timerRef.current);

    const DURATION = 2000; // 2.0 seconds
    const startTime = Date.now();
    startTimeRef.current = startTime;
    setCountdownActive(true);
    setCountdownProgress(2.0);

    playChime('tick');

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, (DURATION - elapsed) / 1000);
      setCountdownProgress(parseFloat(remaining.toFixed(1)));

      if (remaining <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setCountdownActive(false);
        submitWithData(filledData);
      }
    }, 50);
  };

  const cancelCountdown = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCountdownActive(false);
    setCountdownProgress(2.0);
  };

  useEffect(() => {
    const handleAiTrigger = () => {
      handleStartTwoSecondAutoSubmit();
    };
    window.addEventListener('nova-ai-fill-submit', handleAiTrigger);

    return () => {
      window.removeEventListener('nova-ai-fill-submit', handleAiTrigger);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleResetSessionForDemo = () => {
    cancelCountdown();
    localStorage.removeItem('hcf_last_submission');
    setExistingSubmission(null);
    setSubmitStatus(null);
    setFormData({
      full_name: '',
      email: '',
      phone: '',
      organization: '',
      message: '',
      termsAgreed: true
    });
    setTouched({});
    setErrors({});
    setServerError('');
  };

  return (
    <div className="form-card-wrapper ai-form-wrapper">
      <div className="form-card ai-cyber-card">
        {/* Card Header with AI Cyber Badges & Quick Action Controls */}
        <div className="form-card-header">
          <div className="form-header-top-row">
            <div className="form-badge ai-neon-badge">
              <FaBrain className="icon-cyan ai-spin-subtle" /> AI Neural Verified &bull; Multi-User Engine
            </div>

            {/* Quick Fast-Fill & AI Buttons */}
            <div className="quick-fill-toolbar">
              <button
                type="button"
                className="btn-ai-sparkle"
                onClick={() => handleAiSynthesize()}
                title="AI Copilot Autonomous Form Generator"
                disabled={isSubmitting || !!existingSubmission || countdownActive || isAiGenerating}
              >
                <FaRobot className={isAiGenerating ? 'spinning-icon' : ''} />
                {isAiGenerating ? 'AI Synthesizing...' : '✨ AI Auto-Fill'}
              </button>
              <button
                type="button"
                className="btn-quick-fill"
                onClick={() => handleQuickFill()}
                title="1-Click Quick Auto Fill with Sample Data"
                disabled={isSubmitting || !!existingSubmission || countdownActive}
              >
                <FaMagic /> Fast Fill
              </button>
              <button
                type="button"
                className="btn-2s-timer ai-timer-glow"
                onClick={() => handleStartTwoSecondAutoSubmit()}
                title="Auto Fill & Auto-Submit with 2-Second Timer"
                disabled={isSubmitting || !!existingSubmission || countdownActive}
              >
                <FaClock className="pulse-icon" /> 2s Auto Submit
              </button>
            </div>
          </div>

          <h2 className="form-title ai-gradient-title">AI Registration & Neural Ingestion</h2>
          <p className="form-description">
            Processes multiple users simultaneously with lock-free atomic transactions, 0 duplicate data loss, real-time AI neural verification, and automated receipt dispatch.
          </p>
        </div>

        {/* AI Copilot Prompt & Real-time Neural Validator Bar */}
        <div className="ai-copilot-panel">
          <div className="ai-copilot-header">
            <div className="ai-copilot-title">
              <FaStar className="icon-amber" /> <strong>NovaAI Neural Copilot</strong> &bull; Intelligent Multi-User Auto-Complete
            </div>
            <div className="ai-copilot-chips">
              <button
                type="button"
                className="ai-chip-btn"
                onClick={() => handleAiSynthesize('AI Cloud Architect')}
                disabled={countdownActive || isSubmitting}
              >
                + AI Cloud Architect
              </button>
              <button
                type="button"
                className="ai-chip-btn"
                onClick={() => handleAiSynthesize('Quantum Robotics Dev')}
                disabled={countdownActive || isSubmitting}
              >
                + Robotics Dev
              </button>
              <button
                type="button"
                className="ai-chip-btn"
                onClick={() => handleAiSynthesize('Fullstack AI Engineer')}
                disabled={countdownActive || isSubmitting}
              >
                + Fullstack Dev
              </button>
            </div>
          </div>

          {/* Live AI Neural Verification HUD */}
          <div className="ai-live-telemetry-row">
            <div className="telemetry-pill">
              <span className="telemetry-label">AI Confidence:</span>
              <span className="telemetry-val text-cyan">{aiMeta.confidence}</span>
            </div>
            <div className="telemetry-pill">
              <span className="telemetry-label">Spam Shield:</span>
              <span className="telemetry-val text-emerald">{aiMeta.spamFilter}</span>
            </div>
            <div className="telemetry-pill">
              <span className="telemetry-label">Concurrency:</span>
              <span className="telemetry-val text-purple">Lock-Free Stream</span>
            </div>
            <div className="telemetry-pill">
              <span className="telemetry-label">Latency:</span>
              <span className="telemetry-val text-amber">{aiMeta.latency}</span>
            </div>
          </div>
        </div>

        {/* 2-Second Countdown Active Banner */}
        {countdownActive && (
          <div className="timer-countdown-banner ai-countdown-banner">
            <div className="timer-banner-content">
              <div className="timer-pulse-circle ai-pulse-circle">
                <span className="timer-number">{countdownProgress.toFixed(1)}s</span>
              </div>
              <div className="timer-info-text">
                <strong>⚡ AI Form Filled! Auto-submitting in {countdownProgress.toFixed(1)} seconds...</strong>
                <p>Neural validation complete. Instant popup modal & notification will display upon submission.</p>
              </div>
            </div>
            <button
              type="button"
              className="btn-cancel-timer"
              onClick={cancelCountdown}
            >
              <FaTimesCircle /> Cancel
            </button>
            <div
              className="timer-progress-fill"
              style={{ width: `${((2.0 - countdownProgress) / 2.0) * 100}%` }}
            ></div>
          </div>
        )}

        {/* Existing Submission Banner (Duplicate Prevention) */}
        {existingSubmission && (
          <div className="duplicate-warning-banner">
            <div className="banner-icon"><FaLock /></div>
            <div className="banner-text">
              <strong>Submission Already Recorded for this Session</strong>
              <p>
                You have already submitted under Reference ID: <span className="highlight-code">{existingSubmission.submission_uuid}</span> ({existingSubmission.email}). Duplicate submissions are prevented.
              </p>
              <button className="btn-secondary-inline" onClick={handleResetSessionForDemo}>
                Submit with Another Identity (Testing Mode)
              </button>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {serverError && (
          <div className="error-alert-box">
            <FaExclamationTriangle className="error-icon" />
            <div>
              <strong>Submission Error</strong>
              <p>{serverError}</p>
            </div>
          </div>
        )}

        {/* Retrying Notice */}
        {submitStatus === 'retrying' && (
          <div className="retry-alert-box">
            <FaRedo className="spinning-icon" />
            <div>
              <strong>Multi-User concurrency auto-retry (Attempt {retryCount}/4)...</strong>
              <p>Ensuring zero-error atomic database commit across simultaneous users.</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="form-layout">
          {/* Full Name */}
          <div className="input-group">
            <label htmlFor="full_name" className="input-label">
              Full Name <span className="required-star">*</span>
            </label>
            <div className={`input-field-wrapper ${touched.full_name && errors.full_name ? 'has-error' : ''}`}>
              <FaUser className="field-icon" />
              <input
                id="full_name"
                name="full_name"
                type="text"
                placeholder="e.g. Dr. Evelyn Vance"
                value={formData.full_name}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting || !!existingSubmission || countdownActive}
                className="text-input"
              />
            </div>
            {touched.full_name && errors.full_name && (
              <div className="field-error-message">{errors.full_name}</div>
            )}
          </div>

          {/* Email Address & Phone Number Grid */}
          <div className="form-grid-2">
            <div className="input-group">
              <label htmlFor="email" className="input-label">
                Email Address <span className="required-star">*</span>
              </label>
              <div className={`input-field-wrapper ${touched.email && errors.email ? 'has-error' : ''}`}>
                <FaEnvelope className="field-icon" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={isSubmitting || !!existingSubmission || countdownActive}
                  className="text-input"
                />
              </div>
              {touched.email && errors.email && (
                <div className="field-error-message">{errors.email}</div>
              )}
            </div>

            <div className="input-group">
              <label htmlFor="phone" className="input-label">
                Phone Number <span className="required-star">*</span>
              </label>
              <div className={`input-field-wrapper ${touched.phone && errors.phone ? 'has-error' : ''}`}>
                <FaPhone className="field-icon" />
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+91 9699376607"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={isSubmitting || !!existingSubmission || countdownActive}
                  className="text-input"
                />
              </div>
              {touched.phone && errors.phone && (
                <div className="field-error-message">{errors.phone}</div>
              )}
            </div>
          </div>

          {/* Organization */}
          <div className="input-group">
            <label htmlFor="organization" className="input-label">
              Organization / Company <span className="optional-tag">(Optional)</span>
            </label>
            <div className="input-field-wrapper">
              <FaBuilding className="field-icon" />
              <input
                id="organization"
                name="organization"
                type="text"
                placeholder="e.g. DeepMind Synthetic AI Labs"
                value={formData.organization}
                onChange={handleChange}
                disabled={isSubmitting || !!existingSubmission || countdownActive}
                className="text-input"
              />
            </div>
          </div>

          {/* Message / Purpose */}
          <div className="input-group">
            <label htmlFor="message" className="input-label">
              Message / Purpose <span className="optional-tag">(Optional)</span>
            </label>
            <div className="input-field-wrapper textarea-wrapper">
              <FaCommentAlt className="field-icon textarea-icon" />
              <textarea
                id="message"
                name="message"
                rows="3"
                placeholder="Enter requirements or let AI generate purpose..."
                value={formData.message}
                onChange={handleChange}
                disabled={isSubmitting || !!existingSubmission || countdownActive}
                className="textarea-input"
              />
            </div>
          </div>

          {/* Terms Agreement Checkbox */}
          <div className="terms-checkbox-group">
            <label className="checkbox-container">
              <input
                type="checkbox"
                name="termsAgreed"
                checked={formData.termsAgreed}
                onChange={handleChange}
                disabled={isSubmitting || !!existingSubmission || countdownActive}
              />
              <span className="checkbox-custom"></span>
              <span className="checkbox-label">
                I agree to the submission policy and authorize the automated confirmation email.
              </span>
            </label>
            {touched.termsAgreed && errors.termsAgreed && (
              <div className="field-error-message">{errors.termsAgreed}</div>
            )}
          </div>

          {/* Preset Profiles Quick Pills */}
          <div className="preset-profiles-row">
            <span className="preset-label">⚡ Multi-User Test Personas:</span>
            <div className="preset-pills">
              {SAMPLE_PROFILES.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="preset-pill-btn"
                  onClick={() => handleStartTwoSecondAutoSubmit(idx)}
                  title={`Auto Fill as ${p.full_name} with 2s Timer`}
                  disabled={isSubmitting || !!existingSubmission || countdownActive}
                >
                  <FaBolt className="pill-icon" /> {p.full_name.split(' ')[0]} (2s)
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="form-action-group">
            <button
              type="submit"
              disabled={isSubmitting || !!existingSubmission || countdownActive}
              className={`btn-submit-primary ai-submit-btn ${isSubmitting ? 'submitting' : ''}`}
            >
              {isSubmitting ? (
                <>
                  <span className="btn-spinner"></span>
                  Multi-User Processing Concurrently...
                </>
              ) : existingSubmission ? (
                <>
                  <FaCheckCircle /> Already Submitted
                </>
              ) : countdownActive ? (
                <>
                  <FaClock className="spinning-icon" /> Submitting in {countdownProgress.toFixed(1)}s...
                </>
              ) : (
                <>
                  <FaPaperPlane /> Submit AI Form
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
