import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { TokenStatusBadge } from '../../components/common/Badge';
import {
  Ticket,
  Clock,
  Compass,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  MapPin
} from 'lucide-react';

export const CustomerDashboard = () => {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchTokens();
  }, []);

  const activeTokens = tokens.filter((t) => ['WAITING', 'SERVING'].includes(t.status));
  const pastTokens = tokens.filter((t) => ['COMPLETED', 'CANCELLED', 'SKIPPED'].includes(t.status));

  return (
    <DashboardLayout
      title="Customer Dashboard"
      subtitle="Monitor your digital tokens and explore nearby service queues"
      actions={
        <Link to="/businesses" className="btn btn-primary">
          <Compass size={16} /> Explore Businesses
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner text="Loading your tokens..." />
      ) : (
        <>
          {/* Active Tokens Hero Banner */}
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem' }}>
              Active Queue Tokens ({activeTokens.length})
            </h2>

            {activeTokens.length === 0 ? (
              <div
                className="ql-card"
                style={{
                  textAlign: 'center',
                  padding: '2.5rem 1.5rem',
                  border: '1px dashed #cbd5e1',
                  backgroundColor: '#ffffff'
                }}
              >
                <Ticket size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  No Active Tokens Right Now
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem', marginBottom: '1.25rem' }}>
                  Need a haircut, health checkup, or device repair? Find a business and skip physical lines.
                </p>
                <Link to="/businesses" className="btn btn-primary">
                  Browse Active Businesses
                </Link>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
                  gap: '1.25rem'
                }}
              >
                {activeTokens.map((tok) => (
                  <div
                    key={tok._id}
                    className="ql-card"
                    style={{
                      borderLeft: '4px solid #0f766e',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f766e', backgroundColor: '#f0fdfa', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                          {tok.businessId?.category || 'Service'}
                        </span>
                        <TokenStatusBadge status={tok.status} />
                      </div>

                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '0.25rem' }}>
                        <span
                          style={{
                            fontSize: '2rem',
                            fontWeight: 800,
                            color: '#0f172a',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          {tok.tokenNumber}
                        </span>
                        <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>
                          {tok.serviceId?.name}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.9rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '1rem' }}>
                        <MapPin size={14} /> {tok.businessId?.name}
                      </div>

                      <div
                        style={{
                          backgroundColor: '#f8fafc',
                          borderRadius: '8px',
                          padding: '0.75rem 1rem',
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '0.75rem',
                          marginBottom: '1rem',
                          border: '1px solid #e2e8f0'
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>CURRENT POSITION</div>
                          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                            {tok.status === 'SERVING' ? 'Now Serving!' : `#${tok.queuePosition || 1} in line`}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>WAIT ESTIMATE</div>
                          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f766e' }}>
                            {tok.status === 'SERVING' ? 'Underway' : tok.displayWaitTime || '~15 mins'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/customer/tokens/${tok._id}`}
                      className="btn btn-primary"
                      style={{ width: '100%', justifyContent: 'space-between' }}
                    >
                      <span>Open Live Queue Tracker</span>
                      <ExternalLink size={16} />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past Tokens History Preview */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
                Recent Visits & Completed Tokens
              </h2>
              <Link to="/customer/tokens" style={{ fontSize: '0.85rem', color: '#0f766e', fontWeight: 600 }}>
                View All History
              </Link>
            </div>

            {pastTokens.length === 0 ? (
              <div className="ql-card" style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>
                No completed visit history yet.
              </div>
            ) : (
              <div className="table-responsive ql-card" style={{ padding: 0 }}>
                <table className="ql-table">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Business</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pastTokens.slice(0, 5).map((tok) => (
                      <tr key={tok._id}>
                        <td style={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{tok.tokenNumber}</td>
                        <td style={{ fontWeight: 600 }}>{tok.businessId?.name}</td>
                        <td>{tok.serviceId?.name}</td>
                        <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                          {new Date(tok.createdAt).toLocaleDateString()}
                        </td>
                        <td><TokenStatusBadge status={tok.status} /></td>
                        <td>
                          <Link
                            to={`/customer/tokens/${tok._id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
};
