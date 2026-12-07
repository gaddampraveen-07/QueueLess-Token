import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { QueueStatusBadge } from '../../components/common/Badge';
import { useNotification } from '../../context/NotificationContext';
import { Store, Shield, AlertTriangle, CheckCircle, Search } from 'lucide-react';

export const AdminBusinessesPage = () => {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { addToast } = useNotification();

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/businesses');
      if (res.data.success) {
        setBusinesses(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin businesses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const handleToggleSuspend = async (biz) => {
    const action = biz.isSuspended ? 'activate' : 'suspend';
    if (!window.confirm(`Are you sure you want to ${action} ${biz.name}?`)) return;

    try {
      const res = await api.put(`/admin/businesses/${biz._id}/status`, {
        isSuspended: !biz.isSuspended
      });
      if (res.data.success) {
        addToast('Status Updated', res.data.message, 'info');
        fetchBusinesses();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update business status');
    }
  };

  const filtered = businesses.filter((b) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.ownerId?.email?.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout
      title="Platform Business Directory"
      subtitle="Oversee all business tenants, monitor token volume, and manage administrative suspension"
    >
      <div style={{ marginBottom: '1.5rem', maxWidth: '360px' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Filter businesses by name, category, or owner..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading business tenants..." />
      ) : (
        <div className="table-responsive ql-card" style={{ padding: 0 }}>
          <table className="ql-table">
            <thead>
              <tr>
                <th>Business Name</th>
                <th>Category</th>
                <th>Owner Name & Email</th>
                <th>Tokens (Total / Active)</th>
                <th>Queue Status</th>
                <th>Tenant Status</th>
                <th>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b._id}>
                  <td>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{b.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{b.city} • Prefix: {b.tokenPrefix}</div>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.75rem', backgroundColor: '#f1f5f9', padding: '0.15rem 0.45rem', borderRadius: '4px' }}>
                      {b.category}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{b.ownerId?.name || 'Owner'}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{b.ownerId?.email}</div>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700 }}>{b.totalTokens || 0}</span> total •{' '}
                    <span style={{ color: '#0f766e', fontWeight: 700 }}>{b.activeTokens || 0} active</span>
                  </td>
                  <td>
                    <QueueStatusBadge status={b.queueStatus} />
                  </td>
                  <td>
                    {b.isSuspended ? (
                      <span className="badge badge-cancelled">Suspended</span>
                    ) : (
                      <span className="badge badge-active">Active</span>
                    )}
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleSuspend(b)}
                      className={b.isSuspended ? 'btn btn-success btn-sm' : 'btn btn-danger-outline btn-sm'}
                    >
                      {b.isSuspended ? 'Activate Business' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};
