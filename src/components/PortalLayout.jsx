import React from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarCheck,
  KeyRound,
  Laptop,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  Monitor,
  Settings2,
  UserCircle2,
} from 'lucide-react';
import { CdacBanner } from './CdacBranding';
import ThemeToggle from './ThemeToggle';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: "Student's Profile", icon: UserCircle2 },
  { id: 'attendance', label: 'Attendance Report', icon: CalendarCheck },
  { id: 'material', label: 'Course Material', icon: BookOpen },
  { id: 'desktop', label: 'Desktop Allocation', icon: Monitor },
  { id: 'laptop', label: 'Laptop Allocation', icon: Laptop },
  { id: 'placement', label: 'Placement Eligibility', icon: Briefcase },
  { id: 'feedback', label: 'Campus Feedback', icon: MessageSquareHeart },
  { id: 'password', label: 'Change Password', icon: KeyRound },
  {
    id: 'admin',
    label: 'System Config',
    icon: Settings2,
    roles: ['HOS', 'PL', 'REGISTRAR OFFICE'],
  },
];

export default function PortalLayout({
  activePage,
  onNavigate,
  userSession,
  onLogout,
  children,
}) {
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(userSession.type)
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <CdacBanner
        rightSlot={
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.22)',
                fontSize: '0.8rem',
                fontWeight: 600,
              }}
            >
              <span>{userSession.name}</span>
              <span style={{ opacity: 0.65 }}>•</span>
              <span
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  padding: '2px 8px',
                  borderRadius: 999,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                }}
              >
                {userSession.type}
              </span>
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={onLogout}
              className="cms-btn"
              style={{
                background: 'rgba(239, 68, 68, 0.22)',
                color: '#ffffff',
                borderColor: 'rgba(255, 255, 255, 0.28)',
                padding: '7px 14px',
                fontSize: '0.82rem',
              }}
              title="Sign Out"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </>
        }
      />

      {/* Quick Module Navigation Strip */}
      <nav
        aria-label="Portal Navigation"
        style={{
          background: 'var(--bg-sidebar)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '10px 20px',
        }}
      >
        <div
          style={{
            maxWidth: 1320,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 2,
          }}
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '8px 13px',
                  borderRadius: 10,
                  border: active
                    ? '1px solid var(--accent-primary)'
                    : '1px solid transparent',
                  background: active
                    ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))'
                    : 'transparent',
                  color: active ? '#ffffff' : 'var(--text-secondary)',
                  fontSize: '0.82rem',
                  fontWeight: active ? 700 : 600,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  boxShadow: active ? '0 4px 14px rgba(37,99,235,0.28)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <main style={{ flex: 1 }}>{children}</main>

      <footer
        style={{
          textAlign: 'center',
          padding: '16px 20px',
          fontSize: '0.8rem',
          fontWeight: 600,
          color: 'var(--text-muted)',
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
        }}
      >
        Design &amp; Developed by School of IT, C-DAC, Noida. • Course Management System (ISO 9001:2008)
      </footer>
    </div>
  );
}
