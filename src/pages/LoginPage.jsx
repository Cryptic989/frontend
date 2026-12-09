import React, { useEffect, useState } from 'react';
import {
  Award,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mouse,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CdacBanner } from '../components/CdacBranding';
import ThemeToggle from '../components/ThemeToggle';
import { CDAC_COURSES, LOGIN_TYPES } from '../data/mockData';
import { authApi, coursesApi, registrationsApi } from '../api/client';

export default function LoginPage({ onLogin, onNotify }) {
  const [user, setUser] = useState('265002038');
  const [password, setPassword] = useState('cdac@2026');
  const [type, setType] = useState('STUDENT');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [courses, setCourses] = useState(CDAC_COURSES);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [regModal, setRegModal] = useState(null); // 'student' | 'employee' | null
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    courseOrDept: 'PGCPAC',
    rollOrEmpId: '',
    password: '',
  });

  useEffect(() => {
    coursesApi
      .list()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setCourses(res.data);
        }
      })
      .catch(() => {
        // Keep static fallback list if backend is warming up
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user.trim() || !password.trim()) {
      onNotify('Please enter both User ID and Password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authApi.login({
        userId: user.trim(),
        password,
        type,
      });
      await onLogin(res.data.token, res.data.user);
    } catch (err) {
      onNotify(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const openRegModal = (mode) => {
    setRegModal(mode);
    setRegForm({
      fullName: '',
      email: '',
      mobile: '',
      courseOrDept: mode === 'student' ? 'PGCPAC' : 'FACULTY',
      rollOrEmpId: '',
      password: '',
    });
  };

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    if (!regForm.fullName.trim() || !regForm.email.trim() || !regForm.rollOrEmpId.trim()) {
      onNotify('Please fill in Full Name, ID, and Email Address.');
      return;
    }
    if (regForm.password && regForm.password.length < 6) {
      onNotify('Password must be at least 6 characters.');
      return;
    }
    const chosenPwd = regForm.password || 'cdac@2026';
    setRegSubmitting(true);
    try {
      const res = await registrationsApi.submit({
        regType: regModal,
        fullName: regForm.fullName.trim(),
        rollOrEmpId: regForm.rollOrEmpId.trim(),
        email: regForm.email.trim(),
        mobile: regForm.mobile.trim(),
        courseOrDept: regForm.courseOrDept,
        password: chosenPwd,
      });
      setUser(regForm.rollOrEmpId.trim());
      setPassword(chosenPwd);
      setType(regModal === 'student' ? 'STUDENT' : regForm.courseOrDept);
      onNotify(res.message);
      setRegModal(null);
    } catch (err) {
      onNotify(err.message || 'Could not submit registration.');
    } finally {
      setRegSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <CdacBanner
        rightSlot={
          <>
            <span
              style={{
                fontWeight: 800,
                fontSize: '0.92rem',
                letterSpacing: '0.06em',
                color: '#e0f2fe',
              }}
            >
              WELCOME TO CDAC, NOIDA.
            </span>
            <ThemeToggle />
          </>
        }
      />

      <main
        style={{
          flex: 1,
          maxWidth: 1300,
          width: '100%',
          margin: '0 auto',
          padding: '28px 20px 36px',
          display: 'grid',
          gridTemplateColumns: 'minmax(230px, 1fr) minmax(320px, 470px) minmax(200px, 260px)',
          gap: 28,
          alignItems: 'center',
        }}
        className="login-layout-grid"
      >
        {/* Left Brand & Registration Column */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            className="glass-card"
            style={{
              padding: '28px 24px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 12px',
                borderRadius: 999,
                background: 'rgba(29, 78, 216, 0.1)',
                color: 'var(--text-heading-blue)',
                fontSize: '0.74rem',
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              <ShieldCheck size={14} />
              <span>ISO 9001:2008 CERTIFIED</span>
            </div>

            <h1
              style={{
                fontSize: '2rem',
                fontWeight: 900,
                letterSpacing: '0.06em',
                lineHeight: 1.1,
                background:
                  'linear-gradient(135deg, var(--text-primary) 15%, var(--accent-primary) 85%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              COURSE
            </h1>
            <div
              style={{
                fontSize: '0.96rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                color: 'var(--text-secondary)',
                marginTop: 6,
              }}
            >
              MANAGEMENT SYSTEM
            </div>

            <div
              style={{
                margin: '20px auto 10px',
                width: 72,
                height: 72,
                borderRadius: 20,
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 14px 28px rgba(37, 99, 235, 0.28)',
              }}
            >
              <Mouse size={34} />
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 8,
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
              }}
            >
              <Award size={15} />
              <span>Academic &amp; Resource Portal</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              onClick={() => openRegModal('employee')}
              className="cms-btn cms-btn-gold"
              style={{ justifyContent: 'flex-start', padding: '12px 16px', fontSize: '0.9rem' }}
            >
              <Users size={17} />
              <span>New Employee Reg.</span>
            </button>
            <button
              type="button"
              onClick={() => openRegModal('student')}
              className="cms-btn cms-btn-gold"
              style={{ justifyContent: 'flex-start', padding: '12px 16px', fontSize: '0.9rem' }}
            >
              <UserPlus size={17} />
              <span>New Student Reg.</span>
            </button>
          </div>
        </section>

        {/* Center Login Details Card */}
        <section>
          <div className="glass-card" style={{ padding: '28px 28px 24px', boxShadow: 'var(--shadow-lg)' }}>
            <div
              style={{
                textAlign: 'center',
                paddingBottom: 14,
                marginBottom: 20,
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <h2
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: 'var(--text-heading-blue)',
                }}
              >
                Login Details
              </h2>
              <p style={{ margin: '5px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Sign in with your C-DAC Noida portal credentials
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="cms-label" htmlFor="login-user" style={{ display: 'block', marginBottom: 6 }}>
                  User :
                </label>
                <div style={{ position: 'relative' }}>
                  <User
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
                    id="login-user"
                    type="text"
                    className="cms-input"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="Enter Roll No / Employee ID"
                    style={{ paddingLeft: 36 }}
                  />
                </div>
              </div>

              <div>
                <label className="cms-label" htmlFor="login-password" style={{ display: 'block', marginBottom: 6 }}>
                  Password :
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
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
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="cms-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    style={{ paddingLeft: 36, paddingRight: 40 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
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
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="cms-label" htmlFor="login-type" style={{ display: 'block', marginBottom: 6 }}>
                  Type :
                </label>
                <select
                  id="login-type"
                  className="cms-select"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  {LOGIN_TYPES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cms-btn cms-btn-primary"
                style={{ marginTop: 6, padding: '11px 18px' }}
              >
                <LogIn size={17} />
                <span>{submitting ? 'Signing In...' : 'Sign In to Portal'}</span>
              </button>
            </form>

            <div
              style={{
                marginTop: 18,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--bg-surface-subtle)',
                border: '1px dashed var(--border-strong)',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Sparkles size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
              <span>
                Demo Student: <strong>265002038</strong> / <strong>cdac@2026</strong> • Staff IDs: <strong>EMP-HOS-01</strong>, <strong>EMP-PLC-01</strong>, <strong>EMP-FAC-01</strong> (same password).
              </span>
            </div>

            <div
              style={{
                marginTop: 18,
                textAlign: 'center',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--text-heading-blue)',
              }}
            >
              Design &amp; Developed by School of IT, C-DAC, Noida.
            </div>
          </div>
        </section>

        {/* Right Course Badges Column */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              textAlign: 'center',
              marginBottom: 2,
            }}
          >
            PG Diploma Programmes
          </div>
          {courses.map((course) => {
            const isSelected = selectedCourse?.code === course.code;
            return (
              <button
                key={course.code}
                type="button"
                onClick={() => setSelectedCourse(isSelected ? null : course)}
                className="glass-card"
                style={{
                  padding: '11px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  borderColor: isSelected ? course.accent : 'var(--border-subtle)',
                  boxShadow: isSelected ? `0 0 0 3px ${course.accent}33` : 'var(--shadow-sm)',
                  textAlign: 'left',
                  transition: 'transform 0.18s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                }}
              >
                <span
                  style={{
                    fontWeight: 900,
                    fontSize: '1rem',
                    letterSpacing: '0.06em',
                    color: course.accent,
                  }}
                >
                  {course.code}
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                  }}
                >
                  {course.duration}
                </span>
              </button>
            );
          })}
          {selectedCourse && (
            <div
              className="glass-card"
              style={{
                padding: '10px 12px',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                borderLeft: `4px solid ${selectedCourse.accent}`,
              }}
            >
              <strong style={{ color: 'var(--text-primary)' }}>{selectedCourse.fullName}</strong>
              <div style={{ marginTop: 2, color: 'var(--text-muted)' }}>
                Batch Duration: {selectedCourse.duration} • C-DAC Noida
              </div>
            </div>
          )}
        </aside>
      </main>

      {/* Registration Modal */}
      {regModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 6, 23, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 100,
          }}
        >
          <div className="glass-card" style={{ width: '100%', maxWidth: 460, padding: 24 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
                paddingBottom: 12,
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-heading-blue)' }}>
                {regModal === 'student' ? 'New Student Registration' : 'New Employee Registration'}
              </h3>
              <button
                type="button"
                onClick={() => setRegModal(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                }}
                aria-label="Close registration modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRegistrationSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="cms-label">Full Name *</label>
                <input
                  className="cms-input"
                  value={regForm.fullName}
                  onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <label className="cms-label">
                  {regModal === 'student' ? 'Roll Number / Reg. ID *' : 'Employee ID *'}
                </label>
                <input
                  className="cms-input"
                  value={regForm.rollOrEmpId}
                  onChange={(e) => setRegForm({ ...regForm, rollOrEmpId: e.target.value })}
                  placeholder={regModal === 'student' ? 'e.g. 265002050' : 'e.g. EMP-ND-104'}
                />
              </div>
              <div>
                <label className="cms-label">Email Address *</label>
                <input
                  type="email"
                  className="cms-input"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="cms-label">Mobile Number</label>
                <input
                  className="cms-input"
                  value={regForm.mobile}
                  onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                  placeholder="10-digit mobile number"
                />
              </div>
              <div>
                <label className="cms-label">Password</label>
                <input
                  type="password"
                  className="cms-input"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  placeholder="Min 6 chars (defaults to cdac@2026)"
                />
              </div>
              <div>
                <label className="cms-label">
                  {regModal === 'student' ? 'Course' : 'Department / Role'}
                </label>
                <select
                  className="cms-select"
                  value={regForm.courseOrDept}
                  onChange={(e) => setRegForm({ ...regForm, courseOrDept: e.target.value })}
                >
                  {regModal === 'student' ? (
                    <>
                      <option value="PGCPAC">PGCPAC</option>
                      {courses.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.fullName}
                        </option>
                      ))}
                    </>
                  ) : (
                    LOGIN_TYPES.filter((r) => r !== 'STUDENT').map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setRegModal(null)}
                  className="cms-btn cms-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={regSubmitting} className="cms-btn cms-btn-primary">
                  {regSubmitting ? 'Submitting...' : 'Submit Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 960px) {
          .login-layout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
