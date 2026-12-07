import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Mail, Lock, KeyRound, ArrowLeft, CheckCircle2, Send } from 'lucide-react';

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState('REQUEST'); // 'REQUEST' | 'VERIFY' | 'DONE'
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setPreviewUrl('');
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      if (res.data.success) {
        setInfoMsg(res.data.message);
        if (res.data.previewUrl) {
          setPreviewUrl(res.data.previewUrl);
        }
        setStep('VERIFY');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send reset email. Please verify your email address.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndReset = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        email: email.trim(),
        code: code.trim(),
        newPassword
      });
      if (res.data.success) {
        setStep('DONE');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '3rem auto', padding: '0 1rem' }}>
      <div className="ql-card" style={{ padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              backgroundColor: '#f0fdfa',
              border: '1px solid #ccfbf1',
              borderRadius: '10px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0f766e',
              marginBottom: '0.75rem'
            }}
          >
            <KeyRound size={22} />
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a' }}>
            {step === 'DONE' ? 'Password Updated' : 'Reset Your Password'}
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
            {step === 'REQUEST' && 'Enter your registered email (customer, staff, owner, or admin) to receive a reset link and verification code.'}
            {step === 'VERIFY' && 'Check your email inbox. Click the link in the email or enter the 6-digit code below.'}
            {step === 'DONE' && 'Your password has been changed. Sign in with your new credentials.'}
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fee2e2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: '0.75rem 1rem',
              borderRadius: '6px',
              fontSize: '0.85rem',
              marginBottom: '1.25rem'
            }}
          >
            {error}
          </div>
        )}

        {infoMsg && step !== 'DONE' && (
          <div
            style={{
              backgroundColor: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#065f46',
              padding: '0.75rem 1rem',
              borderRadius: '6px',
              fontSize: '0.85rem',
              marginBottom: '1.25rem'
            }}
          >
            <div>{infoMsg}</div>
            {previewUrl && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-block', marginTop: '0.4rem', fontWeight: 700, textDecoration: 'underline', color: '#0f766e' }}
              >
                Open Email Preview &rarr;
              </a>
            )}
          </div>
        )}

        {step === 'REQUEST' && (
          <form onSubmit={handleRequestReset}>
            <div className="form-group">
              <label className="form-label">Registered Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="email"
                  className="form-control"
                  required
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
            >
              <Send size={16} />
              <span>{loading ? 'Sending Reset Email...' : 'Send Reset Email'}</span>
            </button>
          </form>
        )}

        {step === 'VERIFY' && (
          <form onSubmit={handleVerifyAndReset}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                disabled
                value={email}
                style={{ backgroundColor: '#f8fafc', color: '#64748b' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">6-Digit Code from Email</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="form-control"
                required
                placeholder="123456"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', letterSpacing: '0.2em', textAlign: 'center', fontWeight: 700 }}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password (min 6 characters)</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || code.length < 6}
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
            >
              {loading ? 'Updating Password...' : 'Reset Password'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('REQUEST');
                setError('');
                setInfoMsg('');
              }}
              className="btn btn-secondary"
              style={{ width: '100%', marginTop: '0.65rem' }}
            >
              Use a Different Email / Resend
            </button>
          </form>
        )}

        {step === 'DONE' && (
          <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
            <CheckCircle2 size={44} color="#059669" style={{ margin: '0 auto 1rem' }} />
            <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '1.5rem' }}>
              Your password for <strong>{email}</strong> has been updated.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
            >
              Go to Sign In
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#0f766e', fontWeight: 600 }}>
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
