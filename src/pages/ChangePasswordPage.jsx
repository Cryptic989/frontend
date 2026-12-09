import React, { useState } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import { authApi } from '../api/client';

export default function ChangePasswordPage({ userSession, onBack, onNotify }) {
  const [userName] = useState(userSession.userId || '265002038');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentPwd || !newPwd || !confirmPwd) {
      onNotify('All password fields are required.');
      return;
    }
    if (newPwd.length < 6) {
      onNotify('New Password must be at least 6 characters.');
      return;
    }
    if (newPwd !== confirmPwd) {
      onNotify('New Password and Confirm Password do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authApi.changePassword({
        currentPassword: currentPwd,
        newPassword: newPwd,
        confirmPassword: confirmPwd,
      });
      onNotify(res.message || 'Password changed successfully!');
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
    } catch (err) {
      onNotify(err.message || 'Failed to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    onNotify('Password form cleared.');
  };

  return (
    <div className="cms-page-container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 40 }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: 540, padding: '28px 28px 26px' }}>
        <div className="cms-page-header" style={{ marginBottom: 22 }}>
          <CdacEmblem size="sm" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <KeyRound size={20} style={{ color: 'var(--text-heading-blue)' }} />
            <h1 className="cms-page-title" style={{ fontSize: '1.3rem' }}>
              CHANGE PASSWORD
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-field-row">
            <label className="cms-label">User Name</label>
            <input className="cms-input readonly-tone" value={userName} readOnly />
          </div>

          <div className="form-field-row">
            <label className="cms-label">Password</label>
            <input
              type={showPwd ? 'text' : 'password'}
              className="cms-input"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="Current password"
            />
          </div>

          <div className="form-field-row">
            <label className="cms-label">New Password</label>
            <input
              type={showPwd ? 'text' : 'password'}
              className="cms-input"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="Enter new password"
            />
          </div>

          <div className="form-field-row">
            <label className="cms-label">Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPwd ? 'text' : 'password'}
                className="cms-input"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                placeholder="Confirm new password"
                style={{ paddingRight: 38 }}
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label={showPwd ? 'Hide passwords' : 'Show passwords'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  padding: 4,
                }}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              paddingTop: 16,
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <button type="submit" disabled={submitting} className="cms-btn cms-btn-primary">
              <Check size={16} />
              <span>{submitting ? 'Updating...' : 'Submit'}</span>
            </button>
            <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <button type="button" onClick={handleCancel} className="cms-btn cms-btn-danger-outline">
              <X size={16} />
              <span>Cancel</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
