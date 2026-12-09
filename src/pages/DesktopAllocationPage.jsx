import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, Monitor } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import { BATCH_STUDENTS, DEFAULT_COURSE_META } from '../data/mockData';
import { coursesApi, resourcesApi } from '../api/client';

export default function DesktopAllocationPage({ userSession, currentBatch, onBack, onNotify }) {
  const canCreate = ['HOS', 'PL', 'FS OFFICE', 'ELEARNING', 'REGISTRAR OFFICE'].includes(
    userSession.type
  );
  const batch = currentBatch || DEFAULT_COURSE_META;

  const [students, setStudents] = useState(BATCH_STUDENTS);
  const [form, setForm] = useState({
    courseId: batch.courseId,
    courseName: batch.courseName,
    batchName: batch.batchName,
    date: '2026-08-26',
    user1: BATCH_STUDENTS[0],
    user2: '',
    keyboardSr: '',
    mouseSr: '',
    hddRam: '',
    monitorSr: '',
    cpuSr: '',
    pmDate1: '',
    pmDate2: '',
  });

  const [records, setRecords] = useState([]);
  const [showRecords, setShowRecords] = useState(!canCreate);
  const [submitting, setSubmitting] = useState(false);

  const loadDesktops = async () => {
    try {
      const res = await resourcesApi.listDesktops();
      setRecords(res.data || []);
    } catch (err) {
      onNotify(err.message);
    }
  };

  useEffect(() => {
    loadDesktops();
    if (currentBatch?.id) {
      coursesApi
        .batchStudents(currentBatch.id)
        .then((res) => {
          const labels = (res.data || []).map((s) => s.label);
          if (labels.length > 0) {
            setStudents(labels);
            setForm((prev) => ({ ...prev, user1: labels[0] }));
          }
        })
        .catch(() => {});
    }
  }, [currentBatch?.id]);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.user1 || !form.cpuSr.trim() || !form.monitorSr.trim()) {
      onNotify('Please select Name (user1) and enter Monitor & CPU Serial Numbers.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await resourcesApi.createDesktop({
        date: form.date,
        user1: form.user1,
        user2: form.user2,
        keyboardSr: form.keyboardSr,
        mouseSr: form.mouseSr,
        hddRam: form.hddRam,
        monitorSr: form.monitorSr,
        cpuSr: form.cpuSr,
        pmDate1: form.pmDate1,
        pmDate2: form.pmDate2,
      });
      setRecords((prev) => [res.data, ...prev]);
      setShowRecords(true);
      onNotify(res.message || 'Desktop resource allocation saved successfully!');
    } catch (err) {
      onNotify(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cms-page-container">
      <div className="cms-page-header">
        <CdacEmblem />
        <h1 className="cms-page-title">RESOURCE ALLOCATION - DESKTOP</h1>
      </div>

      {canCreate && (
        <form className="glass-card" style={{ padding: '28px 26px' }} onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-field-row">
                <label className="cms-label">Course ID</label>
                <input className="cms-input readonly-tone" value={batch.courseId} readOnly />
              </div>

              <div className="form-field-row">
                <label className="cms-label">Batch Name</label>
                <input className="cms-input readonly-tone" value={batch.batchName} readOnly />
              </div>

              <div className="form-field-row">
                <label className="cms-label">Name (user1)</label>
                <select
                  className="cms-select"
                  value={form.user1}
                  onChange={(e) => updateField('user1', e.target.value)}
                >
                  <option value="">-- Select User 1 --</option>
                  {students.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field-row">
                <label className="cms-label">Name (user 2)</label>
                <select
                  className="cms-select"
                  value={form.user2}
                  onChange={(e) => updateField('user2', e.target.value)}
                >
                  <option value="">-- Select User 2 --</option>
                  {students.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field-row">
                <label className="cms-label">Keyboard Sr.No.</label>
                <input
                  className="cms-input"
                  value={form.keyboardSr}
                  onChange={(e) => updateField('keyboardSr', e.target.value)}
                  placeholder="e.g. KB-LOGI-99421"
                />
              </div>

              <div className="form-field-row">
                <label className="cms-label">Preventive Maintenance Date(user1)</label>
                <input
                  type="date"
                  className="cms-input"
                  value={form.pmDate1}
                  onChange={(e) => updateField('pmDate1', e.target.value)}
                />
              </div>

              <div className="form-field-row">
                <label className="cms-label">Preventive Maintenance Date(user2)</label>
                <input
                  type="date"
                  className="cms-input"
                  value={form.pmDate2}
                  onChange={(e) => updateField('pmDate2', e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-field-row">
                <label className="cms-label">Course Name</label>
                <input className="cms-input readonly-tone" value={batch.courseName} readOnly />
              </div>

              <div className="form-field-row">
                <label className="cms-label">Date</label>
                <input
                  type="date"
                  className="cms-input"
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                />
              </div>

              <div className="form-field-row">
                <label className="cms-label">Mouse Sr. No.</label>
                <input
                  className="cms-input"
                  value={form.mouseSr}
                  onChange={(e) => updateField('mouseSr', e.target.value)}
                  placeholder="e.g. MS-LOGI-88210"
                />
              </div>

              <div className="form-field-row">
                <label className="cms-label">HDD &amp; RAM (Configuration)</label>
                <input
                  className="cms-input"
                  value={form.hddRam}
                  onChange={(e) => updateField('hddRam', e.target.value)}
                  placeholder="e.g. 1TB SSD / 16GB RAM"
                />
              </div>

              <div className="form-field-row">
                <label className="cms-label">Monitor Sr.No.</label>
                <input
                  className="cms-input"
                  value={form.monitorSr}
                  onChange={(e) => updateField('monitorSr', e.target.value)}
                  placeholder="e.g. MON-DELL-772"
                />
              </div>

              <div className="form-field-row">
                <label className="cms-label">CPU Sr. No.</label>
                <input
                  className="cms-input"
                  value={form.cpuSr}
                  onChange={(e) => updateField('cpuSr', e.target.value)}
                  placeholder="e.g. CPU-HP-5041"
                />
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 26,
              paddingTop: 18,
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
            <button type="submit" disabled={submitting} className="cms-btn cms-btn-primary">
              <CheckCircle2 size={16} />
              <span>{submitting ? 'SAVING...' : 'SUBMIT'}</span>
            </button>
            <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRecords((v) => !v)}
              className="cms-btn cms-btn-secondary"
            >
              <Eye size={16} />
              <span>{showRecords ? 'Hide' : 'Show'}</span>
            </button>
          </div>
        </form>
      )}

      {showRecords && (
        <div className="glass-card" style={{ marginTop: canCreate ? 20 : 0, padding: 22 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Monitor size={18} style={{ color: 'var(--accent-primary)' }} />
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Allocated Desktop Records</h2>
            </div>
            {!canCreate && (
              <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
                <ArrowLeft size={16} />
                <span>Back</span>
              </button>
            )}
          </div>
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>User 1</th>
                  <th>User 2</th>
                  <th>CPU Sr. No.</th>
                  <th>Monitor Sr. No.</th>
                  <th>HDD &amp; RAM</th>
                  <th>Keyboard / Mouse</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      No desktop allocations found.
                    </td>
                  </tr>
                ) : (
                  records.map((rec) => (
                    <tr key={rec.id}>
                      <td>{rec.date}</td>
                      <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{rec.user1}</td>
                      <td>{rec.user2 || '—'}</td>
                      <td>{rec.cpuSr}</td>
                      <td>{rec.monitorSr}</td>
                      <td>{rec.hddRam || '—'}</td>
                      <td>
                        {rec.keyboardSr || '—'} / {rec.mouseSr || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
