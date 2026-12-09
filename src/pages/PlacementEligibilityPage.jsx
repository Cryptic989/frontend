import React, { useEffect, useState } from 'react';
import { ArrowLeft, Briefcase, CheckCircle2, PlusCircle, RefreshCw } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import { placementApi } from '../api/client';

const STATUS_BADGE = {
  ELIGIBLE: 'badge-success',
  APPLIED: 'badge-info',
  SHORTLISTED: 'badge-info',
  SELECTED: 'badge-success',
  NOT_ELIGIBLE: 'badge-warning',
  REJECTED: 'badge-warning',
};

export default function PlacementEligibilityPage({ userSession, currentBatch, onBack, onNotify }) {
  const isStaff = ['PLACEMENT', 'HOS', 'PL', 'REGISTRAR OFFICE'].includes(userSession.type);
  const canEvaluate = ['PLACEMENT', 'HOS', 'PL'].includes(userSession.type);

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRoll, setFilterRoll] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [driveForm, setDriveForm] = useState({
    companyName: '',
    jobRole: '',
    packageLpa: '',
    driveDate: '',
    min10thPct: '60',
    min12thPct: '60',
    minGradPct: '60',
    maxBacklogs: '0',
    maxYearGaps: '1',
  });

  const loadRecords = async (roll = '') => {
    setLoading(true);
    try {
      const res = await placementApi.list(roll);
      setRecords(res.data || []);
    } catch (err) {
      onNotify(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleEvaluateDrive = async (e) => {
    e.preventDefault();
    if (!driveForm.companyName.trim()) {
      onNotify('Company Name is required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await placementApi.evaluate({
        companyName: driveForm.companyName.trim(),
        jobRole: driveForm.jobRole.trim(),
        packageLpa: driveForm.packageLpa.trim(),
        driveDate: driveForm.driveDate || null,
        min10thPct: Number(driveForm.min10thPct || 0),
        min12thPct: Number(driveForm.min12thPct || 0),
        minGradPct: Number(driveForm.minGradPct || 0),
        maxBacklogs: Number(driveForm.maxBacklogs || 0),
        maxYearGaps: Number(driveForm.maxYearGaps || 0),
      });
      onNotify(res.message || 'Placement eligibility evaluated!');
      setShowCreateForm(false);
      setDriveForm({
        companyName: '',
        jobRole: '',
        packageLpa: '',
        driveDate: '',
        min10thPct: '60',
        min12thPct: '60',
        minGradPct: '60',
        maxBacklogs: '0',
        maxYearGaps: '1',
      });
      loadRecords(filterRoll);
    } catch (err) {
      onNotify(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const res = await placementApi.updateStatus(id, { eligibilityStatus: nextStatus });
      setRecords((prev) => prev.map((r) => (r.id === id ? res.data : r)));
      onNotify(res.message || 'Status updated.');
    } catch (err) {
      onNotify(err.message);
    }
  };

  const filtered = records.filter((r) => {
    if (!filterRoll.trim()) return true;
    const q = filterRoll.trim().toLowerCase();
    return (
      r.rollNo?.toLowerCase().includes(q) ||
      r.studentName?.toLowerCase().includes(q) ||
      r.companyName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="cms-page-container">
      <div className="cms-page-header">
        <CdacEmblem />
        <h1 className="cms-page-title">PLACEMENT ELIGIBILITY TRACKER</h1>
        <div className="cms-subtitle-note">
          Batch: {currentBatch?.courseId || 'PGCPAC-02'} • Criteria matched dynamically against Student Details
        </div>
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <button type="button" onClick={() => loadRecords()} className="cms-btn cms-btn-secondary">
              <RefreshCw size={15} />
              <span>Refresh</span>
            </button>
            {canEvaluate && (
              <button
                type="button"
                onClick={() => setShowCreateForm((v) => !v)}
                className="cms-btn cms-btn-primary"
              >
                <PlusCircle size={16} />
                <span>{showCreateForm ? 'Close Drive Form' : 'Evaluate New Drive'}</span>
              </button>
            )}
          </div>

          <input
            type="text"
            className="cms-input"
            style={{ maxWidth: 280 }}
            placeholder={isStaff ? 'Filter by Roll No, Name, or Company...' : 'Filter by Company...'}
            value={filterRoll}
            onChange={(e) => setFilterRoll(e.target.value)}
          />
        </div>

        {showCreateForm && canEvaluate && (
          <form
            onSubmit={handleEvaluateDrive}
            style={{
              padding: 18,
              borderRadius: 12,
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-strong)',
              marginBottom: 20,
            }}
          >
            <h2 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 14 }}>
              Evaluate Batch Eligibility for Company Drive
            </h2>
            <div className="form-grid-2" style={{ gap: 12 }}>
              <div className="form-field-row">
                <label className="cms-label">Company Name *</label>
                <input
                  className="cms-input"
                  value={driveForm.companyName}
                  onChange={(e) => setDriveForm({ ...driveForm, companyName: e.target.value })}
                  placeholder="e.g. Accenture India"
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Job Role</label>
                <input
                  className="cms-input"
                  value={driveForm.jobRole}
                  onChange={(e) => setDriveForm({ ...driveForm, jobRole: e.target.value })}
                  placeholder="e.g. Associate Software Engineer"
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Package (LPA)</label>
                <input
                  className="cms-input"
                  value={driveForm.packageLpa}
                  onChange={(e) => setDriveForm({ ...driveForm, packageLpa: e.target.value })}
                  placeholder="e.g. 6.5 LPA"
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Drive Date</label>
                <input
                  type="date"
                  className="cms-input"
                  value={driveForm.driveDate}
                  onChange={(e) => setDriveForm({ ...driveForm, driveDate: e.target.value })}
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Min 10th %</label>
                <input
                  type="number"
                  step="0.1"
                  className="cms-input"
                  value={driveForm.min10thPct}
                  onChange={(e) => setDriveForm({ ...driveForm, min10thPct: e.target.value })}
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Min 12th %</label>
                <input
                  type="number"
                  step="0.1"
                  className="cms-input"
                  value={driveForm.min12thPct}
                  onChange={(e) => setDriveForm({ ...driveForm, min12thPct: e.target.value })}
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Min Graduation %</label>
                <input
                  type="number"
                  step="0.1"
                  className="cms-input"
                  value={driveForm.minGradPct}
                  onChange={(e) => setDriveForm({ ...driveForm, minGradPct: e.target.value })}
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Max Backlogs / Max Year Gaps</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="number"
                    className="cms-input"
                    value={driveForm.maxBacklogs}
                    onChange={(e) => setDriveForm({ ...driveForm, maxBacklogs: e.target.value })}
                    title="Max Backlogs"
                  />
                  <input
                    type="number"
                    className="cms-input"
                    value={driveForm.maxYearGaps}
                    onChange={(e) => setDriveForm({ ...driveForm, maxYearGaps: e.target.value })}
                    title="Max Year Gaps"
                  />
                </div>
              </div>
            </div>
            <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={submitting} className="cms-btn cms-btn-primary">
                <CheckCircle2 size={16} />
                <span>{submitting ? 'Evaluating...' : 'Run Eligibility Check for Batch'}</span>
              </button>
            </div>
          </form>
        )}

        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                {isStaff && <th>Student (Roll No)</th>}
                <th>Company &amp; Role</th>
                <th>Drive Date / CTC</th>
                <th>Criteria (10/12/Grad | Backs/Gaps)</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isStaff ? 7 : 6} style={{ textAlign: 'center', padding: 28 }}>
                    Loading placement eligibility records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={isStaff ? 7 : 6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    No placement eligibility records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id}>
                    {isStaff && (
                      <td style={{ fontWeight: 700 }}>
                        {row.studentName} ({row.rollNo})
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                          {row.marks10th ?? '-'}% / {row.marks12th ?? '-'}% / {row.marksGrad ?? '-'}% • B:{row.backlogs ?? 0} G:{row.yearGaps ?? 0}
                        </div>
                      </td>
                    )}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                        <Briefcase size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                        <span>{row.companyName}</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {row.jobRole || '—'}
                      </div>
                    </td>
                    <td>
                      <div>{row.driveDate || 'TBD'}</div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {row.packageLpa || '—'}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {row.min10thPct}% / {row.min12thPct}% / {row.minGradPct}%
                      <div style={{ color: 'var(--text-muted)' }}>
                        Max Backs: {row.maxBacklogs} • Max Gaps: {row.maxYearGaps}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[row.eligibilityStatus] || 'badge-info'}`}>
                        {row.eligibilityStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {row.remarks || '—'}
                    </td>
                    <td>
                      {userSession.type === 'STUDENT' ? (
                        row.eligible && row.eligibilityStatus === 'ELIGIBLE' ? (
                          <button
                            type="button"
                            className="cms-btn cms-btn-primary"
                            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                            onClick={() => handleStatusChange(row.id, 'APPLIED')}
                          >
                            Apply
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>—</span>
                        )
                      ) : canEvaluate ? (
                        <select
                          className="cms-select"
                          style={{ minWidth: 130, padding: '5px 8px', fontSize: '0.78rem' }}
                          value={row.eligibilityStatus}
                          onChange={(e) => handleStatusChange(row.id, e.target.value)}
                        >
                          {['ELIGIBLE', 'NOT_ELIGIBLE', 'APPLIED', 'SHORTLISTED', 'SELECTED', 'REJECTED'].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
