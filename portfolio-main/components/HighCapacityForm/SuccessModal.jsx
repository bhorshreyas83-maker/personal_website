import React, { useState } from 'react';
import { FaCheckCircle, FaEnvelope, FaCopy, FaCheck, FaTimes, FaShieldAlt, FaCalendarAlt, FaIdBadge } from 'react-icons/fa';

export default function SuccessModal({ submission, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!submission) return null;

  const handleCopyId = () => {
    if (submission.submission_uuid) {
      navigator.clipboard.writeText(submission.submission_uuid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
          <FaTimes />
        </button>

        {/* Modal Header */}
        <div className="modal-header-success">
          <div className="success-icon-wrapper">
            <FaCheckCircle className="modal-main-check" />
          </div>
          <h3 className="modal-title">Form submitted successfully!</h3>
          <p className="modal-subtitle">
            Your submission has been securely processed and stored in the database.
          </p>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {/* Confirmation Email Alert Box */}
          <div className="email-sent-alert">
            <div className="email-alert-icon">
              <FaEnvelope />
            </div>
            <div className="email-alert-text">
              <div className="email-alert-title">Confirmation Email Sent</div>
              <div className="email-alert-desc">
                An automated confirmation email with your digital receipt was sent to <strong>{submission.email}</strong>.
              </div>
            </div>
          </div>

          {/* Submission Reference Box */}
          <div className="receipt-ref-box">
            <div className="ref-header">
              <span className="ref-label">SUBMISSION REFERENCE ID</span>
              <button className="btn-copy-ref" onClick={handleCopyId}>
                {copied ? <><FaCheck /> Copied</> : <><FaCopy /> Copy</>}
              </button>
            </div>
            <div className="ref-value">{submission.submission_uuid}</div>
          </div>

          {/* Details Summary Table */}
          <div className="submission-summary-card">
            <div className="summary-row">
              <span className="summary-label"><FaIdBadge className="summary-icon" /> Full Name:</span>
              <span className="summary-val">{submission.full_name}</span>
            </div>
            <div className="summary-row">
              <span className="summary-label"><FaEnvelope className="summary-icon" /> Email:</span>
              <span className="summary-val">{submission.email}</span>
            </div>
            <div className="summary-row">
              <span className="summary-label"><FaShieldAlt className="summary-icon" /> Phone:</span>
              <span className="summary-val">{submission.phone}</span>
            </div>
            {submission.organization && (
              <div className="summary-row">
                <span className="summary-label">Organization:</span>
                <span className="summary-val">{submission.organization}</span>
              </div>
            )}
            <div className="summary-row">
              <span className="summary-label"><FaCalendarAlt className="summary-icon" /> Recorded At:</span>
              <span className="summary-val">{new Date(submission.created_at || Date.now()).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button className="btn-modal-primary" onClick={onClose}>
            Done & Continue
          </button>
        </div>
      </div>
    </div>
  );
}
