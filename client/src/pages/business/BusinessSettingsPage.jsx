import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Settings, Save, Check, Store, MapPin, Clock, ShieldCheck } from 'lucide-react';

export const BusinessSettingsPage = () => {
  const { business, refreshUser } = useAuth();
  const { addToast } = useNotification();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    address: '',
    city: '',
    phone: '',
    email: '',
    description: '',
    tokenPrefix: '',
    averageServiceDuration: 15,
    open: '09:00',
    close: '18:00'
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (business) {
      setFormData({
        name: business.name || '',
        category: business.category || 'Salon & Barbershop',
        address: business.address || '',
        city: business.city || 'Downtown',
        phone: business.phone || '',
        email: business.email || '',
        description: business.description || '',
        tokenPrefix: business.tokenPrefix || 'Q',
        averageServiceDuration: business.averageServiceDuration || 15,
        open: business.operatingHours?.open || '09:00',
        close: business.operatingHours?.close || '18:00'
      });
    }
  }, [business]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: formData.name,
        category: formData.category,
        address: formData.address,
        city: formData.city,
        phone: formData.phone,
        email: formData.email,
        description: formData.description,
        tokenPrefix: formData.tokenPrefix,
        averageServiceDuration: Number(formData.averageServiceDuration),
        operatingHours: {
          open: formData.open,
          close: formData.close,
          days: business?.operatingHours?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        }
      };

      const res = await api.put(`/businesses/${business._id}`, payload);
      if (res.data.success) {
        addToast('Settings Saved', 'Business profile and queue rules updated successfully', 'success');
        refreshUser();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Business Configuration & Hours"
      subtitle="Customize operating parameters, address, token prefix, and queue defaults"
    >
      <div style={{ width: '100%', maxWidth: '100%' }}>
        <form onSubmit={handleSubmit}>
          {/* Top Row: Two expansive cards side-by-side or stacked responsively */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
              gap: '1.5rem',
              marginBottom: '1.5rem'
            }}
          >
            {/* Card 1: General Business Identity */}
            <div className="ql-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  borderBottom: '1px solid #e2e8f0',
                  paddingBottom: '0.75rem',
                  marginBottom: '1.25rem'
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    backgroundColor: '#f0fdfa',
                    color: '#0f766e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Store size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                    General Business Details
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                    Name, category, and digital token branding
                  </p>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Business Name *</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Urban Groom Barbershop"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Industry Category</label>
                  <input
                    type="text"
                    name="category"
                    className="form-control"
                    disabled
                    value={formData.category}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Token Prefix (Max 3 Chars)</label>
                  <input
                    type="text"
                    name="tokenPrefix"
                    maxLength={3}
                    className="form-control"
                    value={formData.tokenPrefix}
                    onChange={handleChange}
                    placeholder="e.g. B, Q, A"
                  />
                </div>
              </div>

              <div className="form-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <label className="form-label">Business Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="3"
                  style={{ flex: 1, resize: 'vertical' }}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Provide a short description for your public business discovery profile..."
                />
              </div>
            </div>

            {/* Card 2: Contact & Physical Location */}
            <div className="ql-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  borderBottom: '1px solid #e2e8f0',
                  paddingBottom: '0.75rem',
                  marginBottom: '1.25rem'
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    backgroundColor: '#f0fdfa',
                    color: '#0f766e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <MapPin size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                    Location & Contact Info
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                    Physical premises and client communication channels
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Street Address *</label>
                  <input
                    type="text"
                    name="address"
                    className="form-control"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="123 Main St, Suite 4B"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    name="city"
                    className="form-control"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Downtown"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Contact Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 234-5678"
                />
              </div>

              <div className="form-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <label className="form-label">Customer Support Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="contact@business.com"
                />
                <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
                  Customers will use this email for direct service questions.
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Queue Parameters & Operating Schedule */}
          <div className="ql-card" style={{ marginBottom: '1.5rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '0.75rem',
                marginBottom: '1.25rem'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  backgroundColor: '#f0fdfa',
                  color: '#0f766e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Clock size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  Queue Parameters & Operating Schedule
                </h3>
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                  Operating hours and wait time calculation rules
                </p>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '1.25rem',
                marginBottom: '1.25rem'
              }}
            >
              <div className="form-group">
                <label className="form-label">Default Service Duration (Mins)</label>
                <input
                  type="number"
                  min="1"
                  name="averageServiceDuration"
                  className="form-control"
                  value={formData.averageServiceDuration}
                  onChange={handleChange}
                />
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginTop: '0.25rem' }}>
                  Baseline for computing estimated customer wait times.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Daily Opening Time</label>
                <input
                  type="time"
                  name="open"
                  className="form-control"
                  value={formData.open}
                  onChange={handleChange}
                />
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginTop: '0.25rem' }}>
                  Queue opens automatically for check-in.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Daily Closing Time</label>
                <input
                  type="time"
                  name="close"
                  className="form-control"
                  value={formData.close}
                  onChange={handleChange}
                />
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginTop: '0.25rem' }}>
                  Queue stops issuing new tokens at this time.
                </span>
              </div>
            </div>

            <div
              style={{
                padding: '0.85rem 1.25rem',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={18} style={{ color: '#0f766e' }} />
                <span style={{ fontSize: '0.85rem', color: '#334155', fontWeight: 600 }}>
                  Active Operating Days: Mon, Tue, Wed, Thu, Fri, Sat
                </span>
              </div>
              <span style={{ fontSize: '0.775rem', color: '#0f766e', fontWeight: 600, backgroundColor: '#f0fdfa', padding: '0.25rem 0.6rem', borderRadius: '4px', border: '1px solid #ccfbf1' }}>
                Real-Time Socket Sync Enabled
              </span>
            </div>
          </div>

          {/* Action Bar */}
          <div
            className="ql-card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem 1.75rem',
              backgroundColor: '#ffffff',
              flexWrap: 'wrap',
              gap: '1rem',
              borderTop: '2px solid #0f766e'
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.925rem', color: '#0f172a' }}>
                Apply Business Configuration
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>
                Updates will immediately reflect on the public business directory and customer queue tracker.
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary btn-lg"
              style={{ minWidth: '180px' }}
            >
              <Save size={18} />
              <span>{saving ? 'Saving Settings...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};
