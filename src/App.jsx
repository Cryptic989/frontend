import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import PortalLayout from './components/PortalLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StudentProfilePage from './pages/StudentProfilePage';
import AttendanceReportPage from './pages/AttendanceReportPage';
import CourseMaterialPage from './pages/CourseMaterialPage';
import DesktopAllocationPage from './pages/DesktopAllocationPage';
import LaptopAllocationPage from './pages/LaptopAllocationPage';
import PlacementEligibilityPage from './pages/PlacementEligibilityPage';
import FeedbackPage from './pages/FeedbackPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import SystemConfigAdminPage from './pages/SystemConfigAdminPage';
import {
  authApi,
  clearAuthSession,
  coursesApi,
  getAuthToken,
  getSavedUser,
  saveAuthSession,
  systemConfigApi,
} from './api/client';

function AppShell() {
  const [userSession, setUserSession] = useState(() => (getAuthToken() ? getSavedUser() : null));
  const [activePage, setActivePage] = useState('dashboard');
  const [currentBatch, setCurrentBatch] = useState(null);
  const [systemConfig, setSystemConfig] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshPortalMetadata = useCallback(async () => {
    try {
      const batchRes = await coursesApi.currentBatch();
      setCurrentBatch(batchRes.data);
    } catch {
      // Fallback handled in pages
    }
    if (getAuthToken()) {
      try {
        const cfgRes = await systemConfigApi.get();
        setSystemConfig(cfgRes.data);
      } catch {
        // Ignore if not authenticated yet
      }
    }
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      if (getAuthToken()) {
        try {
          const meRes = await authApi.me();
          setUserSession(meRes.data);
        } catch {
          clearAuthSession();
          setUserSession(null);
        }
      }
      await refreshPortalMetadata();
    };
    restoreSession();
  }, [refreshPortalMetadata]);

  const handleLogin = async (token, session) => {
    saveAuthSession(token, session);
    setUserSession(session);
    setActivePage('dashboard');
    notify(`Signed in as ${session.name} (${session.type})`);
    await refreshPortalMetadata();
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Stateless logout
    }
    clearAuthSession();
    setUserSession(null);
    setSystemConfig(null);
    setActivePage('dashboard');
    notify('Signed out of C-DAC Noida CMS.');
  };

  const goBack = () => setActivePage('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'profile':
        return (
          <StudentProfilePage
            userSession={userSession}
            currentBatch={currentBatch}
            systemConfig={systemConfig}
            onBack={goBack}
            onNotify={notify}
          />
        );
      case 'attendance':
        return (
          <AttendanceReportPage
            userSession={userSession}
            currentBatch={currentBatch}
            onBack={goBack}
            onNotify={notify}
          />
        );
      case 'material':
        return (
          <CourseMaterialPage
            userSession={userSession}
            onBack={goBack}
            onNotify={notify}
          />
        );
      case 'desktop':
        return (
          <DesktopAllocationPage
            userSession={userSession}
            currentBatch={currentBatch}
            onBack={goBack}
            onNotify={notify}
          />
        );
      case 'laptop':
        return (
          <LaptopAllocationPage
            userSession={userSession}
            currentBatch={currentBatch}
            onBack={goBack}
            onNotify={notify}
          />
        );
      case 'placement':
        return (
          <PlacementEligibilityPage
            userSession={userSession}
            currentBatch={currentBatch}
            onBack={goBack}
            onNotify={notify}
          />
        );
      case 'feedback':
        return (
          <FeedbackPage
            userSession={userSession}
            currentBatch={currentBatch}
            systemConfig={systemConfig}
            onBack={goBack}
            onNotify={notify}
          />
        );
      case 'password':
        return (
          <ChangePasswordPage userSession={userSession} onBack={goBack} onNotify={notify} />
        );
      case 'admin':
        return (
          <SystemConfigAdminPage
            userSession={userSession}
            systemConfig={systemConfig}
            onRefreshConfig={refreshPortalMetadata}
            onBack={goBack}
            onNotify={notify}
          />
        );
      case 'dashboard':
      default:
        return (
          <DashboardPage
            userSession={userSession}
            currentBatch={currentBatch}
            systemConfig={systemConfig}
            onNavigate={setActivePage}
          />
        );
    }
  };

  return (
    <>
      {!userSession ? (
        <LoginPage onLogin={handleLogin} onNotify={notify} />
      ) : (
        <PortalLayout
          activePage={activePage}
          onNavigate={setActivePage}
          userSession={userSession}
          onLogout={handleLogout}
        >
          {renderPage()}
        </PortalLayout>
      )}

      {toast && (
        <div className="cms-toast" role="status" aria-live="polite">
          <CheckCircle2 size={18} style={{ color: '#10b981', flexShrink: 0 }} />
          <span>{toast.message}</span>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}
