import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ShieldCheck,
  Server,
  Zap,
  Cpu,
  Database,
  Lock,
  ArrowRight
} from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="page-wrapper">
      <div className="page-header" style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto 3rem' }}>
        <h1 className="page-title" style={{ fontSize: '2.25rem' }}>
          QueueLess Architecture & Engineering Design
        </h1>
        <p className="page-subtitle" style={{ fontSize: '1.05rem', marginTop: '0.5rem' }}>
          An enterprise-grade, multi-tenant token management engine built for modern small businesses.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="ql-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: '#f0fdfa', borderRadius: '8px', color: '#0f766e' }}>
              <Layers size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Strict Multi-Tenant Isolation
            </h3>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6 }}>
            Every business operates in its own logical partition. All service items, tokens, staff accounts, feedback records, and analytical queries are strictly scoped with <code>businessId</code>. The backend enforces isolation via a dedicated <code>tenantEnforce</code> middleware layer, forbidding cross-tenant leakage.
          </p>
        </div>

        <div className="ql-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: '#ecfdf5', borderRadius: '8px', color: '#059669' }}>
              <Zap size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Bidirectional Real-Time Socket.IO
            </h3>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6 }}>
            Instead of polling the database every few seconds, QueueLess leverages WebSocket rooms: <code>business_&#123;id&#125;</code> for staff and lobby boards, <code>token_&#123;id&#125;</code> for customer position tracking, and <code>user_&#123;id&#125;</code> for instant in-app alerts.
          </p>
        </div>

        <div className="ql-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: '#eff6ff', borderRadius: '8px', color: '#2563eb' }}>
              <Cpu size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Dynamic Estimated Wait Engine
            </h3>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6 }}>
            Waiting times are computed programmatically:
            <br />
            <code>WaitTime = (AheadWaitingCount * ServiceDuration) + RemainingActiveServingOffset</code>
            <br />
            No hardcoded or simulated values are ever presented to customers or staff.
          </p>
        </div>

        <div className="ql-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: '#fdf2f8', borderRadius: '8px', color: '#db2777' }}>
              <Lock size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              Role-Based Access Control (RBAC)
            </h3>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6 }}>
            Four explicit roles (Customer, Business Owner, Staff, Admin) each with distinct token issuance, queue modification, and reporting privileges. Passwords hashed using standard bcrypt rounds with JWT authentication.
          </p>
        </div>
      </div>

      {/* Permissions Matrix */}
      <div className="ql-card" style={{ marginBottom: '3rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem' }}>
          Role & Permissions Matrix
        </h3>

        <div className="table-responsive">
          <table className="ql-table">
            <thead>
              <tr>
                <th>Capability / Action</th>
                <th>Customer</th>
                <th>Staff</th>
                <th>Business Owner</th>
                <th>Platform Admin</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Browse Businesses & Services</td>
                <td>✓ Yes</td>
                <td>✓ Yes</td>
                <td>✓ Yes</td>
                <td>✓ Yes</td>
              </tr>
              <tr>
                <td>Join Queue & Get Digital Token</td>
                <td>✓ Yes</td>
                <td>✕ No</td>
                <td>✕ No</td>
                <td>✕ No</td>
              </tr>
              <tr>
                <td>Call Next Token & Serve Customers</td>
                <td>✕ No</td>
                <td>✓ Yes (Assigned Biz)</td>
                <td>✓ Yes (Own Biz)</td>
                <td>✓ Yes (Any Biz)</td>
              </tr>
              <tr>
                <td>Manage Services & Staff Members</td>
                <td>✕ No</td>
                <td>✕ No</td>
                <td>✓ Yes (Own Biz)</td>
                <td>✓ Yes</td>
              </tr>
              <tr>
                <td>Pause / Resume Queue</td>
                <td>✕ No</td>
                <td>✓ Yes</td>
                <td>✓ Yes</td>
                <td>✓ Yes</td>
              </tr>
              <tr>
                <td>View Analytics & Peak Hours</td>
                <td>✕ No</td>
                <td>✕ No</td>
                <td>✓ Yes (Own Biz)</td>
                <td>✓ Yes (System-wide)</td>
              </tr>
              <tr>
                <td>Submit Service Feedback</td>
                <td>✓ Yes (Own Completed Token)</td>
                <td>✕ No</td>
                <td>✕ No</td>
                <td>✕ No</td>
              </tr>
              <tr>
                <td>Suspend / Reactivate Business</td>
                <td>✕ No</td>
                <td>✕ No</td>
                <td>✕ No</td>
                <td>✓ Yes</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <Link to="/businesses" className="btn btn-primary btn-lg">
          Start Exploring Active Queues <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
};
