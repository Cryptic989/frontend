import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, Laptop } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import { BATCH_STUDENTS, DEFAULT_COURSE_META } from '../data/mockData';
import { coursesApi, resourcesApi } from '../api/client';

export default function LaptopAllocationPage({ userSession, currentBatch, onBack, onNotify }) {
  const canCreate = ['HOS', 'PL', 'FS OFFICE', 'ELEARNING', 'REGISTRAR OFFICE'].includes(
    userSession.type
  );
  const batch = currentBatch || DEFAULT_COURSE_META;

  const [students, setStudents] = useState(BATCH_STUDENTS);
  const [form, setForm] = useState({
    courseId: batch.courseId,
    courseName: batch.courseName,
    batchName: batch.batchName,
    date: '2026-09-02',
    userName: BATCH_STUDENTS[0],
    laptopSr: '',
    modelMake: '',
  });
  const [records, setRecords] = useState([]);
  const [showRecords, setShowRecords] = useState(!canCreate);
  const [submitting, setSubmitting] = useState(false);

  const loadLaptops = async () => {
    try {
      const res = await resourcesApi.listLaptops();
      setRecords(res.data || []);
    } catch (err) {
      onNotify(err.message);
    }
  };

  useEffect(() => {
    loadLaptops();
    if (currentBatch?.id) {
      coursesApi
        .batchStudents(currentBatch.id)
        .then((res) => {
          const labels = (res.data || []).map((s) => s.label);
          if (labels.length > 0) {
            setStudents(labels);
            setForm((prev) => ({ ...prev, userName: labels[0] }));
          }
        })
        .catch(() => {});
    }
  }, [currentBatch?.id]);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.userName || !form.laptopSr.trim()) {
      onNotify('Please select a User Name and enter Laptop Sr. No.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await resourcesApi.createLaptop({
        date: form.date,
        userName: form.userName,
        laptopSr: form.laptopSr,
        modelMake: form.modelMake,
      });
      setRecords((prev) => [res.data, ...prev]);
      setShowRecords(true);
      onNotify(res.message || 'Laptop allocation submitted successfully!');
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
        <h1 className="cms-page-title">RESOURCE ALLOCATION - LAPTOP</h1>
      </div>

      {canCreate && (
        <form className="glass-card" style={{ padding: '28px 26px' }} onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-field-row">
                <label className="cms-label">Course ID</label>
                <input className="cms-input readonly-tone" value={batch.courseId} readOnly />
              </div>

              <div className="form-field-row">
                <label className="cms-label">Batch Name</label>
                <input className="cms-input readonly-tone" value={batch.batchName} readOnly />
              </div>

              <div className="form-field-row">
                <label className="cms-label">User Name</label>
                <select
                  className="cms-select"
                  value={form.userName}
                  onChange={(e) => updateField('userName', e.target.value)}
                >
                  <option value="">-- Select Student --</option>
                  {students.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field-row align-top">
                <label className="cms-label">Laptop Sr. No.</label>
                <textarea
                  className="cms-textarea"
                  value={form.laptopSr}
                  onChange={(e) => updateField('laptopSr', e.target.value)}
                  placeholder="Enter Laptop Serial Number(s)..."
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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

              <div style={{ height: 38 }} className="desktop-spacer" />

              <div className="form-field-row align-top">
                <label className="cms-label">
                  Laptop
                  <br />
                  (Model &amp; Make)
                </label>
                <textarea
                  className="cms-textarea"
                  value={form.modelMake}
                  onChange={(e) => updateField('modelMake', e.target.value)}
                  placeholder="e.g. Dell Latitude 5440 / Intel i7 / 16GB RAM"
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
              <Laptop size={18} style={{ color: 'var(--accent-primary)' }} />
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Allocated Laptop Records</h2>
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
                  <th>User Name</th>
                  <th>Laptop Sr. No.</th>
                  <th>Laptop (Model &amp; Make)</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      No laptop allocations found.
                    </td>
                  </tr>
                ) : (
                  records.map((rec) => (
                    <tr key={rec.id}>
                      <td>{rec.date}</td>
                      <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{rec.userName}</td>
                      <td>{rec.laptopSr}</td>
                      <td>{rec.modelMake || '—'}</td>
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
