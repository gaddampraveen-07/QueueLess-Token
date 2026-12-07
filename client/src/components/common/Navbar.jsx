import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useSidebar } from '../../context/SidebarContext';
import { NotificationDropdown } from './NotificationDropdown';
import {
  Clock,
  Bell,
  LogOut,
  Compass,
  LayoutDashboard
} from 'lucide-react';

export const Navbar = () => {
  const { user, logout, isCustomer, isOwner, isStaff, isAdmin } = useAuth();
  const { unreadCount } = useNotification();
  const { isSidebarOpen, toggleSidebar, openSidebar } = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();

  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef(null);

  // Close notification dropdown whenever the user changes or navigation occurs
  useEffect(() => {
    setShowNotifications(false);
  }, [user?.id, user?._id, location.pathname]);

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  const getDashboardPath = () => {
    if (isAdmin) return '/admin/dashboard';
    if (isOwner) return '/business/dashboard';
    if (isStaff) return '/staff/dashboard';
    return '/customer/dashboard';
  };

  const isDashboardRoute =
    location.pathname.startsWith('/customer') ||
    location.pathname.startsWith('/business') ||
    location.pathname.startsWith('/staff') ||
    location.pathname.startsWith('/admin');

  const handleSidebarIconClick = () => {
    if (isDashboardRoute) {
      toggleSidebar();
    } else {
      openSidebar();
      navigate(getDashboardPath());
    }
  };

  const handleLogout = () => {
    setShowNotifications(false);
    logout();
    navigate('/login');
  };

  return (
    <nav
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        height: '64px',
        zIndex: 1000, // Navbar is strictly on top of sidebar and scrolling content
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '0 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        {/* Left: Dashboard Icon Toggle & Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {user && (
            <button
              onClick={handleSidebarIconClick}
              title={isSidebarOpen && isDashboardRoute ? 'Close Sidebar' : 'Open Sidebar'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                backgroundColor: isSidebarOpen && isDashboardRoute ? '#f0fdfa' : '#f8fafc',
                border: '1px solid',
                borderColor: isSidebarOpen && isDashboardRoute ? '#0f766e' : '#e2e8f0',
                color: isSidebarOpen && isDashboardRoute ? '#0f766e' : '#475569',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <LayoutDashboard size={20} />
            </button>
          )}

          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                backgroundColor: '#0f766e',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}
            >
              <Clock size={20} strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', lineHeight: 1 }}>
                Queue<span style={{ color: '#0f766e' }}>Less</span>
              </div>
              <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 500, letterSpacing: '0.04em' }}>
                SMART TOKEN SYSTEM
              </div>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Navigation Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }} className="desktop-links">
          <Link
            to="/businesses"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: '#475569'
            }}
          >
            <Compass size={16} /> Explore Businesses
          </Link>
          <Link
            to="/about"
            style={{
              fontSize: '0.875rem',
              fontWeight: 600,
              color: '#475569'
            }}
          >
            About & Architecture
          </Link>
        </div>

        {/* Right Section: Notifications & User Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user ? (
            <>
              {/* Notification Bell with Outside-Click Handler */}
              <div style={{ position: 'relative' }} ref={notificationRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  style={{
                    position: 'relative',
                    padding: '0.5rem',
                    borderRadius: '8px',
                    color: '#475569',
                    backgroundColor: showNotifications ? '#f0fdfa' : '#f8fafc',
                    border: '1px solid',
                    borderColor: showNotifications ? '#0f766e' : '#e2e8f0',
                    display: 'flex',
                    cursor: 'pointer'
                  }}
                  title="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </button>
                <NotificationDropdown
                  isOpen={showNotifications}
                  onClose={() => setShowNotifications(false)}
                />
              </div>

              {/* User badge and logout */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    display: 'inline-block',
                    textAlign: 'right'
                  }}
                  className="user-label-desktop"
                >
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                    {user.name.split(' ')[0]}
                  </div>
                  <div style={{ fontSize: '0.675rem', color: '#64748b', textTransform: 'capitalize' }}>
                    {user.role.replace('_', ' ')}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="btn btn-secondary btn-sm"
                  title="Sign Out"
                  style={{ padding: '0.45rem' }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Sign In
              </Link>
              <Link to="/register-business" className="btn btn-primary btn-sm">
                For Businesses
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
