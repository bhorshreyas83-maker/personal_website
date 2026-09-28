import React from 'react';
import { FaTrophy, FaTimes, FaEnvelopeOpenText, FaCheckDouble, FaDatabase, FaUsers } from 'react-icons/fa';

export default function MilestoneModal({ isOpen, onClose, totalCount = 100 }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop celebration-backdrop" onClick={onClose}>
      <div className="modal-dialog celebration-dialog" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
          <FaTimes />
        </button>

        <div className="celebration-header">
          <div className="trophy-badge">
            <FaTrophy />
          </div>
          <div className="celebration-pill">MILESTONE ACHIEVED</div>
          <h2 className="celebration-title">100/100 submissions completed successfully.</h2>
          <p className="celebration-desc">
            All 100 submissions were received, verified, and safely written to the database with zero dropped requests.
          </p>
        </div>

        <div className="celebration-body">
          {/* Admin Email Notification Status */}
          <div className="admin-alert-highlight">
            <div className="admin-alert-icon">
              <FaEnvelopeOpenText />
            </div>
            <div>
              <div className="admin-alert-heading">Admin Email Notification Dispatched</div>
              <div className="admin-alert-sub">
                Subject: <strong>“100/100 form submissions completed successfully.”</strong>
                <br />
                The system administrator has been alerted of the 100th completed submission.
              </div>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="milestone-metrics-grid">
            <div className="milestone-card">
              <div className="m-val text-cyan">100 / 100</div>
              <div className="m-lbl">Target Completed</div>
            </div>
            <div className="milestone-card">
              <div className="m-val text-emerald">0%</div>
              <div className="m-lbl">Error Rate</div>
            </div>
            <div className="milestone-card">
              <div className="m-val text-purple">0</div>
              <div className="m-lbl">Duplicates Allowed</div>
            </div>
            <div className="milestone-card">
              <div className="m-val text-emerald">100</div>
              <div className="m-lbl">Confirmations Sent</div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-modal-primary" onClick={onClose}>
            View Admin Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
