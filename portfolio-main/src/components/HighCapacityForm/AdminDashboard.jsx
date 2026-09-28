import React, { useState, useEffect } from 'react';
import {
  FaDatabase,
  FaEnvelope,
  FaSearch,
  FaDownload,
  FaTrashAlt,
  FaEye,
  FaTimes,
  FaCheckCircle,
  FaSync,
  FaUserCheck,
  FaCrown,
  FaEnvelopeOpenText
} from 'react-icons/fa';

export default function AdminDashboard({ currentCount, targetCapacity = 100, onReset }) {
  const [activeTab, setActiveTab] = useState('submissions'); // 'submissions' | 'outbox'
  const [submissions, setSubmissions] = useState([]);
  const [outbox, setOutbox] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [isResetting, setIsResetting] = useState(false);

  // Fetch Submissions
  const fetchSubmissions = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/submissions?limit=200&search=${encodeURIComponent(search)}`);
      const data = await res.json();
      setSubmissions(data.submissions || []);
    } catch (err) {
      console.error('Error fetching submissions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Outbox
  const fetchOutbox = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/outbox?limit=200');
      const data = await res.json();
      setOutbox(data.outbox || []);
    } catch (err) {
      console.error('Error fetching outbox:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'submissions') {
      fetchSubmissions();
    } else {
      fetchOutbox();
    }
  }, [activeTab, search, currentCount]);

  // Export Submissions as CSV
  const handleExportCSV = () => {
    if (!submissions.length) return;
    const headers = ['ID', 'UUID', 'Full Name', 'Email', 'Phone', 'Organization', 'Submitted At'];
    const rows = submissions.map((s) => [
      s.id,
      s.submission_uuid,
      `"${s.full_name.replace(/"/g, '""')}"`,
      `"${s.email.replace(/"/g, '""')}"`,
      `"${s.phone}"`,
      `"${(s.organization || '').replace(/"/g, '""')}"`,
      `"${s.created_at}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `submissions_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Submissions as JSON
  const handleExportJSON = () => {
    if (!submissions.length) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(submissions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `submissions_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Reset Database
  const handleResetDatabase = async () => {
    const confirmReset = window.confirm('Are you sure you want to reset the database and outbox for a fresh 100-user test cycle?');
    if (!confirmReset) return;

    try {
      setIsResetting(true);
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        localStorage.removeItem('hcf_last_submission');
        setSubmissions([]);
        setOutbox([]);
        if (onReset) onReset();
      }
    } catch (err) {
      console.error('Error resetting database:', err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="admin-dashboard-wrapper">
      {/* Dashboard Top Header */}
      <div className="admin-header-row">
        <div>
          <div className="form-badge">
            <FaDatabase className="icon-purple" /> Admin Data Center & Outbox
          </div>
          <h2 className="section-heading">Database Records & Email Inspector</h2>
          <p className="section-subheading">
            Audit verified database entries and inspect all automated user confirmation and milestone emails.
          </p>
        </div>

        <div className="admin-top-actions">
          <button className="btn-secondary-action" onClick={handleExportCSV} title="Export CSV">
            <FaDownload /> CSV
          </button>
          <button className="btn-secondary-action" onClick={handleExportJSON} title="Export JSON">
            <FaDownload /> JSON
          </button>
          <button
            className="btn-danger-action"
            onClick={handleResetDatabase}
            disabled={isResetting}
            title="Reset Database for fresh testing"
          >
            <FaTrashAlt /> {isResetting ? 'Resetting...' : 'Reset Database'}
          </button>
        </div>
      </div>

      {/* Admin KPI Cards */}
      <div className="admin-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon-wrap cyan"><FaUserCheck /></div>
          <div>
            <div className="kpi-num">{currentCount} / {targetCapacity}</div>
            <div className="kpi-label">Confirmed Submissions</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap emerald"><FaEnvelopeOpenText /></div>
          <div>
            <div className="kpi-num">{outbox.length || currentCount}</div>
            <div className="kpi-label">Emails Dispatched</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap purple"><FaCrown /></div>
          <div>
            <div className="kpi-num">{currentCount >= 100 ? 'Dispatched ✅' : 'Pending'}</div>
            <div className="kpi-label">Admin 100/100 Alert</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="admin-subtabs-row">
        <div className="subtabs-left">
          <button
            className={`subtab-btn ${activeTab === 'submissions' ? 'active' : ''}`}
            onClick={() => setActiveTab('submissions')}
          >
            <FaDatabase /> Submissions Table ({submissions.length})
          </button>
          <button
            className={`subtab-btn ${activeTab === 'outbox' ? 'active' : ''}`}
            onClick={() => setActiveTab('outbox')}
          >
            <FaEnvelope /> Email Outbox ({outbox.length})
          </button>
        </div>

        <div className="subtabs-right">
          {activeTab === 'submissions' && (
            <div className="search-bar">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search by name, email, org, or UUID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
            </div>
          )}
          <button className="btn-refresh" onClick={activeTab === 'submissions' ? fetchSubmissions : fetchOutbox} title="Refresh">
            <FaSync className={isLoading ? 'spinning-icon' : ''} />
          </button>
        </div>
      </div>

      {/* Content Area: Submissions Table */}
      {activeTab === 'submissions' && (
        <div className="table-responsive-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>UUID</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Organization</th>
                <th>Submitted At</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="table-empty-message">
                    {isLoading ? 'Loading database records...' : 'No submissions recorded yet.'}
                  </td>
                </tr>
              ) : (
                submissions.map((sub, idx) => (
                  <tr key={sub.id || idx}>
                    <td className="row-index">{sub.id}</td>
                    <td className="row-uuid"><code>{sub.submission_uuid}</code></td>
                    <td className="row-name"><strong>{sub.full_name}</strong></td>
                    <td className="row-email">{sub.email}</td>
                    <td className="row-phone">{sub.phone}</td>
                    <td className="row-org">{sub.organization || '—'}</td>
                    <td className="row-date">{new Date(sub.created_at).toLocaleTimeString()}</td>
                    <td>
                      <span className="badge-confirmed">
                        <FaCheckCircle /> Confirmed
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Content Area: Outbox Inspector */}
      {activeTab === 'outbox' && (
        <div className="table-responsive-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Type</th>
                <th>Recipient</th>
                <th>Subject</th>
                <th>Sent At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {outbox.length === 0 ? (
                <tr>
                  <td colSpan="6" className="table-empty-message">
                    {isLoading ? 'Loading outbox emails...' : 'No emails sent yet.'}
                  </td>
                </tr>
              ) : (
                outbox.map((mail, idx) => (
                  <tr key={mail.id || idx} className={mail.recipient_type === 'admin' ? 'highlight-admin-email-row' : ''}>
                    <td className="row-index">{mail.id}</td>
                    <td>
                      <span className={`pill-mail-type ${mail.recipient_type}`}>
                        {mail.recipient_type === 'admin' ? '👑 Admin Milestone' : '👤 User Confirmation'}
                      </span>
                    </td>
                    <td className="row-recipient"><strong>{mail.recipient}</strong></td>
                    <td className="row-subject">{mail.subject}</td>
                    <td className="row-date">{new Date(mail.sent_at).toLocaleTimeString()}</td>
                    <td>
                      <button className="btn-view-email" onClick={() => setSelectedEmail(mail)}>
                        <FaEye /> View HTML
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Email Preview Modal */}
      {selectedEmail && (
        <div className="modal-backdrop" onClick={() => setSelectedEmail(null)}>
          <div className="modal-dialog email-preview-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="email-preview-header">
              <div>
                <span className={`pill-mail-type ${selectedEmail.recipient_type}`}>
                  {selectedEmail.recipient_type === 'admin' ? 'Admin 100 Milestone Notification' : 'User Confirmation'}
                </span>
                <h3 className="email-preview-subject">{selectedEmail.subject}</h3>
                <div className="email-meta-info">
                  <span>To: <strong>{selectedEmail.recipient}</strong></span> &bull; 
                  <span>Sent: <strong>{new Date(selectedEmail.sent_at).toLocaleString()}</strong></span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedEmail(null)}>
                <FaTimes />
              </button>
            </div>

            <div className="email-preview-frame-container">
              <iframe
                title="Email Preview"
                srcDoc={selectedEmail.html_content}
                className="email-iframe"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
