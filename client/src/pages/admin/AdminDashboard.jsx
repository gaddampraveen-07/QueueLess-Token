import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  Shield,
  Store,
  Users,
  Ticket,
  Activity,
  Layers,
  ArrowRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

export const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlatformStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics/platform');
        if (res.data.success) {
          setAnalytics(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load platform analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlatformStats();
  }, []);

  if (loading) return <LoadingSpinner text="Aggregating platform metrics..." />;

  const { businesses = {}, users = {}, tokens = {} } = analytics || {};

  return (
    <DashboardLayout
      title="Platform Super-Admin Overview"
      subtitle="System-wide performance monitoring across all registered tenant businesses"
      actions={
        <Link to="/admin/businesses" className="btn btn-primary">
          <Store size={16} /> Manage All Businesses
        </Link>
      }
    >
      {/* Platform Metric Counters */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f0fdfa', color: '#0f766e' }}>
            <Store size={24} />
          </div>
          <div>
            <div className="stat-label">Registered Businesses</div>
            <div className="stat-value">{businesses.total || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{users.total || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}>
            <Ticket size={24} />
          </div>
          <div>
            <div className="stat-label">Platform Tokens Processed</div>
            <div className="stat-value">{tokens.total || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fffbeb', color: '#d97706' }}>
            <Activity size={24} />
          </div>
          <div>
            <div className="stat-label">Tokens Today</div>
            <div className="stat-value">{tokens.today || 0}</div>
          </div>
        </div>
      </div>

      {/* Breakdown Grids */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}
      >
        {/* User Breakdown by Role */}
        <div className="ql-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              User Demographics by Role
            </h3>
            <Link to="/admin/users" style={{ fontSize: '0.8rem', color: '#0f766e', fontWeight: 600 }}>
              View All Users →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
              <span style={{ fontWeight: 600, color: '#334155' }}>Customers</span>
              <span style={{ fontWeight: 800, color: '#0f172a' }}>{users.customers || 0}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
              <span style={{ fontWeight: 600, color: '#334155' }}>Business Owners</span>
              <span style={{ fontWeight: 800, color: '#0f766e' }}>{users.owners || 0}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
              <span style={{ fontWeight: 600, color: '#334155' }}>Staff Members</span>
              <span style={{ fontWeight: 800, color: '#2563eb' }}>{users.staff || 0}</span>
            </div>
          </div>
        </div>

        {/* Business Industry Categories */}
        <div className="ql-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Business Tenant Distribution
            </h3>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {businesses.active || 0} Active • {businesses.suspended || 0} Suspended
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {businesses.categories && businesses.categories.length > 0 ? (
              businesses.categories.map((c, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.75rem', backgroundColor: '#fafbfc', borderRadius: '6px', border: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>{c.category}</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 800, color: '#0f766e' }}>{c.count} businesses</span>
                </div>
              ))
            ) : (
              <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No category data available</div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
