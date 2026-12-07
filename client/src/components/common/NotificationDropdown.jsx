import React from 'react';
import { useNotification } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, Clock, CheckCheck, Mail, MailCheck, MailWarning, MailX, ExternalLink } from 'lucide-react';

export const NotificationDropdown = ({ isOpen, onClose }) => {
  const { notifications, unreadCount, markAllAsRead, markOneAsRead } = useNotification();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleNotificationClick = (notif) => {
    markOneAsRead(notif._id);
    if (notif.tokenId) {
      navigate(`/customer/tokens/${notif.tokenId._id || notif.tokenId}`);
    }
    onClose();
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: '100%',
        right: 0,
        marginTop: '0.5rem',
        width: '360px',
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        zIndex: 50,
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.85rem 1.15rem',
          borderBottom: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc'
        }}
      >
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
          Notifications {unreadCount > 0 && <span style={{ color: '#0f766e' }}>({unreadCount})</span>}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            style={{
              fontSize: '0.75rem',
              color: '#0f766e',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
        {notifications.length === 0 ? (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
            No notifications yet
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif._id}
              onClick={() => handleNotificationClick(notif)}
              style={{
                padding: '0.85rem 1.15rem',
                borderBottom: '1px solid #f1f5f9',
                backgroundColor: notif.isRead ? '#ffffff' : '#f0fdf4',
                cursor: 'pointer',
                transition: 'background-color 0.1s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span
                  style={{
                    fontWeight: notif.isRead ? 600 : 700,
                    fontSize: '0.85rem',
                    color: notif.isRead ? '#1e293b' : '#047857'
                  }}
                >
                  {notif.title}
                </span>
                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                  {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem', lineHeight: 1.4 }}>
                {notif.message}
              </p>
              {notif.emailStatus && notif.emailStatus !== 'NONE' && (
                <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', fontWeight: 600 }}>
                  {notif.emailStatus === 'SENT' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#047857', backgroundColor: '#ecfdf5', padding: '0.15rem 0.5rem', borderRadius: '999px', border: '1px solid #a7f3d0' }}>
                      <MailCheck size={12} /> Email sent to {notif.recipientEmail}{notif.emailSenderName ? ` (from ${notif.emailSenderName})` : ''}
                    </span>
                  )}
                  {notif.emailStatus === 'ETHEREAL_PREVIEW' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap', color: '#0f766e', backgroundColor: '#f0fdfa', padding: '0.15rem 0.55rem', borderRadius: '999px', border: '1px solid #99f6e4' }}>
                      <MailCheck size={12} /> Sandbox email for {notif.recipientEmail}
                      {notif.emailPreviewUrl && (
                        <a
                          href={notif.emailPreviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', color: '#0f172a', textDecoration: 'underline', fontWeight: 700, marginLeft: '0.2rem' }}
                        >
                          Open Preview <ExternalLink size={11} />
                        </a>
                      )}
                    </span>
                  )}
                  {notif.emailStatus === 'NOT_CONFIGURED' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#b45309', backgroundColor: '#fffbeb', padding: '0.15rem 0.5rem', borderRadius: '999px', border: '1px solid #fde68a' }}>
                      <MailWarning size={12} /> Email skipped — SMTP not set{notif.emailSenderName ? ` (from ${notif.emailSenderName})` : ''}
                    </span>
                  )}
                  {notif.emailStatus === 'FAILED' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#b91c1c', backgroundColor: '#fef2f2', padding: '0.15rem 0.5rem', borderRadius: '999px', border: '1px solid #fecaca' }}>
                      <MailX size={12} /> Email failed{notif.emailError ? `: ${notif.emailError}` : ''}
                    </span>
                  )}
                  {notif.emailStatus === 'DISABLED' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#475569', backgroundColor: '#f1f5f9', padding: '0.15rem 0.5rem', borderRadius: '999px', border: '1px solid #cbd5e1' }}>
                      <Mail size={12} /> Email alerts disabled in profile
                    </span>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
