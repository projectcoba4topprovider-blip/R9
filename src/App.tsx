import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LayoutShell } from './components/LayoutShell';
import { PortalProvider, usePortal } from './context/PortalContext';
import { CrossLabAuditLogPage } from './pages/CrossLabAuditLogPage';
import { CrossLabSearchPage } from './pages/CrossLabSearchPage';
import { CrossLabViewerPage } from './pages/CrossLabViewerPage';
import { CriticalLabSopPage } from './pages/CriticalLabSopPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { HospitalBenchmarkPage } from './pages/HospitalBenchmarkPage';
import { LoginPage } from './pages/LoginPage';
import { QuotaSettingsPage } from './pages/QuotaSettingsPage';
import { SlaSettingsPage } from './pages/SlaSettingsPage';
import { UserManagementPage } from './pages/UserManagementPage';

function ProtectedRoute({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const { isAuthenticated, canAccessRoute } = usePortal();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!canAccessRoute(path)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated } = usePortal();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />

      <Route
        element={
          isAuthenticated ? <LayoutShell /> : <Navigate to="/login" replace />
        }
      >
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute path="/dashboard">
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/benchmark"
          element={
            <ProtectedRoute path="/benchmark">
              <HospitalBenchmarkPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute path="/history">
              <HistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings/quota"
          element={
            <ProtectedRoute path="/settings/quota">
              <QuotaSettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings/sla"
          element={
            <ProtectedRoute path="/settings/sla">
              <SlaSettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings/users"
          element={
            <ProtectedRoute path="/settings/users">
              <UserManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cross-lab/search"
          element={
            <ProtectedRoute path="/cross-lab/search">
              <CrossLabSearchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cross-lab/viewer"
          element={
            <ProtectedRoute path="/cross-lab/viewer">
              <CrossLabViewerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cross-lab/critical-values"
          element={
            <ProtectedRoute path="/cross-lab/critical-values">
              <CriticalLabSopPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cross-lab/audit-log"
          element={
            <ProtectedRoute path="/cross-lab/audit-log">
              <CrossLabAuditLogPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  );
}

export function App() {
  return (
    <PortalProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </PortalProvider>
  );
}

export default App;
