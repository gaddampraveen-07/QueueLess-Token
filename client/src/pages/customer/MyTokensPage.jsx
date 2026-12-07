import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { TokenStatusBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useNotification } from '../../context/NotificationContext';
import {
  Ticket,
  ExternalLink,
  Ban,
  Star,
  CheckCircle,
  Clock,
  Compass
} from 'lucide-react';

export const MyTokensPage = () => {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const { addToast } = useNotification();

  // Cancel Modal
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [tokenToCancel, setTokenToCancel] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Feedback Modal
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [tokenForFeedback, setTokenForFeedback] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const fetchTokens = async () => {
    try {
      setLoading(true);
      const res = await api.get('/tokens/my-tokens');
      if (res.data.success) {
        setTokens(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load tokens:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTokens();
  }, []);

  const handleCancelClick = (tok) => {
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
        reason: cancelReason || 'Cancelled by customer'
      });

      if (res.data.success) {
        addToast('Token Cancelled', `Token ${tokenToCancel.tokenNumber} has been cancelled.`, 'info');
        setCancelModalOpen(false);
        fetchTokens();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel token');
    } finally {
      setCancelling(false);
    }
  };

  const handleFeedbackClick = (tok) => {
    setTokenForFeedback(tok);
    setRating(5);
    setComment('');
    setFeedbackModalOpen(true);
  };

  const handleConfirmFeedback = async (e) => {
    e.preventDefault();
    if (!tokenForFeedback) return;

    try {
      setSubmittingFeedback(true);
      const res = await api.post('/feedback', {
        tokenId: tokenForFeedback._id,
        rating,
        comment
      });

      if (res.data.success) {
        addToast('Feedback Submitted', 'Thank you for rating your service experience!', 'success');
        setFeedbackModalOpen(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const filteredTokens = tokens.filter((t) => {
    if (filter === 'ALL') return true;
    if (filter === 'ACTIVE') return ['WAITING', 'SERVING'].includes(t.status);
    return t.status === filter;
  });

  return (
    <DashboardLayout
      title="My Tokens & History"
      subtitle="View your active positions and review past service visits"
      actions={
        <Link to="/businesses" className="btn btn-primary">
          <Compass size={16} /> Join New Queue
        </Link>
      }
    >
      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {['ALL', 'ACTIVE', 'WAITING', 'SERVING', 'COMPLETED', 'SKIPPED', 'CANCELLED'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: filter === f ? 700 : 500,
              backgroundColor: filter === f ? '#0f766e' : '#ffffff',
              color: filter === f ? '#ffffff' : '#475569',
              border: filter === f ? '1px solid #0f766e' : '1px solid #e2e8f0'
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner text="Loading token records..." />
      ) : filteredTokens.length === 0 ? (
        <div className="ql-card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
          <Ticket size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>No tokens matching filter</h3>
        </div>
      ) : (
        <div className="table-responsive ql-card" style={{ padding: 0 }}>
          <table className="ql-table">
            <thead>
              <tr>
                <th>Token #</th>
                <th>Business Name</th>
                <th>Service Selected</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Live Wait / Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTokens.map((tok) => (
                <tr key={tok._id}>
                  <td style={{ fontWeight: 800, fontSize: '1.05rem', fontFamily: 'var(--font-mono)', color: '#0f172a' }}>
                    {tok.tokenNumber}
                  </td>
                  <td style={{ fontWeight: 600 }}>
                    {tok.businessId?.name || 'Business'}
                  </td>
                  <td>{tok.serviceId?.name || 'General'}</td>
                  <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    {new Date(tok.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td>
                    <TokenStatusBadge status={tok.status} />
                  </td>
                  <td style={{ fontSize: '0.825rem' }}>
                    {tok.status === 'WAITING' ? (
                      <span style={{ color: '#0f766e', fontWeight: 700 }}>
                        {tok.displayWaitTime || `${tok.waitingAhead || 0} ahead`}
                      </span>
                    ) : tok.status === 'SERVING' ? (
                      <span style={{ color: '#1e40af', fontWeight: 700 }}>Currently Serving!</span>
                    ) : tok.cancellationReason ? (
                      <span style={{ color: '#991b1b' }}>{tok.cancellationReason}</span>
                    ) : (
                      <span style={{ color: '#64748b' }}>Completed</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <Link
                        to={`/customer/tokens/${tok._id}`}
                        className="btn btn-secondary btn-sm"
                        title="Live tracking"
                      >
                        <ExternalLink size={14} /> Track
                      </Link>

                      {tok.status === 'WAITING' && (
                        <button
                          onClick={() => handleCancelClick(tok)}
                          className="btn btn-danger-outline btn-sm"
                          title="Cancel token"
                        >
                          <Ban size={14} /> Cancel
                        </button>
                      )}

                      {tok.status === 'COMPLETED' && (
                        <button
                          onClick={() => handleFeedbackClick(tok)}
                          className="btn btn-sm"
                          style={{ backgroundColor: '#fef3c7', color: '#b45309', border: '1px solid #fde68a' }}
                          title="Rate service"
                        >
                          <Star size={14} /> Review
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Confirm Token Cancellation"
      >
        {tokenToCancel && (
          <form onSubmit={handleConfirmCancel}>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '1rem' }}>
              Are you sure you want to cancel token <strong>{tokenToCancel.tokenNumber}</strong> at {tokenToCancel.businessId?.name}? You will forfeit your position in the waiting line.
            </p>

            <div className="form-group">
              <label className="form-label">Reason for Cancellation (Optional)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Running late, scheduled conflict"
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
                Keep Token
              </button>
              <button
                type="submit"
                disabled={cancelling}
                className="btn btn-danger"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel My Token'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Submit Feedback Modal */}
      <Modal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        title="Rate Your Service Experience"
      >
        {tokenForFeedback && (
          <form onSubmit={handleConfirmFeedback}>
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>BUSINESS:</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>
                {tokenForFeedback.businessId?.name}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#0f766e', fontWeight: 600 }}>
                {tokenForFeedback.serviceId?.name} (Token {tokenForFeedback.tokenNumber})
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Star Rating (1 to 5 Stars) *</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    style={{
                      padding: '0.5rem',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Star
                      size={28}
                      fill={star <= rating ? '#f59e0b' : 'none'}
                      color={star <= rating ? '#f59e0b' : '#cbd5e1'}
                    />
                  </button>
                ))}
                <span style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a', marginLeft: '0.5rem' }}>
                  {rating} of 5
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Feedback Comments</label>
              <textarea
                className="form-control"
                rows="3"
                placeholder="How was the service speed, staff friendliness, and overall experience?"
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
        )}
      </Modal>
    </DashboardLayout>
  );
};
