import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import socket from '../../services/socket';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { TokenStatusBadge } from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  PhoneCall,
  CheckCircle,
  SkipForward,
  Clock,
  Radio,
  User,
  AlertCircle
} from 'lucide-react';

export const StaffDashboard = () => {
  const { user, business } = useAuth();
  const { addToast } = useNotification();

  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [callingNext, setCallingNext] = useState(false);

  const fetchQueue = async () => {
    try {
      const res = await api.get('/tokens/business/queue');
      if (res.data.success) {
        setQueueData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load queue for staff:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();

    if (business?._id) {
      socket.emit('join_business_queue', business._id);

      const handleUpdate = () => {
        fetchQueue();
      };

      socket.on('queue_updated', handleUpdate);

      return () => {
        socket.emit('leave_business_queue', business._id);
        socket.off('queue_updated', handleUpdate);
      };
    }
  }, [business?._id]);

  const handleCallNext = async () => {
    try {
      setCallingNext(true);
      const res = await api.post('/tokens/call-next', {});
      if (res.data.success) {
        addToast(
          'Token Called',
          `Calling ${res.data.data.tokenNumber} (${res.data.data.customerName})`,
          'success'
        );
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to call next customer');
    } finally {
      setCallingNext(false);
    }
  };

  const handleComplete = async (tokenId) => {
    try {
      const res = await api.put(`/tokens/${tokenId}/complete`, {});
      if (res.data.success) {
        addToast('Service Completed', 'Token marked as completed', 'success');
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete token');
    }
  };

  const handleSkip = async (tokenId) => {
    if (!window.confirm('Skip this customer token? (Absent when called)')) return;

    try {
      const res = await api.put(`/tokens/${tokenId}/skip`, {
        notes: 'Absent at counter'
      });
      if (res.data.success) {
        addToast('Token Skipped', 'Token marked as skipped', 'info');
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to skip token');
    }
  };

  if (loading) return <LoadingSpinner text="Connecting to counter desk..." />;

  const { serving = [], waiting = [] } = queueData || {};

  return (
    <DashboardLayout
      title={`Counter Desk: ${business?.name || 'Service Center'}`}
      subtitle={`Staff Operator: ${user?.name} • Live Queue Stream`}
      actions={
        <button
          onClick={handleCallNext}
          disabled={callingNext || waiting.length === 0}
          className="btn btn-primary btn-lg"
          style={{ fontWeight: 700 }}
        >
          <PhoneCall size={18} />
          <span>{callingNext ? 'Calling...' : `Call Next Waiting (${waiting.length})`}</span>
        </button>
      }
    >
      {/* Top Banner: Serving Active Token */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem' }}>
          Currently Serving at Counter
        </h2>

        {serving.length === 0 ? (
          <div className="ql-card" style={{ padding: '2.5rem', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
            <Clock size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
              Counter Desk is Free
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem', marginBottom: '1.25rem' }}>
              {waiting.length > 0 ? `${waiting.length} customer(s) waiting in queue.` : 'No customers currently waiting.'}
            </p>
            {waiting.length > 0 && (
              <button
                onClick={handleCallNext}
                disabled={callingNext}
                className="btn btn-primary"
              >
                <PhoneCall size={16} /> Call Next Customer
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
            {serving.map((tok) => (
              <div
                key={tok._id}
                className="ql-card"
                style={{
                  backgroundColor: '#eff6ff',
                  border: '2px solid #bfdbfe',
                  padding: '1.5rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: '2.75rem',
                      fontWeight: 800,
                      color: '#1e40af',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    {tok.tokenNumber}
                  </span>
                  <span className="badge badge-serving live-pulse">In Service</span>
                </div>

                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
                  {tok.customerName}
                </div>

                <div style={{ fontSize: '0.9rem', color: '#0f766e', fontWeight: 600 }}>
                  Service: {tok.serviceId?.name} (~{tok.serviceId?.estimatedDuration || 15}m)
                </div>

                {tok.notes && (
                  <div style={{ fontSize: '0.85rem', color: '#334155', marginTop: '0.5rem', fontStyle: 'italic', backgroundColor: '#ffffff', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                    Customer Request: "{tok.notes}"
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button
                    onClick={() => handleComplete(tok._id)}
                    className="btn btn-success"
                    style={{ flex: 1 }}
                  >
                    <CheckCircle size={16} /> Complete Service
                  </button>
                  <button
                    onClick={() => handleSkip(tok._id)}
                    className="btn btn-secondary"
                  >
                    <SkipForward size={16} /> Skip
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Waiting List */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem' }}>
          Waiting Queue ({waiting.length})
        </h2>

        {waiting.length === 0 ? (
          <div className="ql-card" style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
            No customers waiting.
          </div>
        ) : (
          <div className="table-responsive ql-card" style={{ padding: 0 }}>
            <table className="ql-table">
              <thead>
                <tr>
                  <th>Pos</th>
                  <th>Token #</th>
                  <th>Customer Name</th>
                  <th>Service</th>
                  <th>Est. Wait</th>
                  <th>Joined Time</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {waiting.map((tok, idx) => (
                  <tr key={tok._id}>
                    <td>
                      <span
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: idx === 0 ? '#ccfbf1' : '#f1f5f9',
                          color: idx === 0 ? '#0f766e' : '#475569',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td style={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{tok.tokenNumber}</td>
                    <td style={{ fontWeight: 600 }}>{tok.customerName}</td>
                    <td>{tok.serviceId?.name}</td>
                    <td style={{ color: '#0f766e', fontWeight: 700 }}>~{tok.estimatedWaitMinutes}m</td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {new Date(tok.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td>
                      <button
                        onClick={handleCallNext}
                        disabled={callingNext}
                        className="btn btn-primary btn-sm"
                      >
                        <PhoneCall size={13} /> Call
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
