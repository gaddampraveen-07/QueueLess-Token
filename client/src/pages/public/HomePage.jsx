import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Clock,
  Compass,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Users,
  Sparkles,
  BarChart,
  CheckCircle2,
  Scissors,
  Stethoscope,
  Wrench,
  Building2
} from 'lucide-react';

export const HomePage = () => {
  const { user } = useAuth();

  return (
    <div style={{ backgroundColor: '#f8fafc' }}>
      {/* Hero Section */}
      <section
        style={{
          padding: '4.5rem 1.5rem 3.5rem',
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '3rem',
          alignItems: 'center'
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              padding: '0.35rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#166534',
              marginBottom: '1.25rem'
            }}
          >
            <Sparkles size={14} /> Smart Multi-Tenant Queue Platform
          </div>

          <h1
            style={{
              fontSize: '2.75rem',
              fontWeight: 800,
              color: '#0f172a',
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              marginBottom: '1.25rem'
            }}
          >
            Ditch Physical Lines. <br />
            <span style={{ color: '#0f766e' }}>Digital Tokens</span> That Respect Customer Time.
          </h1>

          <p
            style={{
              fontSize: '1.1rem',
              color: '#475569',
              lineHeight: 1.6,
              marginBottom: '2rem',
              maxWidth: '520px'
            }}
          >
            QueueLess enables salons, clinics, repair hubs, and service counters to operate digital waiting lines with live real-time position updates and dynamic wait calculations.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
            <Link to="/businesses" className="btn btn-primary btn-lg">
              <Compass size={18} /> Find a Business & Join Queue
            </Link>

            {!user && (
              <Link to="/register-business" className="btn btn-secondary btn-lg">
                Register Your Business <ArrowRight size={16} />
              </Link>
            )}
          </div>

          {/* Highlights checklist */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1.25rem',
              marginTop: '2.5rem',
              fontSize: '0.85rem',
              color: '#64748b'
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={16} color="#059669" /> Zero App Installation Required
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={16} color="#059669" /> Socket.IO Real-Time Engine
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={16} color="#059669" /> Multi-Tenant Architecture
            </span>
          </div>
        </div>

        {/* Live Queue Preview Card */}
        <div>
          <div
            className="ql-card"
            style={{
              padding: '1.75rem',
              border: '1px solid #e2e8f0',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.08)',
              position: 'relative',
              backgroundColor: '#ffffff'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '1rem',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
                  Live Token Monitor
                </span>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#0f172a' }}>
                  Urban Groom Barbershop
                </div>
              </div>
              <span className="badge badge-serving live-pulse">▶ Active Queue</span>
            </div>

            <div
              style={{
                padding: '1.5rem',
                textAlign: 'center',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                margin: '1.25rem 0',
                border: '1px solid #e2e8f0'
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                YOUR TOKEN NUMBER
              </div>
              <div
                style={{
                  fontSize: '3rem',
                  fontWeight: 800,
                  color: '#0f766e',
                  letterSpacing: '0.05em',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                UG-006
              </div>
              <div style={{ fontSize: '0.85rem', color: '#334155', fontWeight: 600, marginTop: '0.25rem' }}>
                Signature Haircut & Styling
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem',
                marginBottom: '1.25rem'
              }}
            >
              <div style={{ padding: '0.85rem', backgroundColor: '#fafbfc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>People Ahead</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a' }}>1 Person</div>
              </div>
              <div style={{ padding: '0.85rem', backgroundColor: '#fafbfc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Est. Waiting Time</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f766e' }}>~20 mins</div>
              </div>
            </div>

            <div
              style={{
                padding: '0.85rem 1rem',
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.825rem'
              }}
            >
              <span style={{ color: '#065f46', fontWeight: 600 }}>Currently Serving at Counter:</span>
              <span style={{ fontWeight: 800, color: '#047857', fontFamily: 'var(--font-mono)' }}>UG-005</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ backgroundColor: '#ffffff', padding: '4.5rem 1.5rem', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              How QueueLess Works
            </h2>
            <p style={{ color: '#64748b', fontSize: '1rem', marginTop: '0.5rem' }}>
              A frictionless 3-step experience for customers and small business staff
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem'
            }}
          >
            <div className="ql-card" style={{ textAlign: 'left' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  backgroundColor: '#f0fdfa',
                  color: '#0f766e',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  marginBottom: '1rem',
                  border: '1px solid #ccfbf1'
                }}
              >
                1
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                Join Queue Online
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Browse businesses or scan their in-store QR code. Pick your desired service and receive an instant digital token with sequence number.
              </p>
            </div>

            <div className="ql-card" style={{ textAlign: 'left' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  backgroundColor: '#f0fdf4',
                  color: '#16a34a',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  marginBottom: '1rem',
                  border: '1px solid #bbf7d0'
                }}
              >
                2
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                Live Position Tracking
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Relax at a nearby café while watching your live token position. Real-time Socket.IO broadcasts update your wait time dynamically as counter tokens progress.
              </p>
            </div>

            <div className="ql-card" style={{ textAlign: 'left' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  marginBottom: '1rem',
                  border: '1px solid #bfdbfe'
                }}
              >
                3
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                Get Notified & Served
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Get an instant alert when you are next in line and when your token is called to the counter. Rate your experience right after completion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Target Industries */}
      <section style={{ padding: '4.5rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Built for High-Touch Small Businesses
          </h2>
          <p style={{ color: '#64748b', fontSize: '1rem', marginTop: '0.5rem' }}>
            Tailored queue logic and estimated service durations for every domain
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.5rem'
          }}
        >
          <div className="ql-card">
            <div style={{ padding: '0.75rem', backgroundColor: '#f0fdfa', borderRadius: '8px', width: 'fit-content', color: '#0f766e', marginBottom: '1rem' }}>
              <Scissors size={24} />
            </div>
            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#0f172a', marginBottom: '0.35rem' }}>
              Salons & Barbershops
            </h4>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.5 }}>
              Eliminate crowded waiting chairs. Customers arrive right when their stylist is ready.
            </p>
          </div>

          <div className="ql-card">
            <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', borderRadius: '8px', width: 'fit-content', color: '#059669', marginBottom: '1rem' }}>
              <Stethoscope size={24} />
            </div>
            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#0f172a', marginBottom: '0.35rem' }}>
              Clinics & Diagnostics
            </h4>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.5 }}>
              Keep waiting rooms calm and sanitary while maintaining clear triage and doctor workflows.
            </p>
          </div>

          <div className="ql-card">
            <div style={{ padding: '0.75rem', backgroundColor: '#fffbeb', borderRadius: '8px', width: 'fit-content', color: '#d97706', marginBottom: '1rem' }}>
              <Wrench size={24} />
            </div>
            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#0f172a', marginBottom: '0.35rem' }}>
              Repair & Tech Hubs
            </h4>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.5 }}>
              Handle device intake queues, diagnostics, and express pick-up counters smoothly.
            </p>
          </div>

          <div className="ql-card">
            <div style={{ padding: '0.75rem', backgroundColor: '#eff6ff', borderRadius: '8px', width: 'fit-content', color: '#2563eb', marginBottom: '1rem' }}>
              <Building2 size={24} />
            </div>
            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#0f172a', marginBottom: '0.35rem' }}>
              Public & Service Desks
            </h4>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.5 }}>
              Ideal for notarization, licensing, banking counters, and student service bureaus.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section
        style={{
          backgroundColor: '#0f766e',
          color: '#ffffff',
          padding: '4rem 1.5rem',
          textAlign: 'center'
        }}
      >
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1rem', letterSpacing: '-0.02em' }}>
            Empower Your Business With Smarter Queues
          </h2>
          <p style={{ fontSize: '1.05rem', opacity: 0.9, lineHeight: 1.6, marginBottom: '2rem' }}>
            Join forward-thinking businesses that have upgraded customer satisfaction, eliminated lobby congestion, and gained actionable queue analytics.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link
              to="/register-business"
              className="btn btn-lg"
              style={{ backgroundColor: '#ffffff', color: '#0f766e', fontWeight: 700 }}
            >
              Get Started for Your Business
            </Link>
            <Link
              to="/businesses"
              className="btn btn-lg"
              style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)' }}
            >
              View Active Queues
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
