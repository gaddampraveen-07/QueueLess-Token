import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import socket from '../../services/socket';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { TokenStatusBadge, QueueStatusBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  PhoneCall,
  CheckCircle,
  SkipForward,
  Ban,
  Pause,
  Play,
  Clock,
  User,
  AlertCircle,
  Radio
} from 'lucide-react';

export const QueueManagementPage = () => {
  const { business, refreshUser } = useAuth();
  const { addToast } = useNotification();

  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [callingNext, setCallingNext] = useState(false);

  // Destructive Action / Cancel Modal
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [tokenToCancel, setTokenToCancel] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchQueue = async () => {
    try {
      const res = await api.get('/tokens/business/queue');
      if (res.data.success) {
        setQueueData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();

    if (business?._id) {
      socket.emit('join_business_queue', business._id);

      const handleQueueUpdate = () => {
        fetchQueue();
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
          'Token Called',
          `Token ${res.data.data.tokenNumber} is now serving!`,
          'success'
        );
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error calling next customer');
    } finally {
      setCallingNext(false);
    }
  };

  const handleStartServing = async (tokenId) => {
    try {
      const res = await api.put(`/tokens/${tokenId}/serving`, {});
      if (res.data.success) {
        addToast('Serving Started', 'Customer is now at the counter', 'info');
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start serving');
    }
  };

  const handleComplete = async (tokenId) => {
    try {
      const res = await api.put(`/tokens/${tokenId}/complete`, {});
      if (res.data.success) {
        addToast('Token Completed', 'Service finished. Notification sent for feedback.', 'success');
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete token');
    }
  };

  const handleSkip = async (tokenId) => {
    if (!window.confirm('Mark this customer as skipped? (They were absent when called)')) return;

    try {
      const res = await api.put(`/tokens/${tokenId}/skip`, {
        notes: 'Customer absent when called at counter'
      });
      if (res.data.success) {
        addToast('Token Skipped', 'Customer was marked as skipped', 'info');
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to skip token');
    }
  };

  const handleOpenCancelModal = (tok) => {
    setTokenToCancel(tok);
    setCancelReason('');
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!tokenToCancel) return;

    try {
      setCancelling(true);
      const res = await api.put(`/tokens/${tokenToCancel._id}/cancel`, {
        reason: cancelReason || 'Cancelled by staff'
      });
      if (res.data.success) {
        addToast('Token Cancelled', `Token ${tokenToCancel.tokenNumber} was cancelled`, 'info');
        setCancelModalOpen(false);
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel token');
    } finally {
      setCancelling(false);
    }
  };

  const handleToggleQueueStatus = async (newStatus) => {
    try {
      const res = await api.put(`/businesses/${business._id}/queue-status`, { status: newStatus });
      if (res.data.success) {
        addToast('Status Changed', `Queue is now ${newStatus}`, 'info');
        refreshUser();
        fetchQueue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update queue status');
    }
  };

  if (loading) return <LoadingSpinner text="Connecting to live queue manager..." />;

  const { serving = [], waiting = [], metrics = {} } = queueData || {};

  return (
    <DashboardLayout
      title="Live Queue Management Desk"
      subtitle="Real-time token calling, desk serving, and waiting line management"
      actions={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>
            <Radio size={14} className="live-pulse" /> Live Stream
          </div>

          {business?.queueStatus === 'ACTIVE' ? (
            <button
              onClick={() => handleToggleQueueStatus('PAUSED')}
              className="btn btn-secondary btn-sm"
            >
              <Pause size={14} /> Pause Queue
            </button>
          ) : (
            <button
              onClick={() => handleToggleQueueStatus('ACTIVE')}
              className="btn btn-success btn-sm"
            >
              <Play size={14} /> Resume Queue
            </button>
          )}

          <button
            onClick={handleCallNext}
            disabled={callingNext || waiting.length === 0}
            className="btn btn-primary"
            style={{ fontWeight: 700 }}
          >
            <PhoneCall size={16} />
            <span>{callingNext ? 'Calling...' : `Call Next Waiting (${waiting.length})`}</span>
          </button>
        </div>
      }
    >
      {/* Currently Serving Section */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
            Currently Serving at Counter ({serving.length})
          </h2>
          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Completed today: <strong>{metrics.completedToday || 0}</strong>
          </span>
        </div>

        {serving.length === 0 ? (
          <div
            className="ql-card"
            style={{
              padding: '2.5rem',
              textAlign: 'center',
              backgroundColor: '#ffffff',
              border: '1px dashed #cbd5e1'
            }}
          >
            <Clock size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
              Counter is Currently Open
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem', marginBottom: '1.25rem' }}>
              {waiting.length > 0
                ? `${waiting.length} customer(s) are in the waiting queue.`
                : 'No customers currently waiting.'}
            </p>
            {waiting.length > 0 && (
              <button
                onClick={handleCallNext}
                disabled={callingNext}
                className="btn btn-primary"
              >
                <PhoneCall size={16} /> Call Next Customer Now
              </button>
            )}
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
              gap: '1.25rem'
            }}
          >
            {serving.map((tok) => (
              <div
                key={tok._id}
                className="ql-card"
                style={{
                  backgroundColor: '#eff6ff',
                  border: '2px solid #bfdbfe',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        fontSize: '2.5rem',
                        fontWeight: 800,
                        color: '#1e40af',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      {tok.tokenNumber}
                    </span>
                    <span className="badge badge-serving live-pulse">Active Service</span>
                  </div>

                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
                    {tok.customerName}
                  </div>

                  <div style={{ fontSize: '0.9rem', color: '#0f766e', fontWeight: 600, marginTop: '0.2rem' }}>
                    {tok.serviceId?.name} (~{tok.serviceId?.estimatedDuration || 15} mins)
                  </div>

                  {tok.customerPhone && (
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
                      Phone: {tok.customerPhone}
                    </div>
                  )}

                  {tok.notes && (
                    <div
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #bfdbfe',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '6px',
                        fontSize: '0.825rem',
                        color: '#334155',
                        marginTop: '0.75rem',
                        fontStyle: 'italic'
                      }}
                    >
                      Customer note: "{tok.notes}"
                    </div>
                  )}
                </div>

                {/* Counter Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleComplete(tok._id)}
                    className="btn btn-success"
                    style={{ flex: 1, minWidth: '130px' }}
                  >
                    <CheckCircle size={16} /> Mark Completed
                  </button>

                  <button
                    onClick={() => handleSkip(tok._id)}
                    className="btn btn-secondary btn-sm"
                    title="Skip token if customer left"
                  >
                    <SkipForward size={14} /> Skip
                  </button>

                  <button
                    onClick={() => handleOpenCancelModal(tok)}
                    className="btn btn-danger-outline btn-sm"
                    title="Cancel token"
                  >
                    <Ban size={14} /> Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Waiting Customers Table */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
              Waiting Customers Line ({waiting.length})
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Sequential order based on daily token generation time
            </p>
          </div>
        </div>

        {waiting.length === 0 ? (
          <div className="ql-card" style={{ padding: '2.5rem', textAlign: 'center', color: '#94a3b8' }}>
            No customers waiting in line.
          </div>
        ) : (
          <div className="table-responsive ql-card" style={{ padding: 0 }}>
            <table className="ql-table">
              <thead>
                <tr>
                  <th style={{ width: '60px' }}>Pos</th>
                  <th>Token #</th>
                  <th>Customer Name</th>
                  <th>Service Selected</th>
                  <th>Est. Duration</th>
                  <th>Calculated Wait</th>
                  <th>Joined At</th>
                  <th>Desk Actions</th>
                </tr>
              </thead>
              <tbody>
                {waiting.map((tok, idx) => (
                  <tr key={tok._id}>
                    <td>
                      <span
                        style={{
                          width: '26px',
                          height: '26px',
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
                    <td style={{ fontWeight: 800, fontSize: '1.1rem', fontFamily: 'var(--font-mono)', color: '#0f172a' }}>
                      {tok.tokenNumber}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{tok.customerName}</div>
                      {tok.notes && (
                        <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic' }}>
                          "{tok.notes}"
                        </div>
                      )}
                    </td>
                    <td style={{ fontWeight: 500 }}>{tok.serviceId?.name}</td>
                    <td style={{ color: '#64748b' }}>~{tok.serviceId?.estimatedDuration || 15} mins</td>
                    <td style={{ fontWeight: 700, color: '#0f766e' }}>
                      ~{tok.estimatedWaitMinutes} mins
                    </td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {new Date(tok.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <button
                          onClick={() => handleStartServing(tok._id)}
                          className="btn btn-primary btn-sm"
                          title="Call to counter & start serving"
                        >
                          <PhoneCall size={13} /> Serve
                        </button>
                        <button
                          onClick={() => handleSkip(tok._id)}
                          className="btn btn-secondary btn-sm"
                          title="Skip token"
                        >
                          <SkipForward size={13} />
                        </button>
                        <button
                          onClick={() => handleOpenCancelModal(tok)}
                          className="btn btn-danger-outline btn-sm"
                          title="Cancel token"
                        >
                          <Ban size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Token Confirmation"
      >
        {tokenToCancel && (
          <form onSubmit={handleConfirmCancel}>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '1rem' }}>
              Are you sure you want to cancel token <strong>{tokenToCancel.tokenNumber}</strong> for {tokenToCancel.customerName}?
            </p>

            <div className="form-group">
              <label className="form-label">Staff Cancellation Reason *</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="e.g. Customer did not arrive, duplicate request"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="btn btn-secondary"
              >
                Go Back
              </button>
              <button
                type="submit"
                disabled={cancelling}
                className="btn btn-danger"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
};
