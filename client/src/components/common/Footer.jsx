import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ShieldCheck, Zap, Users, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '3rem 1.5rem 2rem',
        marginTop: 'auto'
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2.5rem',
            marginBottom: '2.5rem'
          }}
        >
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  backgroundColor: '#0f766e',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff'
                }}
              >
                <Clock size={16} />
              </div>
              <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                Queue<span style={{ color: '#0f766e' }}>Less</span>
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.6 }}>
              Smart digital token & live queue management platform for salons, clinics, repair centers, and service counters.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Platform
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
              <li><Link to="/businesses" style={{ color: 'inherit' }}>Browse Businesses</Link></li>
              <li><Link to="/register-business" style={{ color: 'inherit' }}>Register Business</Link></li>
              <li><Link to="/register-customer" style={{ color: 'inherit' }}>Create Customer Account</Link></li>
              <li><Link to="/login" style={{ color: 'inherit' }}>Sign In</Link></li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Capabilities
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
              <li>Multi-Tenant Isolation</li>
              <li>Socket.IO Real-time Updates</li>
              <li>Dynamic Wait Time Engine</li>
              <li>Customer Rating & Reviews</li>
              <li>Role-Based Access Control</li>
            </ul>
          </div>

          {/* Security & Reliability */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Technical Stack
            </h4>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.6 }}>
              MERN Stack (MongoDB, Express, React, Node.js) with JWT encryption, WebSocket bidirectional channels, and modular software architecture.
            </p>
          </div>
        </div>

        <div
          style={{
            paddingTop: '1.5rem',
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            fontSize: '0.825rem',
            color: '#94a3b8'
          }}
        >
          <div>© 2026 QueueLess SaaS Platform. All rights reserved.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span>Built for Modern Small Businesses</span>
            <span>•</span>
            <Link to="/about" style={{ color: '#0f766e', fontWeight: 600 }}>Architecture Overview</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
