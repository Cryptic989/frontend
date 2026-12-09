import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, PlusCircle, Search } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import { materialsApi, studentsApi } from '../api/client';

export default function CourseMaterialPage({ userSession, onBack, onNotify }) {
  const canManage = ['HOS', 'PL', 'FACULTY', 'FS OFFICE', 'ELEARNING', 'REGISTRAR OFFICE'].includes(
    userSession.type
  );

  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [issueForm, setIssueForm] = useState({
    rollNo: '265002038',
    titleAuthor: '',
    issuedBy: userSession.name || 'School of IT Resource Desk',
  });

  const loadMaterials = async () => {
    setLoading(true);
    try {
      const res = await materialsApi.list();
      setItems(res.data || []);
    } catch (err) {
      onNotify?.(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
    if (canManage) {
      studentsApi
        .list()
        .then((res) => setStudents(res.data || []))
        .catch(() => {});
    }
  }, []);

  const handleIssue = async (e) => {
    e.preventDefault();
    if (!issueForm.titleAuthor.trim() || !issueForm.rollNo.trim()) {
      onNotify?.('Please enter Roll No and Book/Manual Title.');
      return;
    }
    try {
      const res = await materialsApi.issue(issueForm);
      onNotify?.(res.message);
      setIssueForm({ ...issueForm, titleAuthor: '' });
      setShowIssueForm(false);
      loadMaterials();
    } catch (err) {
      onNotify?.(err.message);
    }
  };

  const handleMarkReturned = async (id) => {
    try {
      const res = await materialsApi.markReturned(id);
      onNotify?.(res.message);
      setItems((prev) => prev.map((row) => (row.id === id ? res.data : row)));
    } catch (err) {
      onNotify?.(err.message);
    }
  };

  const filtered = items.filter(
    (item) =>
      item.rollNo.toLowerCase().includes(search.toLowerCase()) ||
      item.titleAuthor.toLowerCase().includes(search.toLowerCase()) ||
      item.issuedBy.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="cms-page-container">
      <div className="cms-page-header">
        <CdacEmblem />
        <h1 className="cms-page-title" style={{ textTransform: 'none' }}>
          Course Material Information
        </h1>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            {canManage && (
              <button
                type="button"
                onClick={() => setShowIssueForm((v) => !v)}
                className="cms-btn cms-btn-primary"
              >
                <PlusCircle size={16} />
                <span>{showIssueForm ? 'Close Issue Form' : 'Issue Material'}</span>
              </button>
            )}
          </div>

          <div style={{ position: 'relative', minWidth: 260, flex: '0 1 340px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="cms-input"
              placeholder="Filter by Roll No, Title, or Issued By..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 36 }}
            />
          </div>
        </div>

        {showIssueForm && canManage && (
          <form
            onSubmit={handleIssue}
            style={{
              padding: 16,
              borderRadius: 12,
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-strong)',
              marginBottom: 18,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 12,
              alignItems: 'end',
            }}
          >
            <div>
              <label className="cms-label">Student Roll No</label>
              {students.length > 0 ? (
                <select
                  className="cms-select"
                  value={issueForm.rollNo}
                  onChange={(e) => setIssueForm({ ...issueForm, rollNo: e.target.value })}
                >
                  {students.map((s) => (
                    <option key={s.rollNumber} value={s.rollNumber}>
                      {s.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className="cms-input"
                  value={issueForm.rollNo}
                  onChange={(e) => setIssueForm({ ...issueForm, rollNo: e.target.value })}
                />
              )}
            </div>
            <div>
              <label className="cms-label">Title &amp; Author *</label>
              <input
                className="cms-input"
                value={issueForm.titleAuthor}
                onChange={(e) => setIssueForm({ ...issueForm, titleAuthor: e.target.value })}
                placeholder="Book / Lab Manual Title — Author"
              />
            </div>
            <div>
              <label className="cms-label">Issued By *</label>
              <input
                className="cms-input"
                value={issueForm.issuedBy}
                onChange={(e) => setIssueForm({ ...issueForm, issuedBy: e.target.value })}
              />
            </div>
            <button type="submit" className="cms-btn cms-btn-primary">
              <CheckCircle2 size={16} />
              <span>Issue Book</span>
            </button>
          </form>
        )}

        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Title &amp; Author Name</th>
                <th>Date Of Issued</th>
                <th>Issued By</th>
                <th>Status</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={canManage ? 6 : 5} style={{ textAlign: 'center', padding: 28 }}>
                    Loading course material records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 6 : 5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    No course material records match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{row.rollNo}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <BookOpen size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                        <span>{row.titleAuthor}</span>
                      </div>
                    </td>
                    <td>{row.dateIssued}</td>
                    <td>{row.issuedBy}</td>
                    <td>
                      <span
                        className={`badge ${
                          row.status === 'Issued' ? 'badge-info' : 'badge-success'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    {canManage && (
                      <td>
                        {row.status === 'Issued' ? (
                          <button
                            type="button"
                            className="cms-btn cms-btn-secondary"
                            style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                            onClick={() => handleMarkReturned(row.id)}
                          >
                            Mark Returned
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {row.returnedDate || 'Returned'}
                          </span>
                        )}
                      </td>
                    )}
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
