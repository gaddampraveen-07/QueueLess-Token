import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import socket from '../../services/socket';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { TokenStatusBadge, QueueStatusBadge } from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Users,
  Clock,
  CheckCircle,
  Play,
  Pause,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Star,
  Layers,
  PhoneCall,
  Volume2
} from 'lucide-react';

export const BusinessDashboard = () => {
  const { business, refreshUser } = useAuth();
  const { addToast } = useNotification();

  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [callingNext, setCallingNext] = useState(false);

  const fetchQueueData = async () => {
    try {
      const res = await api.get('/tokens/business/queue');
      if (res.data.success) {
        setQueueData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch business queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueueData();

    if (business?._id) {
      socket.emit('join_business_queue', business._id);

      const handleQueueUpdate = () => {
        fetchQueueData();
      };

      socket.on('queue_updated', handleQueueUpdate);

      return () => {
        socket.emit('leave_business_queue', business._id);
        socket.off('queue_updated', handleQueueUpdate);
      };
    }
  }, [business?._id]);

  const handleCallNext = async () => {
    try {
      setCallingNext(true);
      const res = await api.post('/tokens/call-next', {});
      if (res.data.success) {
        addToast(
          'Token Called!',
          `Now serving token ${res.data.data.tokenNumber} (${res.data.data.customerName})`,
          'success'
        );
        fetchQueueData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to call next customer');
    } finally {
      setCallingNext(false);
    }
  };

  const handleToggleQueueStatus = async (newStatus) => {
    try {
      const res = await api.put(`/businesses/${business._id}/queue-status`, { status: newStatus });
      if (res.data.success) {
        addToast('Queue Status Updated', `Queue is now ${newStatus}`, 'info');
        refreshUser();
        fetchQueueData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update queue status');
    }
  };

  if (loading) return <LoadingSpinner text="Loading business dashboard..." />;

  const { serving = [], waiting = [], metrics = {}, recentHistory = [] } = queueData || {};

  return (
    <DashboardLayout
      title={`${business?.name || 'Business'} Dashboard`}
      subtitle={`Tenant ID: ${business?._id?.slice(-8)} • Real-Time Queue Operations`}
      actions={
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {/* Pause / Resume Controls */}
          {business?.queueStatus === 'ACTIVE' ? (
            <button
              onClick={() => handleToggleQueueStatus('PAUSED')}
              className="btn btn-secondary btn-sm"
              title="Pause queue (customers cannot join)"
            >
              <Pause size={14} /> Pause Queue
            </button>
          ) : (
            <button
              onClick={() => handleToggleQueueStatus('ACTIVE')}
              className="btn btn-success btn-sm"
              title="Open and resume queue"
            >
              <Play size={14} /> Resume Queue
            </button>
          )}

          <button
            onClick={handleCallNext}
            disabled={callingNext || waiting.length === 0}
            className="btn btn-primary btn-sm"
            style={{ backgroundColor: waiting.length > 0 ? '#0f766e' : '#94a3b8' }}
          >
            <PhoneCall size={14} />
            <span>{callingNext ? 'Calling...' : `Call Next (${waiting.length})`}</span>
          </button>
        </div>
      }
    >
      {/* Top Stat Metrics */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f0fdfa', color: '#0f766e' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="stat-label">Currently Waiting</div>
            <div className="stat-value">{metrics.waitingCount || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-label">Now Serving</div>
            <div className="stat-value">{metrics.servingCount || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="stat-label">Completed Today</div>
            <div className="stat-value">{metrics.completedToday || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fffbeb', color: '#d97706' }}>
            <Star size={24} />
          </div>
          <div>
            <div className="stat-label">Business Rating</div>
            <div className="stat-value">
              {business?.rating ? business.rating.toFixed(1) : '5.0'}
              <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#94a3b8', marginLeft: '0.35rem' }}>
                ({business?.ratingCount || 0})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Queue Management Split View */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}
      >
        {/* Left Column: Currently Serving */}
        <div className="ql-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Currently Serving Customers
            </h3>
            <span className="badge badge-serving live-pulse">Live</span>
          </div>

          {serving.length === 0 ? (
            <div
              style={{
                padding: '2.5rem 1rem',
                textAlign: 'center',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                border: '1px dashed #cbd5e1'
              }}
            >
              <Clock size={32} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
              <div style={{ fontWeight: 600, color: '#334155' }}>No Customer Being Served</div>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem', marginBottom: '1rem' }}>
                {waiting.length > 0 ? `${waiting.length} customer(s) are waiting in line.` : 'Queue is currently empty.'}
              </p>
              {waiting.length > 0 && (
                <button
                  onClick={handleCallNext}
                  disabled={callingNext}
                  className="btn btn-primary btn-sm"
                >
                  <PhoneCall size={14} /> Call Next Customer
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {serving.map((tok) => (
                <div
                  key={tok._id}
                  style={{
                    backgroundColor: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '8px',
                    padding: '1.25rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        color: '#1e40af',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      {tok.tokenNumber}
                    </span>
                    <span className="badge badge-serving">● At Desk</span>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a', marginTop: '0.35rem' }}>
                    {tok.customerName}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#0f766e', fontWeight: 600 }}>
                    {tok.serviceId?.name} (~{tok.serviceId?.estimatedDuration || 15}m)
                  </div>
                  {tok.notes && (
                    <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.4rem', fontStyle: 'italic' }}>
                      Note: "{tok.notes}"
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <Link
                      to="/business/queue"
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      Complete or Manage in Queue Center <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Next in Line / Waiting Queue Preview */}
        <div className="ql-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Waiting Queue ({waiting.length})
            </h3>
            <Link to="/business/queue" style={{ fontSize: '0.825rem', color: '#0f766e', fontWeight: 600 }}>
              Full Queue View →
            </Link>
          </div>

          {waiting.length === 0 ? (
            <div
              style={{
                padding: '2.5rem 1rem',
                textAlign: 'center',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                border: '1px dashed #cbd5e1',
                color: '#64748b',
                fontSize: '0.875rem'
              }}
            >
              No customers waiting right now.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {waiting.slice(0, 4).map((tok, idx) => (
                <div
                  key={tok._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: '#e2e8f0',
                        color: '#475569',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      #{idx + 1}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#0f172a' }}>
                          {tok.tokenNumber}
                        </span>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#334155' }}>
                          {tok.customerName}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {tok.serviceId?.name} • Est. Wait: ~{tok.estimatedWaitMinutes}m
                      </div>
                    </div>
                  </div>

                  <span className="badge badge-waiting">Waiting</span>
                </div>
              ))}

              {waiting.length > 4 && (
                <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
                  + {waiting.length - 4} more customers in queue
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem'
        }}
      >
        <Link
          to="/business/queue"
          className="ql-card ql-card-hover"
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}
        >
          <div style={{ padding: '0.65rem', backgroundColor: '#f0fdfa', borderRadius: '8px', color: '#0f766e' }}>
            <Clock size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>Queue Manager</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Call, serve, skip & cancel</div>
          </div>
        </Link>

        <Link
          to="/business/services"
          className="ql-card ql-card-hover"
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}
        >
          <div style={{ padding: '0.65rem', backgroundColor: '#eff6ff', borderRadius: '8px', color: '#2563eb' }}>
            <Layers size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>Manage Services</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Durations & pricing</div>
          </div>
        </Link>

        <Link
          to="/business/analytics"
          className="ql-card ql-card-hover"
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}
        >
          <div style={{ padding: '0.65rem', backgroundColor: '#ecfdf5', borderRadius: '8px', color: '#059669' }}>
            <TrendingUp size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>Analytics & Peaks</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Wait times & throughput</div>
          </div>
        </Link>

        <Link
          to="/business/staff"
          className="ql-card ql-card-hover"
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}
        >
          <div style={{ padding: '0.65rem', backgroundColor: '#fdf2f8', borderRadius: '8px', color: '#db2777' }}>
            <Users size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>Staff Accounts</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Counter access & logins</div>
          </div>
        </Link>
      </div>
    </DashboardLayout>
  );
};
