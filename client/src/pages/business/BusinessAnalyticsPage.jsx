import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import {
  BarChart3,
  Clock,
  CheckCircle,
  Users,
  Flame,
  Star,
  Activity,
  Layers,
  ArrowUpRight
} from 'lucide-react';

export const BusinessAnalyticsPage = () => {
  const { business } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/analytics/business?businessId=${business?._id}`);
        if (res.data.success) {
          setAnalytics(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    if (business?._id) {
      fetchAnalytics();
    }
  }, [business?._id]);

  if (loading) return <LoadingSpinner text="Computing queue throughput & analytics..." />;

  const { summary = {}, hourlyActivity = [], servicePopularity = [], recentFeedback = [] } = analytics || {};

  // Find max tokens for chart scaling
  const maxHourlyTokens = Math.max(...hourlyActivity.map((h) => h.tokens), 1);

  return (
    <DashboardLayout
      title="Business Analytics & Queue Intelligence"
      subtitle="Data-driven insights on wait times, customer throughput, and peak operating hours"
    >
      {/* Metrics Row 1 */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f0fdfa', color: '#0f766e' }}>
            <Activity size={24} />
          </div>
          <div>
            <div className="stat-label">Total Tokens Today</div>
            <div className="stat-value">{summary.totalTokensToday || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="stat-label">Completed Services</div>
            <div className="stat-value">{summary.completedToday || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-label">Average Wait Time</div>
            <div className="stat-value">~{summary.avgWaitTimeMinutes || 15}m</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fffbeb', color: '#d97706' }}>
            <Flame size={24} />
          </div>
          <div>
            <div className="stat-label">Peak Queue Hour</div>
            <div className="stat-value" style={{ fontSize: '1.25rem' }}>{summary.peakHour || '11 AM'}</div>
          </div>
        </div>
      </div>

      {/* Row 2: Secondary stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}
      >
        <div className="ql-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Currently Waiting</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>{summary.waitingNow || 0}</div>
        </div>
        <div className="ql-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Currently Serving</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e40af' }}>{summary.servingNow || 0}</div>
        </div>
        <div className="ql-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Skipped Customers</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#7c3aed' }}>{summary.skippedToday || 0}</div>
        </div>
        <div className="ql-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Cancelled Tokens</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#dc2626' }}>{summary.cancelledToday || 0}</div>
        </div>
        <div className="ql-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Avg Service Time</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f766e' }}>~{summary.avgServiceTimeMinutes || 20}m</div>
        </div>
      </div>

      {/* Peak Queue Hours Chart */}
      <div className="ql-card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Peak Queue Hours (Today's Traffic Distribution)
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Number of customer tokens generated across working hours
            </p>
          </div>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: '#fef3c7',
              color: '#b45309',
              padding: '0.2rem 0.6rem',
              borderRadius: '4px'
            }}
          >
            Peak: {summary.peakHour}
          </span>
        </div>

        {/* Visual Bar Graph */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: '0.75rem',
            height: '180px',
            paddingTop: '1rem',
            borderBottom: '1px solid #e2e8f0',
            overflowX: 'auto'
          }}
        >
          {hourlyActivity.map((item, idx) => {
            const heightPercent = Math.max(10, (item.tokens / maxHourlyTokens) * 100);
            const isPeak = item.tokens === maxHourlyTokens && item.tokens > 0;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  minWidth: '40px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  height: '100%',
                  justifyContent: 'flex-end'
                }}
              >
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: isPeak ? '#0f766e' : '#64748b', marginBottom: '0.25rem' }}>
                  {item.tokens}
                </div>
                <div
                  style={{
                    width: '100%',
                    height: `${heightPercent}%`,
                    backgroundColor: isPeak ? '#0f766e' : '#cbd5e1',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 0.3s ease'
                  }}
                />
                <div style={{ fontSize: '0.675rem', color: '#94a3b8', marginTop: '0.5rem', whiteSpace: 'nowrap' }}>
                  {item.hour}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Service Popularity & Recent Customer Feedback */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '1.5rem'
        }}
      >
        {/* Service Popularity */}
        <div className="ql-card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '1.25rem' }}>
            Top Requested Services
          </h3>

          {servicePopularity.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No service breakdown available.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {servicePopularity.map((svc, idx) => (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>{svc.name}</span>
                    <span style={{ fontWeight: 700, color: '#0f766e' }}>{svc.count} tokens</span>
                  </div>
                  <div style={{ height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        backgroundColor: '#0f766e',
                        width: `${Math.min(100, (svc.count / (servicePopularity[0]?.count || 1)) * 100)}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Feedback */}
        <div className="ql-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Customer Feedback Rating
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#f59e0b', fontWeight: 700 }}>
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
              <span>{summary.rating ? summary.rating.toFixed(1) : '5.0'} / 5.0</span>
            </div>
          </div>

          {recentFeedback.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No customer feedback submitted yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {recentFeedback.map((fb) => (
                <div
                  key={fb._id}
                  style={{
                    padding: '0.85rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#0f172a' }}>
                      {fb.customerName}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.1rem', color: '#f59e0b' }}>
                      {[...Array(fb.rating)].map((_, i) => (
                        <Star key={i} size={12} fill="#f59e0b" color="#f59e0b" />
                      ))}
                    </div>
                  </div>
                  {fb.comment && (
                    <p style={{ fontSize: '0.8rem', color: '#475569', fontStyle: 'italic' }}>
                      "{fb.comment}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
