import React, { useEffect, useState } from 'react';
import { ArrowLeft, CalendarCheck, Eye, PlusCircle } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import { DEFAULT_COURSE_META } from '../data/mockData';
import { attendanceApi, studentsApi } from '../api/client';

export default function AttendanceReportPage({ userSession, currentBatch, onBack, onNotify }) {
  const isStudent = userSession.type === 'STUDENT';
  const canEdit = ['HOS', 'PL', 'FACULTY', 'REGISTRAR OFFICE'].includes(userSession.type);
  const batch = currentBatch || DEFAULT_COURSE_META;

  const [students, setStudents] = useState([]);
  const [selectedRoll, setSelectedRoll] = useState(isStudent ? userSession.userId : '265002038');
  const [months, setMonths] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [shownMonth, setShownMonth] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editForm, setEditForm] = useState({
    monthKey: '2026-12',
    monthLabel: 'December 2026',
    workingDays: '22',
    present: '20',
    late: '0',
    remarks: 'Regular',
  });

  const loadAttendance = async (roll) => {
    setLoading(true);
    try {
      const res = await attendanceApi.list(roll);
      const list = res.data || [];
      setMonths(list);
      if (list.length > 0) {
        const nextVal = list[0].value;
        setSelectedMonth(nextVal);
        setShownMonth(list[0]);
      } else {
        setSelectedMonth('');
        setShownMonth(null);
      }
    } catch (err) {
      onNotify(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isStudent) {
      studentsApi
        .list()
        .then((res) => setStudents(res.data || []))
        .catch(() => {});
    }
  }, [isStudent]);

  useEffect(() => {
    loadAttendance(selectedRoll);
  }, [selectedRoll]);

  const handleShow = () => {
    if (!selectedMonth) {
      onNotify('Please select a month to view attendance.');
      return;
    }
    const found = months.find((m) => m.value === selectedMonth);
    setShownMonth(found || null);
  };

  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    try {
      const res = await attendanceApi.upsert({
        rollNo: selectedRoll,
        monthKey: editForm.monthKey,
        monthLabel: editForm.monthLabel,
        workingDays: Number(editForm.workingDays),
        present: Number(editForm.present),
        late: Number(editForm.late),
        remarks: editForm.remarks,
      });
      onNotify(res.message);
      await loadAttendance(selectedRoll);
      setSelectedMonth(editForm.monthKey);
      setShownMonth(res.data);
    } catch (err) {
      onNotify(err.message);
    }
  };

  const percentage = shownMonth
    ? shownMonth.percentage ?? Math.round((shownMonth.present / shownMonth.workingDays) * 100)
    : 0;

  return (
    <div className="cms-page-container">
      <div className="cms-page-header">
        <CdacEmblem />
        <h1 className="cms-page-title" style={{ textTransform: 'none' }}>
          STUDENT&apos;s ATTENDANCE REPORT
        </h1>
      </div>

      <div className="glass-card" style={{ maxWidth: 880, margin: '0 auto', padding: 24 }}>
        <div className="cms-table-wrap" style={{ marginBottom: 18 }}>
          <table className="cms-table">
            <tbody>
              <tr>
                <td style={{ fontWeight: 700, width: 150, background: 'var(--bg-surface-subtle)' }}>
                  Course ID
                </td>
                <td>
                  <input className="cms-input readonly-tone" value={batch.courseId} readOnly />
                </td>
                <td style={{ fontWeight: 700, width: 130, background: 'var(--bg-surface-subtle)' }}>
                  Course Name
                </td>
                <td>
                  <input className="cms-input readonly-tone" value={batch.courseName} readOnly />
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700, background: 'var(--bg-surface-subtle)' }}>
                  Batch Name
                </td>
                <td>
                  <input
                    className="cms-input readonly-tone"
                    value={batch.batchName}
                    readOnly
                    style={{ maxWidth: 160 }}
                  />
                </td>
                <td style={{ fontWeight: 700, background: 'var(--bg-surface-subtle)' }}>
                  {isStudent ? 'Roll No' : 'Student'}
                </td>
                <td>
                  {isStudent ? (
                    <input className="cms-input readonly-tone" value={selectedRoll} readOnly />
                  ) : (
                    <select
                      className="cms-select"
                      value={selectedRoll}
                      onChange={(e) => setSelectedRoll(e.target.value)}
                    >
                      {students.map((s) => (
                        <option key={s.rollNumber} value={s.rollNumber}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700, background: 'var(--bg-surface-subtle)' }}>
                  Select Month
                </td>
                <td>
                  <select
                    className="cms-select"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    style={{ maxWidth: 230 }}
                  >
                    <option value="">-- Select Month --</option>
                    {months.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <button type="button" onClick={handleShow} className="cms-btn cms-btn-primary">
                    <Eye size={15} />
                    <span>Show</span>
                  </button>
                </td>
                <td>
                  <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
                    <ArrowLeft size={15} />
                    <span>Back</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
            Loading attendance records...
          </div>
        ) : shownMonth ? (
          <div
            style={{
              padding: 20,
              borderRadius: 12,
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-strong)',
            }}
          >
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
                <CalendarCheck size={20} style={{ color: 'var(--accent-primary)' }} />
                <div>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                    {shownMonth.label} — Attendance Summary
                  </h2>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Roll No: {shownMonth.rollNo} • {shownMonth.studentName}
                  </div>
                </div>
              </div>
              <span className={`badge ${percentage >= 75 ? 'badge-success' : 'badge-warning'}`}>
                {percentage}% Attendance
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: 12,
              }}
            >
              <div className="glass-card" style={{ padding: 14 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Working Days
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 4 }}>
                  {shownMonth.workingDays}
                </div>
              </div>
              <div className="glass-card" style={{ padding: 14 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Days Present
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 4, color: '#10b981' }}>
                  {shownMonth.present}
                </div>
              </div>
              <div className="glass-card" style={{ padding: 14 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Absent / Leave
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 4, color: '#f59e0b' }}>
                  {shownMonth.absent ?? shownMonth.workingDays - shownMonth.present}
                </div>
              </div>
              <div className="glass-card" style={{ padding: 14 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Late Marks
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 4 }}>
                  {shownMonth.late}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>
            No attendance entries recorded yet for this student.
          </div>
        )}

        {canEdit && (
          <form
            onSubmit={handleSaveAttendance}
            style={{
              marginTop: 22,
              padding: 18,
              borderRadius: 12,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface-solid)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <PlusCircle size={17} style={{ color: 'var(--accent-primary)' }} />
              <h3 style={{ fontSize: '0.96rem', fontWeight: 800 }}>
                Mark / Update Monthly Attendance ({selectedRoll})
              </h3>
            </div>
            <div className="form-grid-2" style={{ gap: 12 }}>
              <div className="form-field-row">
                <label className="cms-label">Month (YYYY-MM)</label>
                <input
                  className="cms-input"
                  value={editForm.monthKey}
                  onChange={(e) => setEditForm({ ...editForm, monthKey: e.target.value })}
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Month Label</label>
                <input
                  className="cms-input"
                  value={editForm.monthLabel}
                  onChange={(e) => setEditForm({ ...editForm, monthLabel: e.target.value })}
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Working Days</label>
                <input
                  type="number"
                  className="cms-input"
                  value={editForm.workingDays}
                  onChange={(e) => setEditForm({ ...editForm, workingDays: e.target.value })}
                />
              </div>
              <div className="form-field-row">
                <label className="cms-label">Present / Late</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="number"
                    className="cms-input"
                    value={editForm.present}
                    onChange={(e) => setEditForm({ ...editForm, present: e.target.value })}
                    title="Present days"
                  />
                  <input
                    type="number"
                    className="cms-input"
                    value={editForm.late}
                    onChange={(e) => setEditForm({ ...editForm, late: e.target.value })}
                    title="Late marks"
                  />
                </div>
              </div>
            </div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="cms-btn cms-btn-primary">
                Save Attendance Record
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
