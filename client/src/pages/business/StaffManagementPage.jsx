import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Users,
  Plus,
  Mail,
  Lock,
  Phone,
  UserCheck,
  UserX,
  Shield
} from 'lucide-react';

export const StaffManagementPage = () => {
  const { business } = useAuth();
  const { addToast } = useNotification();

  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Staff Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/staff?businessId=${business?._id}`);
      if (res.data.success) {
        setStaffList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load staff:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (business?._id) {
      fetchStaff();
    }
  }, [business?._id]);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/staff', {
        ...formData,
        businessId: business._id
      });
      if (res.data.success) {
        addToast('Staff Added', `Account created for ${formData.name}`, 'success');
        setModalOpen(false);
        fetchStaff();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add staff member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (staffId, name) => {
    if (!window.confirm(`Deactivate access for staff member ${name}?`)) return;

    try {
      const res = await api.delete(`/staff/${staffId}`);
      if (res.data.success) {
        addToast('Staff Deactivated', `${name}'s account has been deactivated`, 'info');
        fetchStaff();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to deactivate staff');
    }
  };

  return (
    <DashboardLayout
      title="Staff & Counter Team"
      subtitle="Manage employees authorized to call tokens and operate service desks for this business"
      actions={
        <button onClick={() => setModalOpen(true)} className="btn btn-primary">
          <Plus size={16} /> Add Staff Member
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner text="Loading staff records..." />
      ) : staffList.length === 0 ? (
        <div className="ql-card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
          <Users size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>No Staff Members Assigned</h3>
          <p style={{ fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: '1.25rem' }}>
            Add staff members so they can log in, view the queue, call next customers, and complete tokens.
          </p>
          <button onClick={() => setModalOpen(true)} className="btn btn-primary">
            Add Staff Member
          </button>
        </div>
      ) : (
        <div className="table-responsive ql-card" style={{ padding: 0 }}>
          <table className="ql-table">
            <thead>
              <tr>
                <th>Staff Name</th>
                <th>Work Email</th>
                <th>Phone Number</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staffList.map((st) => (
                <tr key={st._id}>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{st.name}</td>
                  <td style={{ color: '#475569' }}>{st.email}</td>
                  <td style={{ color: '#64748b' }}>{st.phone || '—'}</td>
                  <td>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: '#eff6ff',
                        color: '#1d4ed8',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px'
                      }}
                    >
                      Service Counter Staff
                    </span>
                  </td>
                  <td>
                    {st.isActive ? (
                      <span className="badge badge-active">Active</span>
                    ) : (
                      <span className="badge badge-closed">Inactive</span>
                    )}
                  </td>
                  <td>
                    {st.isActive && (
                      <button
                        onClick={() => handleDeactivate(st._id, st.name)}
                        className="btn btn-danger-outline btn-sm"
                        title="Deactivate staff account"
                      >
                        <UserX size={13} /> Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Counter Staff Member"
      >
        <form onSubmit={handleAddStaff}>
          <div className="form-group">
            <label className="form-label">Staff Full Name *</label>
            <input
              type="text"
              className="form-control"
              required
              placeholder="e.g. Elena Rossi"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              className="form-control"
              required
              placeholder="e.g. elena@business.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Login Password *</label>
            <input
              type="password"
              className="form-control"
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number (Optional)</label>
            <input
              type="tel"
              className="form-control"
              placeholder="+1 (555) 000-0000"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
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
              {submitting ? 'Creating...' : 'Create Staff Member'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
