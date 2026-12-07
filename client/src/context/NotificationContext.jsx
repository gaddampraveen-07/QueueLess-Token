import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import socket from '../services/socket';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  const addToast = (title, message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, message, type }]);

    // Auto dismiss toast after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchNotifications = async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.data);
        setUnreadCount(res.data.unreadCount);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/mark-read', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark notifications read:', err);
    }
  };

  const markOneAsRead = async (id) => {
    try {
      await api.put('/notifications/mark-read', { notificationId: id });
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  // Whenever user changes (log in, switch account, log out), reset and re-fetch for this specific user
  useEffect(() => {
    setNotifications([]);
    setUnreadCount(0);
    if (user) {
      fetchNotifications();
    }
  }, [user?.id, user?._id]);

  // Listen to live socket events strictly intended for this current user
  useEffect(() => {
    if (!user) return;

    const currentUserId = (user.id || user._id).toString();

    const handleNewNotification = (notif) => {
      if (!notif) return;
      // Strict isolation check: Only process notification if it belongs to this specific user
      const notifUserId = notif.userId ? notif.userId.toString() : '';
      if (notifUserId && notifUserId !== currentUserId) {
        return; // Discard notification belonging to a different user
      }

      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((prev) => prev + 1);
      const emailSuffix =
        notif.emailStatus === 'SENT' && notif.recipientEmail
          ? ` (Email sent to ${notif.recipientEmail})`
          : notif.emailStatus === 'ETHEREAL_PREVIEW' && notif.recipientEmail
            ? ` (Sandbox email preview ready for ${notif.recipientEmail})`
            : '';
      addToast(notif.title, `${notif.message}${emailSuffix}`, 'alert');
    };

    socket.on('new_notification', handleNewNotification);

    return () => {
      socket.off('new_notification', handleNewNotification);
    };
  }, [user?.id, user?._id]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toasts,
        addToast,
        removeToast,
        fetchNotifications,
        markAllAsRead,
        markOneAsRead
      }}
    >
      {children}

      {/* Floating Toast Alerts */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-item">
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>
                {toast.title}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#475569', marginTop: '0.15rem' }}>
                {toast.message}
              </div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: 1 }}
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
