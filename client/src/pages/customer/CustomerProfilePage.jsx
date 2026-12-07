import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import { User, Mail, Phone, Check, Bell, Send, AlertCircle, CheckCircle2 } from 'lucide-react';

export const CustomerProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const { addToast } = useNotification();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [notificationEmail, setNotificationEmail] = useState(user?.notificationEmail || '');
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(
    user?.emailNotificationsEnabled !== false
  );
  const [saving, setSaving] = useState(false);

  const [smtpStatus, setSmtpStatus] = useState(null);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setNotificationEmail(user.notificationEmail || '');
      setEmailNotificationsEnabled(user.emailNotificationsEnabled !== false);
    }
  }, [user]);

  useEffect(() => {
    const fetchSmtpStatus = async () => {
      try {
        const res = await api.get('/notifications/email-status');
        if (res.data.success) {
          setSmtpStatus(res.data.data);
        }
      } catch (err) {
        console.error('Failed to check email status:', err);
      }
    };
    fetchSmtpStatus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.put('/auth/profile', {
        name,
        phone,
        notificationEmail,
        emailNotificationsEnabled
      });
      if (res.data.success) {
        addToast('Profile Updated', 'Your profile and email alert preferences have been saved.', 'success');
        refreshUser();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    try {
      setTestingEmail(true);
      setTestResult(null);
      const target = (notificationEmail || user?.email || '').trim();
      const res = await api.post('/notifications/test-email', { email: target });
      if (res.data.success) {
        setTestResult({
          ok: true,
          message: res.data.message,
          previewUrl: res.data.data?.emailPreviewUrl || ''
        });
        addToast('Test Email Dispatched', res.data.message, 'success');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not send test email';
      setTestResult({ ok: false, message: msg });
      addToast('Email Not Sent', msg, 'info');
    } finally {
      setTestingEmail(false);
    }
  };

  const activeTargetEmail = (notificationEmail || user?.email || '').trim();

  return (
    <DashboardLayout
      title="My Customer Profile"
      subtitle="Manage your contact details and token arrival email alerts"
    >
      <div style={{ width: '100%', maxWidth: '820px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="ql-card">
          <form onSubmit={handleSubmit}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
              Account Information
            </h3>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Login Email Address (Read-only)</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="email"
                    className="form-control"
                    style={{ paddingLeft: '2.5rem', backgroundColor: '#f8fafc', color: '#64748b' }}
                    disabled
                    value={user?.email || ''}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="tel"
                    className="form-control"
                    style={{ paddingLeft: '2.5rem' }}
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', margin: '1.5rem 0 1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={18} color="#0f766e" /> Token Arrival Email Notifications
            </h3>

            <div
              style={{
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
                marginBottom: '1.25rem'
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>
                <input
                  type="checkbox"
                  checked={emailNotificationsEnabled}
                  onChange={(e) => setEmailNotificationsEnabled(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#0f766e' }}
                />
                Email me automatically when my token arrives (or is next in line) at a business
              </label>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.35rem', paddingLeft: '1.65rem' }}>
                When business staff call your token or mark it as serving, QueueLess sends an email alert with the token number, service, and business address.
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Notification Email Address (Optional Override)</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="email"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder={user?.email || 'Enter email to receive token alerts'}
                  value={notificationEmail}
                  onChange={(e) => setNotificationEmail(e.target.value)}
                />
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginTop: '0.35rem' }}>
                Alerts will be sent to: <strong>{activeTargetEmail || 'No email set'}</strong>
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', marginTop: '0.75rem' }}>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
              >
                <Check size={16} />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                disabled={testingEmail || !activeTargetEmail}
                onClick={handleSendTestEmail}
                className="btn btn-secondary"
              >
                <Send size={15} />
                {testingEmail ? 'Sending Test...' : 'Send Test Arrival Email'}
              </button>
            </div>
          </form>

          {/* SMTP Server Status & Test Feedback */}
          {smtpStatus && (
            <div
              style={{
                marginTop: '1.25rem',
                padding: '0.85rem 1rem',
                borderRadius: '8px',
                border: '1px solid',
                borderColor: smtpStatus.configured ? '#a7f3d0' : '#fde68a',
                backgroundColor: smtpStatus.configured ? '#ecfdf5' : '#fffbeb',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.65rem',
                fontSize: '0.825rem',
                color: smtpStatus.configured ? '#065f46' : '#92400e'
              }}
            >
              {smtpStatus.configured ? (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              ) : (
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              )}
              <div>
                {smtpStatus.configured ? (
                  <>
                    <strong>SMTP Mail Server Active</strong> ({smtpStatus.host}:{smtpStatus.port}). Customer token arrival emails will be delivered directly to <strong>{activeTargetEmail}</strong>.
                  </>
                ) : (
                  <>
                    <strong>Auto-Generated Sandbox Mail Active ({smtpStatus.host}:{smtpStatus.port}):</strong> QueueLess automatically generates a random Ethereal SMTP test account so every token alert sends a real viewable email preview (without reaching external Gmail inboxes). For real Gmail inbox delivery, set a sender Gmail &amp; App Password in <code>server/.env</code>.
                  </>
                )}
              </div>
            </div>
          )}

          {testResult && (
            <div
              style={{
                marginTop: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                border: '1px solid',
                borderColor: testResult.ok ? '#a7f3d0' : '#fecaca',
                backgroundColor: testResult.ok ? '#f0fdf4' : '#fef2f2',
                color: testResult.ok ? '#166534' : '#991b1b',
                fontSize: '0.825rem',
                fontWeight: 500
              }}
            >
              <div>{testResult.message}</div>
              {testResult.previewUrl && (
                <a
                  href={testResult.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-block', marginTop: '0.4rem', color: '#0f766e', fontWeight: 700, textDecoration: 'underline' }}
                >
                  Open Sent Email Preview in Browser &rarr;
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
