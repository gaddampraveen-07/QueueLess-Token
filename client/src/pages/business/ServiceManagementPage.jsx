import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Layers,
  Plus,
  Clock,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export const ServiceManagementPage = () => {
  const { business } = useAuth();
  const { addToast } = useNotification();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'General',
    description: '',
    estimatedDuration: 20,
    price: 0
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/services?businessId=${business?._id}`);
      if (res.data.success) {
        setServices(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (business?._id) {
      fetchServices();
    }
  }, [business?._id]);

  const handleOpenAdd = () => {
    setEditingService(null);
    setFormData({
      name: '',
      category: 'General',
      description: '',
      estimatedDuration: 20,
      price: 0
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (svc) => {
    setEditingService(svc);
    setFormData({
      name: svc.name,
      category: svc.category || 'General',
      description: svc.description || '',
      estimatedDuration: svc.estimatedDuration || 20,
      price: svc.price || 0
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingService) {
        const res = await api.put(`/services/${editingService._id}`, formData);
        if (res.data.success) {
          addToast('Service Updated', `Service ${formData.name} updated successfully`, 'success');
        }
      } else {
        const res = await api.post('/services', {
          ...formData,
          businessId: business._id
        });
        if (res.data.success) {
          addToast('Service Created', `Service ${formData.name} created successfully`, 'success');
        }
      }
      setModalOpen(false);
      fetchServices();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save service');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove the service "${name}"?`)) return;

    try {
      const res = await api.delete(`/services/${id}`);
      if (res.data.success) {
        addToast('Service Removed', `Service removed`, 'info');
        fetchServices();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete service');
    }
  };

  return (
    <DashboardLayout
      title="Service Catalog & Durations"
      subtitle="Define services, prices, and time estimates used for dynamic wait time calculations"
      actions={
        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={16} /> Add New Service
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner text="Loading service catalog..." />
      ) : services.length === 0 ? (
        <div className="ql-card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
          <Layers size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>No Services Configured</h3>
          <p style={{ fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: '1.25rem' }}>
            Add your business services so customers can select what they need and join the queue.
          </p>
          <button onClick={handleOpenAdd} className="btn btn-primary">
            Add Your First Service
          </button>
        </div>
      ) : (
        <div className="table-responsive ql-card" style={{ padding: 0 }}>
          <table className="ql-table">
            <thead>
              <tr>
                <th>Service Name</th>
                <th>Category</th>
                <th>Estimated Duration</th>
                <th>Price</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => (
                <tr key={svc._id}>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{svc.name}</td>
                  <td>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: '#f1f5f9',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        color: '#475569'
                      }}
                    >
                      {svc.category}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: '#0f766e' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={14} /> ~{svc.estimatedDuration} mins
                    </div>
                  </td>
                  <td style={{ fontWeight: 700 }}>
                    {svc.price > 0 ? `$${svc.price}` : 'Free / Included'}
                  </td>
                  <td style={{ fontSize: '0.825rem', color: '#64748b', maxWidth: '300px' }}>
                    {svc.description || '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleOpenEdit(svc)}
                        className="btn btn-secondary btn-sm"
                        title="Edit service"
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(svc._id, svc.name)}
                        className="btn btn-danger-outline btn-sm"
                        title="Delete service"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Service Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingService ? 'Edit Service' : 'Add New Service'}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Service Name *</label>
            <input
              type="text"
              className="form-control"
              required
              placeholder="e.g. Ultrasonic Dental Cleaning or Deluxe Haircut"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Haircut, Diagnostic"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Duration (Minutes) *</label>
              <input
                type="number"
                min="1"
                className="form-control"
                required
                value={formData.estimatedDuration}
                onChange={(e) => setFormData({ ...formData, estimatedDuration: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.5"
              className="form-control"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description (Optional)</label>
            <textarea
              className="form-control"
              rows="2"
              placeholder="Provide a brief explanation of what is included in this service..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
              {submitting ? 'Saving...' : editingService ? 'Update Service' : 'Add Service'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
