import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { QueueStatusBadge } from '../common/Badge';
import {
  LayoutDashboard,
  Users,
  Clock,
  Layers,
  BarChart3,
  MessageSquare,
  Settings,
  History,
  Store,
  Compass,
  Ticket,
  User,
  LogOut
} from 'lucide-react';

export const DashboardLayout = ({ children, title, subtitle, actions }) => {
  const { user, business, logout, isCustomer, isOwner, isStaff, isAdmin } = useAuth();
  const { isSidebarOpen, closeSidebar } = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (isOwner) {
      return [
        { label: 'Overview', to: '/business/dashboard', icon: <LayoutDashboard size={18} /> },
        { label: 'Queue Management', to: '/business/queue', icon: <Clock size={18} /> },
        { label: 'Services', to: '/business/services', icon: <Layers size={18} /> },
        { label: 'Staff Members', to: '/business/staff', icon: <Users size={18} /> },
        { label: 'Analytics', to: '/business/analytics', icon: <BarChart3 size={18} /> },
        { label: 'Customer Feedback', to: '/business/feedback', icon: <MessageSquare size={18} /> },
        { label: 'Queue History', to: '/business/history', icon: <History size={18} /> },
        { label: 'Settings', to: '/business/settings', icon: <Settings size={18} /> }
      ];
    }

    if (isStaff) {
      return [
        { label: 'Staff Desk', to: '/staff/dashboard', icon: <Clock size={18} /> },
        { label: 'Live Queue View', to: '/staff/queue', icon: <LayoutDashboard size={18} /> }
      ];
    }

    if (isAdmin) {
      return [
        { label: 'Platform Stats', to: '/admin/dashboard', icon: <BarChart3 size={18} /> },
        { label: 'All Businesses', to: '/admin/businesses', icon: <Store size={18} /> },
        { label: 'All Users', to: '/admin/users', icon: <Users size={18} /> }
      ];
    }

    // Customer
    return [
      { label: 'My Dashboard', to: '/customer/dashboard', icon: <LayoutDashboard size={18} /> },
      { label: 'My Tokens', to: '/customer/tokens', icon: <Ticket size={18} /> },
      { label: 'Explore Businesses', to: '/businesses', icon: <Compass size={18} /> },
      { label: 'My Profile', to: '/customer/profile', icon: <User size={18} /> }
    ];
  };

  const navLinks = getNavLinks();

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 64px)', backgroundColor: '#f8fafc', position: 'relative' }}>
      {/* Sidebar Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="sidebar-backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            top: '64px',
            backgroundColor: 'rgba(15, 23, 42, 0.4)',
            zIndex: 35,
            display: 'none'
          }}
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          width: isSidebarOpen ? '260px' : '0px',
          minWidth: isSidebarOpen ? '260px' : '0px',
          backgroundColor: '#ffffff',
          borderRight: isSidebarOpen ? '1px solid #e2e8f0' : 'none',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: '64px',
          height: 'calc(100vh - 64px)',
          overflowY: 'auto',
          overflowX: 'hidden',
          overscrollBehavior: 'contain',
          zIndex: 40,
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease',
          opacity: isSidebarOpen ? 1 : 0,
          pointerEvents: isSidebarOpen ? 'auto' : 'none',
          flexShrink: 0
        }}
      >
        <div style={{ width: '260px', display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Business Tenant or Role Info */}
          <div
            style={{
              padding: '1.25rem',
              borderBottom: '1px solid #f1f5f9',
              backgroundColor: '#fafbfc'
            }}
          >
            <div style={{ fontSize: '0.725rem', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700, letterSpacing: '0.05em' }}>
              {isAdmin ? 'System Administrator' : isCustomer ? 'Customer Portal' : 'Tenant Workspace'}
            </div>
            <div
              style={{
                fontWeight: 700,
                fontSize: '0.95rem',
                color: '#0f172a',
                marginTop: '0.2rem',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {business?.name || (isAdmin ? 'Platform Admin' : user?.name)}
            </div>
            {business && (
              <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <QueueStatusBadge status={business.queueStatus} />
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{business.category.split('&')[0]}</span>
              </div>
            )}
          </div>

          {/* Navigation Items */}
          <nav style={{ padding: '0.85rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#0f766e' : '#475569',
                    backgroundColor: isActive ? '#f0fdfa' : 'transparent',
                    border: isActive ? '1px solid #ccfbf1' : '1px solid transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span style={{ color: isActive ? '#0f766e' : '#64748b' }}>{link.icon}</span>
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Sidebar Footer: Logout Only (Switch Demo Role removed after login) */}
          <div style={{ padding: '1rem', borderTop: '1px solid #f1f5f9' }}>
            <button
              onClick={handleLogout}
              className="btn btn-danger-outline btn-sm"
              style={{ width: '100%', justifyContent: 'flex-start', fontSize: '0.85rem' }}
            >
              <LogOut size={15} /> Log Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '2rem', minWidth: 0 }}>
        {/* Page Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.75rem'
          }}
        >
          <div>
            <h1 className="page-title">{title}</h1>
            {subtitle && <p className="page-subtitle">{subtitle}</p>}
          </div>

          {actions && <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>{actions}</div>}
        </div>

        {children}
      </main>
    </div>
  );
};
