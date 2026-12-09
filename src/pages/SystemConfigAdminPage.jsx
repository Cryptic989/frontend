import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Lock, Settings2, Unlock, UserCheck, X } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import { registrationsApi, systemConfigApi } from '../api/client';

export default function SystemConfigAdminPage({
  userSession,
  systemConfig,
  onRefreshConfig,
  onBack,
  onNotify,
}) {
  const canReviewRegistrations = ['HOS', 'REGISTRAR OFFICE'].includes(userSession.type);
  const canEditConfig = ['HOS', 'PL', 'REGISTRAR OFFICE'].includes(userSession.type);

  const [configItems, setConfigItems] = useState(systemConfig?.items || []);
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegs, setLoadingRegs] = useState(false);

  const loadData = async () => {
    try {
      const cfgRes = await systemConfigApi.get();
      setConfigItems(cfgRes.data?.items || []);
      onRefreshConfig?.();
    } catch (err) {
      onNotify(err.message);
    }

    if (['HOS', 'REGISTRAR OFFICE', 'PL'].includes(userSession.type)) {
      setLoadingRegs(true);
      try {
        const regRes = await registrationsApi.list();
        setRegistrations(regRes.data || []);
      } catch (err) {
        onNotify(err.message);
      } finally {
        setLoadingRegs(false);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleBooleanConfig = async (item) => {
    if (!canEditConfig) {
      onNotify('Only HOS, PL, or Registrar Office can update System Config.');
      return;
    }
    const nextVal = item.configValue === 'true' ? 'false' : 'true';
    try {
      await systemConfigApi.update(item.configKey, nextVal);
      onNotify(`Updated ${item.configKey} to ${nextVal}.`);
      await loadData();
    } catch (err) {
      onNotify(err.message);
    }
  };

  const handleReviewRegistration = async (id, approve) => {
    try {
      const res = approve
        ? await registrationsApi.approve(id)
        : await registrationsApi.reject(id);
      onNotify(res.message);
      loadData();
    } catch (err) {
      onNotify(err.message);
    }
  };

  return (
    <div className="cms-page-container">
      <div className="cms-page-header">
        <CdacEmblem />
        <h1 className="cms-page-title">SYSTEM CONFIG &amp; REGISTRATIONS</h1>
        <div className="cms-subtitle-note">
          Control Student View Edit Permissions &amp; Approve Pending Portal Registrations
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* System Config Panel */}
        <section className="glass-card" style={{ padding: 24 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Settings2 size={20} style={{ color: 'var(--accent-primary)' }} />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                System Configuration (`system_config` Table)
              </h2>
            </div>
            <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
          </div>

          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Config Key</th>
                  <th>Description</th>
                  <th>Current Value</th>
                  <th>Updated By</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {configItems.map((item) => {
                  const isTrue = item.configValue === 'true';
                  const isStudentEditKey = item.configKey === 'student_profile_edit_enabled';
                  return (
                    <tr key={item.configKey}>
                      <td style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '0.84rem' }}>
                        {item.configKey}
                      </td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {item.description || '—'}
                      </td>
                      <td>
                        <span className={`badge ${isTrue ? 'badge-success' : 'badge-warning'}`}>
                          {isStudentEditKey
                            ? isTrue
                              ? 'EDIT ENABLED (Student View)'
                              : 'EDIT LOCKED (Student View)'
                            : item.configValue.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{item.updatedBy || '—'}</td>
                      <td>
                        {canEditConfig ? (
                          <button
                            type="button"
                            className={`cms-btn ${isTrue ? 'cms-btn-danger-outline' : 'cms-btn-primary'}`}
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => handleToggleBooleanConfig(item)}
                          >
                            {isTrue ? <Lock size={14} /> : <Unlock size={14} />}
                            <span>
                              {isStudentEditKey
                                ? isTrue
                                  ? 'Disable Student Edit'
                                  : 'Enable Student Edit'
                                : isTrue
                                  ? 'Disable'
                                  : 'Enable'}
                            </span>
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Read-only</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Registration Requests Panel */}
        <section className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <UserCheck size={20} style={{ color: 'var(--accent-primary)' }} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              New Student &amp; Employee Registration Requests
            </h2>
          </div>

          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Full Name</th>
                  <th>Roll No / Emp ID</th>
                  <th>Course / Role</th>
                  <th>Email &amp; Mobile</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loadingRegs ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>
                      Loading registration requests...
                    </td>
                  </tr>
                ) : registrations.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      No registration requests submitted yet.
                    </td>
                  </tr>
                ) : (
                  registrations.map((reg) => (
                    <tr key={reg.id}>
                      <td style={{ textTransform: 'capitalize', fontWeight: 700 }}>{reg.regType}</td>
                      <td style={{ fontWeight: 700 }}>{reg.fullName}</td>
                      <td>{reg.rollOrEmpId}</td>
                      <td>{reg.courseOrDept}</td>
                      <td style={{ fontSize: '0.82rem' }}>
                        {reg.email}
                        {reg.mobile ? ` • ${reg.mobile}` : ''}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            reg.status === 'APPROVED'
                              ? 'badge-success'
                              : reg.status === 'REJECTED'
                                ? 'badge-warning'
                                : 'badge-info'
                          }`}
                        >
                          {reg.status}
                        </span>
                      </td>
                      <td>
                        {reg.status === 'PENDING' && canReviewRegistrations ? (
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className="cms-btn cms-btn-primary"
                              style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                              onClick={() => handleReviewRegistration(reg.id, true)}
                            >
                              <Check size={14} />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              className="cms-btn cms-btn-danger-outline"
                              style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                              onClick={() => handleReviewRegistration(reg.id, false)}
                            >
                              <X size={14} />
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {reg.reviewedBy ? `By ${reg.reviewedBy}` : '—'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
