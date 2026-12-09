import React, { useEffect, useState } from 'react';
import { ArrowLeft, BarChart3, CheckCircle2, MessageSquareHeart } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import {
  DEFAULT_COURSE_META,
  FEEDBACK_QUESTIONS,
  FEEDBACK_WEIGHTAGES,
} from '../data/mockData';
import { feedbackApi } from '../api/client';

export default function FeedbackPage({ userSession, currentBatch, systemConfig, onBack, onNotify }) {
  const isStudent = userSession.type === 'STUDENT';
  const batch = currentBatch || DEFAULT_COURSE_META;
  const feedbackAllowed = !isStudent || (systemConfig ? systemConfig.studentFeedbackEnabled : true);

  const [ratings, setRatings] = useState({
    q1: '5',
    q2: '5',
    q3: '5',
    q4: '5',
    q5: '5',
    q6: '5',
  });
  const [summary, setSummary] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    feedbackApi
      .summary()
      .then((res) => {
        setSummary(res.data);
        if (res.data?.mySubmission) {
          const m = res.data.mySubmission;
          setRatings({
            q1: String(m.q1),
            q2: String(m.q2),
            q3: String(m.q3),
            q4: String(m.q4),
            q5: String(m.q5),
            q6: String(m.q6),
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await feedbackApi.submit({
        q1: Number(ratings.q1),
        q2: Number(ratings.q2),
        q3: Number(ratings.q3),
        q4: Number(ratings.q4),
        q5: Number(ratings.q5),
        q6: Number(ratings.q6),
      });
      onNotify(res.message);
      const sumRes = await feedbackApi.summary();
      setSummary(sumRes.data);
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageSquareHeart size={20} style={{ color: 'var(--text-heading-blue)' }} />
          <h1 className="cms-page-title" style={{ textTransform: 'none' }}>
            Campus Infrastructure Feedback
          </h1>
        </div>
      </div>

      {!isStudent && summary && summary.totalResponses > 0 && (
        <div className="glass-card" style={{ padding: 20, marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <BarChart3 size={18} style={{ color: 'var(--accent-primary)' }} />
            <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>
              Batch Feedback Analytics ({summary.totalResponses} response(s))
            </h2>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: 10,
            }}
          >
            {FEEDBACK_QUESTIONS.map((q) => (
              <div key={q.id} className="glass-card" style={{ padding: 12 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  {q.num} Avg
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                  {summary.averages?.[q.id] ?? '—'} / 5
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <form className="glass-card" style={{ padding: 24 }} onSubmit={handleSubmit}>
        <div className="cms-table-wrap" style={{ marginBottom: 18 }}>
          <table className="cms-table">
            <tbody>
              <tr>
                <td style={{ fontWeight: 700, width: 150, background: 'var(--bg-surface-subtle)' }}>
                  Course ID
                </td>
                <td colSpan={2}>
                  <input className="cms-input readonly-tone" value={batch.courseId} readOnly />
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700, background: 'var(--bg-surface-subtle)' }}>
                  Course Name
                </td>
                <td>
                  <input
                    className="cms-input readonly-tone"
                    value={batch.courseName}
                    readOnly
                    style={{ maxWidth: 320 }}
                  />
                </td>
                <td />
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
                    style={{ maxWidth: 320 }}
                  />
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>

        <div
          style={{
            fontWeight: 800,
            fontSize: '0.96rem',
            marginBottom: 12,
            color: 'var(--text-primary)',
          }}
        >
          Please indicate your response(in weightage) for the questions 1 - 6
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(200px, 270px) 1fr',
            gap: 16,
            padding: 18,
            borderRadius: 12,
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-surface-subtle)',
            marginBottom: 18,
          }}
          className="feedback-split-grid"
        >
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: '8px 18px',
                fontSize: '0.88rem',
              }}
            >
              <strong>Response</strong>
              <strong>Weightage</strong>
              {FEEDBACK_WEIGHTAGES.map((w) => (
                <React.Fragment key={w.value}>
                  <span>{w.label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{w.value}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div
            style={{
              borderLeft: '1px solid var(--border-subtle)',
              paddingLeft: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
            className="feedback-questions-col"
          >
            <strong style={{ fontSize: '0.92rem', marginBottom: 2 }}>Questions</strong>
            {FEEDBACK_QUESTIONS.map((q) => (
              <div
                key={q.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '44px 1fr',
                  gap: 8,
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{q.num}</span>
                <span>{q.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 360 }}>
            <label className="cms-label" style={{ minWidth: 50 }}>
              Name
            </label>
            <input
              className="cms-input readonly-tone"
              value={userSession.name || DEFAULT_COURSE_META.studentName}
              readOnly
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
              gap: 12,
              padding: 14,
              borderRadius: 12,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface-solid)',
            }}
          >
            {FEEDBACK_QUESTIONS.map((q, idx) => (
              <div key={q.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label className="cms-label" htmlFor={`feedback-${q.id}`}>
                  Q{idx + 1}.
                </label>
                <select
                  id={`feedback-${q.id}`}
                  className="cms-select"
                  disabled={!feedbackAllowed}
                  value={ratings[q.id]}
                  onChange={(e) => setRatings((prev) => ({ ...prev, [q.id]: e.target.value }))}
                >
                  {FEEDBACK_WEIGHTAGES.map((w) => (
                    <option key={w.value} value={String(w.value)}>
                      {w.value} — {w.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            marginTop: 22,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {feedbackAllowed && (
            <button type="submit" disabled={submitting} className="cms-btn cms-btn-primary">
              <CheckCircle2 size={16} />
              <span>{submitting ? 'Submitting...' : summary?.mySubmission ? 'Update Feedback' : 'Submit'}</span>
            </button>
          )}
          <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
        </div>
      </form>

      <style>{`
        @media (max-width: 780px) {
          .feedback-split-grid {
            grid-template-columns: 1fr !important;
          }
          .feedback-questions-col {
            border-left: none !important;
            border-top: 1px solid var(--border-subtle);
            padding-left: 0 !important;
            padding-top: 14px;
          }
        }
      `}</style>
    </div>
  );
}
