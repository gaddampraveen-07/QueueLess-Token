import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useNotification } from '../../context/NotificationContext';
import { Users, Search, Shield, UserX, UserCheck } from 'lucide-react';

export const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const { addToast } = useNotification();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (roleFilter !== 'all') params.role = roleFilter;
      if (search) params.search = search;

      const res = await api.get('/admin/users', { params });
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [roleFilter, search]);

  const handleToggleStatus = async (u) => {
    if (u.role === 'admin') return alert('Cannot deactivate system administrator accounts');

    try {
      const res = await api.put(`/admin/users/${u._id}/status`, {
        isActive: !u.isActive
      });
      if (res.data.success) {
        addToast('User Updated', res.data.message, 'info');
        fetchUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status');
    }
  };

  return (
    <DashboardLayout
      title="User Management"
      subtitle="View all registered platform accounts across Customer, Owner, Staff, and Admin roles"
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search by user name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['all', 'customer', 'business_owner', 'staff', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: roleFilter === r ? 700 : 500,
                backgroundColor: roleFilter === r ? '#0f766e' : '#ffffff',
                color: roleFilter === r ? '#ffffff' : '#475569',
                border: roleFilter === r ? '1px solid #0f766e' : '1px solid #e2e8f0'
              }}
            >
              {r === 'all' ? 'All Roles' : r.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Searching user directory..." />
      ) : (
        <div className="table-responsive ql-card" style={{ padding: 0 }}>
          <table className="ql-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Assigned Business</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{u.name}</td>
                  <td style={{ color: '#475569' }}>{u.email}</td>
                  <td>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        backgroundColor:
                          u.role === 'admin'
                            ? '#fee2e2'
                            : u.role === 'business_owner'
                            ? '#f0fdfa'
                            : u.role === 'staff'
                            ? '#eff6ff'
                            : '#f8fafc',
                        color:
                          u.role === 'admin'
                            ? '#991b1b'
                            : u.role === 'business_owner'
                            ? '#0f766e'
                            : u.role === 'staff'
                            ? '#1d4ed8'
                            : '#475569'
                      }}
                    >
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{u.businessId ? u.businessId.name : '—'}</td>
                  <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    {u.isActive ? (
                      <span className="badge badge-active">Active</span>
                    ) : (
                      <span className="badge badge-closed">Inactive</span>
                    )}
                  </td>
                  <td>
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={u.isActive ? 'btn btn-danger-outline btn-sm' : 'btn btn-success btn-sm'}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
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
