import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { Star, MessageSquare } from 'lucide-react';

export const BusinessFeedbackPage = () => {
  const { business } = useAuth();
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [avgRating, setAvgRating] = useState(5.0);
  const [ratingCount, setRatingCount] = useState(0);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/feedback?businessId=${business?._id}`);
        if (res.data.success) {
          setFeedbackList(res.data.data);
          setAvgRating(res.data.averageRating);
          setRatingCount(res.data.ratingCount);
        }
      } catch (err) {
        console.error('Failed to load feedback:', err);
      } finally {
        setLoading(false);
      }
    };

    if (business?._id) {
      fetchFeedback();
    }
  }, [business?._id]);

  return (
    <DashboardLayout
      title="Customer Reviews & Experience Feedback"
      subtitle="Verified post-service reviews submitted by customers upon token completion"
    >
      {/* Top Rating Summary Card */}
      <div
        className="ql-card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.5rem',
          marginBottom: '2rem',
          backgroundColor: '#fafbfc'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
              {avgRating.toFixed(1)}
            </div>
            <div style={{ display: 'flex', gap: '0.15rem', color: '#f59e0b', justifyContent: 'center', marginTop: '0.35rem' }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={16}
                  fill={s <= Math.round(avgRating) ? '#f59e0b' : 'none'}
                  color={s <= Math.round(avgRating) ? '#f59e0b' : '#cbd5e1'}
                />
              ))}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
              Based on {ratingCount} verified visits
            </div>
          </div>

          <div style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: '1.5rem' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
              Verified Token Feedback Policy
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '480px', lineHeight: 1.5, marginTop: '0.2rem' }}>
              QueueLess prevents duplicate reviews by binding each rating directly to a single completed token ID. Customers cannot review without verified service delivery.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading customer feedback..." />
      ) : feedbackList.length === 0 ? (
        <div className="ql-card" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
          <MessageSquare size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>No reviews yet</h3>
          <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Once customers complete service tokens, their ratings will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {feedbackList.map((fb) => (
            <div key={fb._id} className="ql-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                    {fb.customerName}
                  </span>
                  <span
                    style={{
                      fontSize: '0.725rem',
                      fontWeight: 600,
                      backgroundColor: '#f1f5f9',
                      padding: '0.15rem 0.45rem',
                      borderRadius: '4px',
                      color: '#475569'
                    }}
                  >
                    {fb.serviceName || 'Service'}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.15rem', color: '#f59e0b' }}>
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      fill={i < fb.rating ? '#f59e0b' : 'none'}
                      color={i < fb.rating ? '#f59e0b' : '#cbd5e1'}
                    />
                  ))}
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a', marginLeft: '0.35rem' }}>
                    {fb.rating}.0
                  </span>
                </div>
              </div>

              <div style={{ fontSize: '0.775rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                {new Date(fb.createdAt).toLocaleDateString([], { dateStyle: 'long' })}
              </div>

              {fb.comment ? (
                <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.5 }}>
                  "{fb.comment}"
                </p>
              ) : (
                <div style={{ fontSize: '0.825rem', color: '#94a3b8', fontStyle: 'italic' }}>
                  No written comment provided with this rating.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
