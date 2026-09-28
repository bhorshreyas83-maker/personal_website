import React from 'react';
import { FaCheckCircle, FaUsers, FaBolt, FaShieldAlt } from 'react-icons/fa';

export default function LiveCounterBar({ currentCount, targetCapacity = 100, isConnected }) {
  const isCompleted = currentCount >= targetCapacity;
  const progressPercent = Math.min(100, Math.round((currentCount / targetCapacity) * 100));

  return (
    <div className="counter-container">
      {/* Top Banner Alert when 100/100 completed */}
      {isCompleted && (
        <div className="milestone-banner animated-pulse">
          <div className="milestone-content">
            <span className="milestone-icon">🏆</span>
            <div>
              <div className="milestone-title">100/100 submissions completed successfully.</div>
              <div className="milestone-subtitle">
                System capacity reached! Admin notification and all confirmation emails have been dispatched.
              </div>
            </div>
          </div>
          <span className="milestone-pill">TARGET COMPLETED</span>
        </div>
      )}

      {/* Main Counter Card */}
      <div className="counter-card">
        <div className="counter-header">
          <div className="counter-title-group">
            <div className="system-live-badge">
              <span className={`status-dot ${isConnected ? 'online' : 'reconnecting'}`}></span>
              <span>{isConnected ? 'Real-Time Sync Active' : 'Connecting to Server...'}</span>
            </div>
            <h2 className="counter-heading">
              Successful Submissions: <span className="counter-number">{currentCount}/{targetCapacity}</span>
            </h2>
          </div>

          <div className="counter-stats-badges">
            <div className="stat-badge">
              <FaShieldAlt className="icon-emerald" />
              <span>Zero Data Loss ACID</span>
            </div>
            <div className="stat-badge">
              <FaBolt className="icon-cyan" />
              <span>100+ Concurrent Capable</span>
            </div>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="progress-wrapper">
          <div className="progress-info">
            <span className="progress-label">
              {isCompleted ? 'All 100 Submissions Completed' : `Processing submissions (${progressPercent}%)`}
            </span>
            <span className="progress-fraction">{currentCount} of {targetCapacity} slots confirmed</span>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${isCompleted ? 'fill-completed' : ''}`}
              style={{ width: `${progressPercent}%` }}
            >
              <div className="progress-glow"></div>
            </div>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div className="counter-footer">
          <div className="footer-item">
            <FaCheckCircle className="check-icon" />
            <span>Instant Success Popups Active</span>
          </div>
          <div className="footer-item">
            <FaCheckCircle className="check-icon" />
            <span>Auto Confirmation Emails Dispatched</span>
          </div>
          <div className="footer-item">
            <FaCheckCircle className="check-icon" />
            <span>Admin Alert on 100th Submission</span>
          </div>
        </div>
      </div>
    </div>
  );
}
