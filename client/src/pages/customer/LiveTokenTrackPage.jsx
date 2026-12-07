import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import socket from '../../services/socket';
import { TokenStatusBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Modal } from '../../components/common/Modal';
import { useNotification } from '../../context/NotificationContext';
import {
  Clock,
  MapPin,
  Phone,
  Users,
  CheckCircle,
  AlertTriangle,
  Star,
  Ban,
  ArrowLeft,
  Sparkles,
  Radio
} from 'lucide-react';

export const LiveTokenTrackPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cancel Modal
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Feedback Modal
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const fetchToken = async () => {
    try {
      const res = await api.get(`/tokens/${id}`);
      if (res.data.success) {
        setTokenData(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load token details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchToken();

    // Join specific token socket room and business queue room
    socket.emit('join_token_track', id);

    const handleTokenStatusChanged = (payload) => {
      // console.log('Live Token Status Changed:', payload);
      fetchToken();
      if (payload.status === 'SERVING') {
        addToast(
          '🔔 Your Turn Has Arrived!',
          'Your token is now being called! Please proceed to the service counter immediately.',
          'alert'
        );
      } else if (payload.status === 'COMPLETED') {
        addToast('Service Completed', 'Your service is complete. Please rate your experience!', 'success');
      }
    };

    const handleQueueUpdated = (payload) => {
      // Re-fetch wait position
      fetchToken();
    };

    socket.on('token_status_changed', handleTokenStatusChanged);
    socket.on('queue_updated', handleQueueUpdated);

    return () => {
      socket.emit('leave_token_track', id);
      socket.off('token_status_changed', handleTokenStatusChanged);
      socket.off('queue_updated', handleQueueUpdated);
    };
  }, [id]);

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    try {
      setCancelling(true);
      const res = await api.put(`/tokens/${id}/cancel`, {
        reason: cancelReason || 'Cancelled by customer'
      });
      if (res.data.success) {
        addToast('Token Cancelled', 'Your token was successfully cancelled', 'info');
        setCancelModalOpen(false);
        fetchToken();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel token');
    } finally {
      setCancelling(false);
    }
  };

  const handleConfirmFeedback = async (e) => {
    e.preventDefault();
    try {
      setSubmittingFeedback(true);
      const res = await api.post('/feedback', {
        tokenId: id,
        rating,
        comment
      });
      if (res.data.success) {
        addToast('Thank you!', 'Your rating has been recorded.', 'success');
        setFeedbackModalOpen(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) return <LoadingSpinner text="Connecting to live queue stream..." />;
  if (error || !tokenData) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <AlertTriangle size={40} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Token Not Found</h2>
        <p style={{ color: '#64748b', marginTop: '0.5rem' }}>{error}</p>
        <Link to="/customer/tokens" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
          Back to My Tokens
        </Link>
      </div>
    );
  }

  const { businessId: business, serviceId: service } = tokenData;

  // Step Calculation for Progress Tracker
  const getStepStatus = () => {
    if (tokenData.status === 'COMPLETED') return 4;
    if (tokenData.status === 'SERVING') return 3;
    if (tokenData.waitingAhead === 0) return 2; // Next up
    return 1; // Waiting
  };
  const step = getStepStatus();

  return (
    <div className="page-wrapper" style={{ maxWidth: '800px' }}>
      {/* Back button */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link
          to="/customer/tokens"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.85rem',
            color: '#64748b',
            fontWeight: 600
          }}
        >
          <ArrowLeft size={16} /> Back to My Tokens
        </Link>
      </div>

      {/* Main Live Card */}
      <div
        className="ql-card"
        style={{
          padding: '2rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08)'
        }}
      >
        {/* Top Header: Business name & Socket indicator */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid #f1f5f9'
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              {business?.category || 'Service'}
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>
              {business?.name}
            </h2>
            <div style={{ fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.2rem' }}>
              <MapPin size={13} /> {business?.address}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <TokenStatusBadge status={tokenData.status} />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.7rem',
                color: '#059669',
                fontWeight: 600,
                marginTop: '0.35rem',
                justifyContent: 'flex-end'
              }}
            >
              <Radio size={12} className="live-pulse" /> Live Real-Time
            </div>
          </div>
        </div>

        {/* Hero Token Number Box */}
        <div
          style={{
            textAlign: 'center',
            padding: '2.5rem 1rem',
            backgroundColor: tokenData.status === 'SERVING' ? '#eff6ff' : '#f8fafc',
            border: tokenData.status === 'SERVING' ? '2px solid #bfdbfe' : '1px solid #e2e8f0',
            borderRadius: '12px',
            margin: '1.75rem 0'
          }}
        >
          <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            YOUR DIGITAL TOKEN
          </div>

          <div
            style={{
              fontSize: '4.5rem',
              fontWeight: 800,
              color: tokenData.status === 'SERVING' ? '#1e40af' : '#0f766e',
              lineHeight: 1.1,
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.05em',
              margin: '0.35rem 0'
            }}
          >
            {tokenData.tokenNumber}
          </div>

          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
            {service?.name || 'General Service'}
          </div>

          <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
            Est. Service Duration: ~{service?.estimatedDuration || 15} minutes
          </div>
        </div>

        {/* Dynamic Queue Position Indicator (when WAITING or SERVING) */}
        {['WAITING', 'SERVING'].includes(tokenData.status) && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              marginBottom: '2rem'
            }}
          >
            <div
              style={{
                padding: '1.25rem',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>PEOPLE AHEAD OF YOU</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>
                {tokenData.status === 'SERVING' ? '0' : tokenData.waitingAhead}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                {tokenData.status === 'SERVING'
                  ? 'You are at the counter'
                  : tokenData.waitingAhead === 0
                  ? 'You are next in line!'
                  : `${tokenData.waitingAhead} customers waiting before you`}
              </div>
            </div>

            <div
              style={{
                padding: '1.25rem',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>ESTIMATED WAIT TIME</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f766e', marginTop: '0.2rem' }}>
                {tokenData.status === 'SERVING' ? 'Underway' : `~${tokenData.estimatedWaitMinutes}m`}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                {tokenData.status === 'SERVING'
                  ? 'Service in progress'
                  : tokenData.displayWaitTime}
              </div>
            </div>
          </div>
        )}

        {/* Progress Tracker Steps */}
        {['WAITING', 'SERVING', 'COMPLETED'].includes(tokenData.status) && (
          <div style={{ marginBottom: '2rem', padding: '0 0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', marginBottom: '0.5rem' }}>
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '5%',
                  right: '5%',
                  height: '4px',
                  backgroundColor: '#e2e8f0',
                  zIndex: 1
                }}
              >
                <div
                  style={{
                    height: '100%',
                    backgroundColor: '#0f766e',
                    width: step === 4 ? '100%' : step === 3 ? '75%' : step === 2 ? '45%' : '15%',
                    transition: 'width 0.4s ease'
                  }}
                />
              </div>

              {[
                { label: 'Token Issued', activeStep: 1 },
                { label: 'In Queue', activeStep: 2 },
                { label: 'Now Serving', activeStep: 3 },
                { label: 'Completed', activeStep: 4 }
              ].map((s, idx) => {
                const isPassed = step >= s.activeStep;
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      position: 'relative',
                      zIndex: 2
                    }}
                  >
                    <div
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        backgroundColor: isPassed ? '#0f766e' : '#ffffff',
                        border: isPassed ? '2px solid #0f766e' : '2px solid #cbd5e1',
                        color: isPassed ? '#ffffff' : '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}
                    >
                      {isPassed ? '✓' : idx + 1}
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isPassed ? '#0f172a' : '#94a3b8', marginTop: '0.4rem' }}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Counter Info Banner */}
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.75rem'
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>CURRENTLY AT SERVICE COUNTER</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginTop: '0.1rem' }}>
              {tokenData.currentlyServing && tokenData.currentlyServing.length > 0
                ? tokenData.currentlyServing.map((s) => `${s.tokenNumber} (${s.customerName})`).join(', ')
                : 'Counter Available / Next Being Called'}
            </div>
          </div>
          {business?.phone && (
            <a
              href={`tel:${business.phone}`}
              className="btn btn-secondary btn-sm"
              style={{ flexShrink: 0 }}
            >
              <Phone size={14} /> Call Business
            </a>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: '1.25rem' }}>
          {tokenData.status === 'WAITING' && (
            <button
              onClick={() => {
                setCancelReason('');
                setCancelModalOpen(true);
              }}
              className="btn btn-danger-outline"
            >
              <Ban size={16} /> Cancel Token
            </button>
          )}

          {tokenData.status === 'COMPLETED' && (
            <button
              onClick={() => {
                setRating(5);
                setComment('');
                setFeedbackModalOpen(true);
              }}
              className="btn btn-primary"
            >
              <Star size={16} /> Leave Review & Feedback
            </button>
          )}

          <Link to="/businesses" className="btn btn-secondary">
            Browse Other Businesses
          </Link>
        </div>
      </div>

      {/* Cancel Token Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Confirm Cancellation"
      >
        <form onSubmit={handleConfirmCancel}>
          <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '1rem' }}>
            Are you sure you want to cancel token <strong>{tokenData.tokenNumber}</strong>?
          </p>

          <div className="form-group">
            <label className="form-label">Cancellation Reason</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Can't make it today"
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
              Keep My Spot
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
      </Modal>

      {/* Leave Feedback Modal */}
      <Modal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        title="Rate Your Experience"
      >
        <form onSubmit={handleConfirmFeedback}>
          <div className="form-group">
            <label className="form-label">Star Rating (1-5)</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.4rem' }}
                >
                  <Star
                    size={28}
                    fill={star <= rating ? '#f59e0b' : 'none'}
                    color={star <= rating ? '#f59e0b' : '#cbd5e1'}
                  />
                </button>
              ))}
              <span style={{ fontWeight: 700, fontSize: '1rem', marginLeft: '0.5rem' }}>
                {rating} Stars
              </span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Comments (Optional)</label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="Share how your visit went..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setFeedbackModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingFeedback}
              className="btn btn-primary"
            >
              {submittingFeedback ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
