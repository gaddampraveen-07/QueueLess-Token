import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import socket from '../../services/socket';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { QueueStatusBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Star,
  Users,
  CheckCircle2,
  AlertCircle,
  Ticket,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const BusinessDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Join Queue Modal State
  const [selectedService, setSelectedService] = useState(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Reviews
  const [feedbackList, setFeedbackList] = useState([]);

  const fetchBusiness = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/businesses/${id}`);
      if (res.data.success) {
        setBusiness(res.data.data);
      }

      // Fetch reviews
      const fbRes = await api.get(`/feedback?businessId=${id}`);
      if (fbRes.data.success) {
        setFeedbackList(fbRes.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load business details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusiness();

    // Join Socket.IO business queue room for real-time live queue changes
    socket.emit('join_business_queue', id);

    const handleQueueUpdated = (payload) => {
      // Re-fetch business queue data on any change
      fetchBusiness();
    };

    socket.on('queue_updated', handleQueueUpdated);

    return () => {
      socket.emit('leave_business_queue', id);
      socket.off('queue_updated', handleQueueUpdated);
    };
  }, [id]);

  const handleOpenJoinModal = (service) => {
    if (!user) {
      // Direct user to login with return path
      navigate('/login?redirect=' + encodeURIComponent(`/businesses/${id}`));
      return;
    }

    if (user.role !== 'customer') {
      addToast(
        'Customer Action Only',
        'Staff and Business Owners cannot take tokens as customers. Please switch to customer role.',
        'warning'
      );
      return;
    }

    setSelectedService(service);
    setNotes('');
    setModalOpen(true);
  };

  const handleJoinQueue = async (e) => {
    e.preventDefault();
    if (!selectedService) return;

    try {
      setSubmitting(true);
      const res = await api.post('/tokens/join', {
        businessId: business._id,
        serviceId: selectedService._id,
        notes
      });

      if (res.data.success) {
        setModalOpen(false);
        addToast(
          'Token Issued!',
          `You have joined the queue with Token ${res.data.data.tokenNumber}`,
          'success'
        );
        // Redirect to live token tracking page!
        navigate(`/customer/tokens/${res.data.data._id}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join queue');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading business details and live queue..." />;
  if (error || !business) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <AlertCircle size={40} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Unable to load business</h2>
        <p style={{ color: '#64748b', marginTop: '0.5rem' }}>{error}</p>
      </div>
    );
  }

  const { queue, services } = business;

  return (
    <div className="page-wrapper">
      {/* Top Profile Card */}
      <div className="ql-card" style={{ marginBottom: '2rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1.5rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid #f1f5f9'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#0f766e',
                  backgroundColor: '#f0fdfa',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '4px'
                }}
              >
                {business.category}
              </span>
              <QueueStatusBadge status={business.queueStatus} />
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              {business.name}
            </h1>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '1.25rem',
                marginTop: '0.75rem',
                fontSize: '0.875rem',
                color: '#475569'
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <MapPin size={16} color="#0f766e" /> {business.address}, {business.city}
              </span>
              {business.phone && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Phone size={16} color="#0f766e" /> {business.phone}
                </span>
              )}
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#f59e0b', fontWeight: 700 }}>
                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                <span>{business.rating ? business.rating.toFixed(1) : '5.0'}</span>
                <span style={{ color: '#94a3b8', fontWeight: 400 }}>({business.ratingCount || 0} reviews)</span>
              </span>
            </div>
          </div>

          {/* Operating Hours Box */}
          <div
            style={{
              padding: '0.85rem 1.25rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '0.85rem'
            }}
          >
            <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={15} color="#0f766e" /> Operating Hours
            </div>
            <div style={{ color: '#475569' }}>
              {business.operatingHours?.open || '09:00'} - {business.operatingHours?.close || '18:00'}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' }}>
              {business.operatingHours?.days?.join(', ') || 'Mon-Sat'}
            </div>
          </div>
        </div>

        {business.description && (
          <p style={{ marginTop: '1.25rem', fontSize: '0.95rem', color: '#475569', lineHeight: 1.6 }}>
            {business.description}
          </p>
        )}
      </div>

      {/* Live Queue Status Banner */}
      <div
        className="ql-card"
        style={{
          backgroundColor: '#f0fdfa',
          borderColor: '#ccfbf1',
          marginBottom: '2.5rem',
          padding: '1.5rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#0d9488', display: 'inline-block' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#115e59' }}>
              Real-Time Queue Status
            </h3>
          </div>
          <span style={{ fontSize: '0.775rem', color: '#0f766e', fontWeight: 600 }}>
            Live Socket.IO Stream Active
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem'
          }}
        >
          <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '8px', border: '1px solid #ccfbf1' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>CUSTOMERS WAITING</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
              {queue?.waitingCount || 0}
            </div>
          </div>

          <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '8px', border: '1px solid #ccfbf1' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>ESTIMATED WAIT TIME</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f766e' }}>
              {queue?.waitingCount === 0 ? 'No Wait' : `~${queue?.estimatedWaitMinutes} mins`}
            </div>
          </div>

          <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '8px', border: '1px solid #ccfbf1' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>NOW SERVING</div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                color: '#1e40af',
                fontFamily: 'var(--font-mono)'
              }}
            >
              {queue?.serving && queue.serving.length > 0
                ? queue.serving[0].tokenNumber
                : 'Available'}
            </div>
          </div>

          <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '8px', border: '1px solid #ccfbf1' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>NEXT IN LINE</div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                color: '#475569',
                fontFamily: 'var(--font-mono)'
              }}
            >
              {queue?.nextWaiting || '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Available Services Section */}
      <div style={{ marginBottom: '3rem' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a' }}>
            Available Services
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Choose a service below to take your digital token and step into the waiting queue.
          </p>
        </div>

        {services.length === 0 ? (
          <div className="ql-card" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            No active services currently listed for this business.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.25rem'
            }}
          >
            {services.map((svc) => (
              <div
                key={svc._id}
                className="ql-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '1.25rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span
                      style={{
                        fontSize: '0.725rem',
                        fontWeight: 600,
                        color: '#64748b',
                        backgroundColor: '#f1f5f9',
                        padding: '0.15rem 0.45rem',
                        borderRadius: '4px'
                      }}
                    >
                      {svc.category}
                    </span>
                    {svc.price > 0 && (
                      <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                        ${svc.price}
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0.5rem 0 0.25rem' }}>
                    {svc.name}
                  </h3>

                  {svc.description && (
                    <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                      {svc.description}
                    </p>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#0f766e', fontWeight: 600 }}>
                    <Clock size={14} /> Duration: ~{svc.estimatedDuration} mins
                  </div>
                </div>

                <div style={{ marginTop: '1.25rem' }}>
                  <button
                    onClick={() => handleOpenJoinModal(svc)}
                    disabled={business.queueStatus !== 'ACTIVE'}
                    className="btn btn-primary"
                    style={{ width: '100%', opacity: business.queueStatus !== 'ACTIVE' ? 0.6 : 1 }}
                  >
                    <Ticket size={16} />
                    <span>
                      {business.queueStatus === 'ACTIVE'
                        ? 'Join Queue for this Service'
                        : `Queue is ${business.queueStatus.toLowerCase()}`}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customer Feedback & Reviews */}
      <div>
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a' }}>
            Customer Feedback & Verified Ratings
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Reviews submitted by customers who held tokens and completed service.
          </p>
        </div>

        {feedbackList.length === 0 ? (
          <div className="ql-card" style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
            No reviews yet for this business. Be among the first to leave feedback!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {feedbackList.map((fb) => (
              <div key={fb._id} className="ql-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                      {fb.customerName}
                    </span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        color: '#047857',
                        backgroundColor: '#dcfce7',
                        padding: '0.1rem 0.4rem',
                        borderRadius: '4px',
                        fontWeight: 600
                      }}
                    >
                      Verified Token Visit
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: '#f59e0b' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < fb.rating ? '#f59e0b' : 'none'}
                        color={i < fb.rating ? '#f59e0b' : '#cbd5e1'}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.5rem' }}>
                  Service: <strong>{fb.serviceName || 'General'}</strong> • {new Date(fb.createdAt).toLocaleDateString()}
                </div>

                {fb.comment && (
                  <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.5 }}>
                    "{fb.comment}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Join Queue Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm & Generate Digital Token"
      >
        {selectedService && (
          <form onSubmit={handleJoinQueue}>
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1.25rem'
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>BUSINESS</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>{business.name}</div>

              <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#64748b' }}>SELECTED SERVICE</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f766e' }}>
                {selectedService.name} {selectedService.price > 0 && `($${selectedService.price})`}
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', fontSize: '0.85rem' }}>
                <span>Duration: ~{selectedService.estimatedDuration} mins</span>
                <span>•</span>
                <span>People in line: {queue?.waitingCount || 0}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Special Requests or Notes (Optional)</label>
              <textarea
                className="form-control"
                rows="2"
                placeholder="e.g. skin fade preferred, consultation about back pain, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
              >
                {submitting ? 'Generating Token...' : 'Get My Digital Token'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
