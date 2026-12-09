import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarCheck,
  KeyRound,
  Laptop,
  MessageSquareHeart,
  Monitor,
  Settings2,
  UserCircle2,
} from 'lucide-react';
import { DEFAULT_COURSE_META } from '../data/mockData';

const MODULE_CARDS = [
  {
    id: 'profile',
    title: "Student's Profile",
    description: 'Academic credentials, 10th/12th/Graduation marks, semester scores & contact info.',
    icon: UserCircle2,
    color: '#2563eb',
  },
  {
    id: 'attendance',
    title: 'Attendance Report',
    description: 'Monthly batch attendance breakdown, present days, and percentage tracking.',
    icon: CalendarCheck,
    color: '#059669',
  },
  {
    id: 'material',
    title: 'Course Material Info',
    description: 'View issued textbooks, manuals, issue dates, and issuing faculty records.',
    icon: BookOpen,
    color: '#7c3aed',
  },
  {
    id: 'desktop',
    title: 'Resource Allocation — Desktop',
    description: 'Lab desktop assignment, CPU/Monitor/Keyboard/Mouse serials & preventive maintenance.',
    icon: Monitor,
    color: '#0284c7',
  },
  {
    id: 'laptop',
    title: 'Resource Allocation — Laptop',
    description: 'Student laptop allocation, serial number tracking, and model specifications.',
    icon: Laptop,
    color: '#d97706',
  },
  {
    id: 'placement',
    title: 'Placement Eligibility',
    description: 'Company drive eligibility checks, academic cutoffs, and placement drive statuses.',
    icon: Briefcase,
    color: '#0d9488',
  },
  {
    id: 'feedback',
    title: 'Campus Feedback',
    description: 'Submit weighted ratings (1–5) on classrooms, water, canteen & campus Wi-Fi.',
    icon: MessageSquareHeart,
    color: '#e11d48',
  },
  {
    id: 'password',
    title: 'Change Password',
    description: 'Update your C-DAC portal credentials securely with BCrypt verification.',
    icon: KeyRound,
    color: '#4f46e5',
  },
  {
    id: 'admin',
    title: 'System Config & Approvals',
    description: 'Toggle student profile edit lock in student view & approve new registrations.',
    icon: Settings2,
    color: '#334155',
    roles: ['HOS', 'PL', 'REGISTRAR OFFICE'],
  },
];

export default function DashboardPage({ userSession, currentBatch, systemConfig, onNavigate }) {
  const batch = currentBatch || DEFAULT_COURSE_META;
  const visibleCards = MODULE_CARDS.filter(
    (c) => !c.roles || c.roles.includes(userSession.type)
  );

  return (
    <div className="cms-page-container">
      <div
        className="glass-card"
        style={{
          padding: '24px 28px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <span className="badge badge-info">{batch.courseId}</span>
            {userSession.type === 'STUDENT' && systemConfig && !systemConfig.studentProfileEditEnabled && (
              <span className="badge badge-warning">Student Profile Edit Locked</span>
            )}
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Welcome, {userSession.name}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Course: <strong>{batch.courseName}</strong> • Batch:{' '}
            <strong>{batch.batchName}</strong> • Duration:{' '}
            {batch.durationFrom} to {batch.durationTo}
          </p>
        </div>

        <button
          type="button"
          className="cms-btn cms-btn-primary"
          onClick={() => onNavigate('profile')}
        >
          <span>Open Student Profile</span>
          <ArrowRight size={16} />
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
          gap: 18,
        }}
      >
        {visibleCards.map((mod) => {
          const Icon = mod.icon;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onNavigate(mod.id)}
              className="glass-card"
              style={{
                padding: 22,
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
                transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.borderColor = mod.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'var(--border-subtle)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: `${mod.color}1a`,
                    color: mod.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={22} />
                </div>
                <h2 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {mod.title}
                </h2>
              </div>

              <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.5, color: 'var(--text-muted)' }}>
                {mod.description}
              </p>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: mod.color,
                }}
              >
                <span>Open Page</span>
                <ArrowRight size={14} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
