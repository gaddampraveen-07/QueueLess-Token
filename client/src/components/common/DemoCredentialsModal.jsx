import React from 'react';
import { Modal } from './Modal';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Shield, User, Scissors, Stethoscope, Wrench, CheckCircle } from 'lucide-react';

export const DemoCredentialsModal = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const demoAccounts = [
    {
      title: 'Customer',
      role: 'customer',
      name: 'Jordan Reed',
      email: 'customer@queueless.com',
      password: 'Password123!',
      desc: 'Has active token UG-006 at barbershop. Can browse, join queues, track token live.',
      icon: <User size={18} color="#0f766e" />,
      redirect: '/customer/dashboard'
    },
    {
      title: 'Business Owner (Barbershop)',
      role: 'business_owner',
      name: 'Marcus Sterling',
      email: 'barber.owner@queueless.com',
      password: 'Password123!',
      desc: 'Owner of "Urban Groom Barbershop & Spa". Manages queue, services, staff, analytics.',
      icon: <Scissors size={18} color="#0284c7" />,
      redirect: '/business/dashboard'
    },
    {
      title: 'Staff Member (Stylist)',
      role: 'staff',
      name: 'Elena Rossi',
      email: 'barber.staff@queueless.com',
      password: 'Password123!',
      desc: 'Staff at Urban Groom Barbershop. Can call next, serve, complete, and skip tokens.',
      icon: <Scissors size={18} color="#6366f1" />,
      redirect: '/staff/dashboard'
    },
    {
      title: 'Business Owner (Dental Clinic)',
      role: 'business_owner',
      name: 'Dr. Sarah Chen, DDS',
      email: 'clinic.owner@queueless.com',
      password: 'Password123!',
      desc: 'Owner of "Apex Dental Care & Wellness". Multi-tenant isolated clinic dashboard.',
      icon: <Stethoscope size={18} color="#10b981" />,
      redirect: '/business/dashboard'
    },
    {
      title: 'Business Owner (Repair Lab)',
      role: 'business_owner',
      name: 'James Kowalski',
      email: 'repair.owner@queueless.com',
      password: 'Password123!',
      desc: 'Owner of "QuickFix Electronics & Gadget Lab". Fast-paced tech queue.',
      icon: <Wrench size={18} color="#f59e0b" />,
      redirect: '/business/dashboard'
    },
    {
      title: 'Platform Administrator',
      role: 'admin',
      name: 'Alex Vance',
      email: 'admin@queueless.com',
      password: 'Password123!',
      desc: 'Full platform administration: monitor all businesses, suspend/activate, view users & metrics.',
      icon: <Shield size={18} color="#dc2626" />,
      redirect: '/admin/dashboard'
    }
  ];

  const handleQuickLogin = async (acc) => {
    try {
      await login(acc.email, acc.password);
      onClose();
      navigate(acc.redirect);
    } catch (err) {
      alert('Login error: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Demo Accounts & Instant Login" maxWidth={620}>
      <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.25rem' }}>
        Select any role below to sign in instantly with seeded database data. Perfect for testing and demonstration!
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {demoAccounts.map((acc, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.85rem 1rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <div
                style={{
                  padding: '0.45rem',
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0',
                  marginTop: '0.1rem'
                }}
              >
                {acc.icon}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
                    {acc.title}
                  </span>
                  <span
                    style={{
                      fontSize: '0.725rem',
                      padding: '0.1rem 0.4rem',
                      borderRadius: '4px',
                      backgroundColor: '#e2e8f0',
                      color: '#475569',
                      fontWeight: 600
                    }}
                  >
                    {acc.name}
                  </span>
                </div>
                <div style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.15rem' }}>
                  {acc.desc}
                </div>
                <div style={{ fontSize: '0.725rem', color: '#94a3b8', marginTop: '0.15rem', fontFamily: 'monospace' }}>
                  {acc.email} • Password123!
                </div>
              </div>
            </div>

            <button
              onClick={() => handleQuickLogin(acc)}
              className="btn btn-primary btn-sm"
              style={{ flexShrink: 0, marginLeft: '1rem' }}
            >
              Sign In
            </button>
          </div>
        ))}
      </div>
    </Modal>
  );
};
