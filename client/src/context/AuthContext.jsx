import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import socket from '../services/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('queueless_token'));
  const [loading, setLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('queueless_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            setBusiness(res.data.business);
            // Join user-specific socket notification room strictly for this user
            socket.emit('join_user_notifications', res.data.user.id || res.data.user._id);
          }
        } catch (err) {
          console.error('Failed to load user with stored token:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    // Leave previous user notifications if any
    if (user?.id || user?._id) {
      socket.emit('leave_user_notifications', user.id || user._id);
    }

    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      localStorage.setItem('queueless_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setBusiness(res.data.business || null);
      socket.emit('join_user_notifications', res.data.user.id || res.data.user._id);
      return res.data;
    }
  };

  const registerCustomer = async (data) => {
    if (user?.id || user?._id) {
      socket.emit('leave_user_notifications', user.id || user._id);
    }

    const res = await api.post('/auth/register-customer', data);
    if (res.data.success) {
      localStorage.setItem('queueless_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setBusiness(null);
      socket.emit('join_user_notifications', res.data.user.id || res.data.user._id);
      return res.data;
    }
  };

  const registerBusiness = async (data) => {
    if (user?.id || user?._id) {
      socket.emit('leave_user_notifications', user.id || user._id);
    }

    const res = await api.post('/auth/register-business', data);
    if (res.data.success) {
      localStorage.setItem('queueless_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setBusiness(res.data.business);
      socket.emit('join_user_notifications', res.data.user.id || res.data.user._id);
      return res.data;
    }
  };

  const logout = () => {
    if (user?.id || user?._id) {
      socket.emit('leave_user_notifications', user.id || user._id);
    } else {
      socket.emit('leave_user_notifications', null);
    }
    localStorage.removeItem('queueless_token');
    localStorage.removeItem('queueless_user');
    setToken(null);
    setUser(null);
    setBusiness(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.user);
        setBusiness(res.data.business);
      }
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  const isCustomer = user?.role === 'customer';
  const isOwner = user?.role === 'business_owner';
  const isStaff = user?.role === 'staff';
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        token,
        loading,
        login,
        registerCustomer,
        registerBusiness,
        logout,
        refreshUser,
        isCustomer,
        isOwner,
        isStaff,
        isAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
