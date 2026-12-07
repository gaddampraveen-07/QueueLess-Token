import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { TokenStatusBadge } from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { History, Search, Filter } from 'lucide-react';

export const QueueHistoryPage = () => {
  const { business } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const res = await api.get('/tokens/business/queue');
        if (res.data.success) {
          setHistory(res.data.data.recentHistory || []);
        }
      } catch (err) {
        console.error('Failed to load queue history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filteredHistory = history.filter((tok) => {
    if (statusFilter !== 'ALL' && tok.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchNum = tok.tokenNumber?.toLowerCase().includes(q);
      const matchCust = tok.customerName?.toLowerCase().includes(q);
      return matchNum || matchCust;
    }
    return true;
  });

  return (
    <DashboardLayout
      title="Queue Activity History"
      subtitle="Complete audit log of completed, cancelled, and skipped customer tokens"
    >
      {/* Search and Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search by token number or customer name..."
            style={{ paddingLeft: '2.5rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['ALL', 'COMPLETED', 'SKIPPED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: statusFilter === st ? 700 : 500,
                backgroundColor: statusFilter === st ? '#0f766e' : '#ffffff',
                color: statusFilter === st ? '#ffffff' : '#475569',
                border: statusFilter === st ? '1px solid #0f766e' : '1px solid #e2e8f0'
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading historical token logs..." />
      ) : filteredHistory.length === 0 ? (
        <div className="ql-card" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
          <History size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>No History Records Found</h3>
          <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
            As customers are served, skipped, or cancelled today, records will be archived here.
          </p>
        </div>
      ) : (
        <div className="table-responsive ql-card" style={{ padding: 0 }}>
          <table className="ql-table">
            <thead>
              <tr>
                <th>Token #</th>
                <th>Customer Name</th>
                <th>Service Name</th>
                <th>Status</th>
                <th>Time / Reason</th>
                <th>Assigned Staff</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((tok) => (
                <tr key={tok._id}>
                  <td style={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{tok.tokenNumber}</td>
                  <td style={{ fontWeight: 600 }}>{tok.customerName}</td>
                  <td>{tok.serviceId?.name || 'General'}</td>
                  <td><TokenStatusBadge status={tok.status} /></td>
                  <td style={{ fontSize: '0.825rem', color: '#64748b' }}>
                    {tok.status === 'CANCELLED' ? (
                      <span style={{ color: '#991b1b' }}>{tok.cancellationReason || 'Cancelled'}</span>
                    ) : tok.status === 'SKIPPED' ? (
                      <span style={{ color: '#6b21a8' }}>Customer Absent</span>
                    ) : (
                      <span>Completed at {tok.completedAt ? new Date(tok.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.825rem' }}>{tok.assignedStaffId?.name || 'Counter Desk'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};
