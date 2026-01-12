/**
 * App Component
 * Main application with routing
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/login.page';
import { ForgotPasswordPage } from './pages/forgot-password.page';
import { ResetPasswordPage } from './pages/reset-password.page';
import { ActivateInvitePage } from './pages/activate-invite.page';
import { DashboardPage } from './pages/dashboard.page';
import { InstancesPage } from './pages/instances.page';
import { BankCoursePage } from './pages/bank-course.page';
import { ManageTeachingMaterialsPage } from './pages/courses/manage-teaching-materials.page';
import { MonitorPage } from './pages/monitor.page';
import { AccessControlPage } from './pages/access-control.page';
import { InvitesPage } from './pages/invites.page';
import { ProfilePage } from './pages/profile.page';
import { NotificationsPage } from './pages/notifications.page';
import { ProtectedRoute } from './components/common/protected-route';
import { MainLayout } from './components/layout/main-layout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/activate-invite" element={<ActivateInvitePage />} />

        {/* Protected Routes with Main Layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/instances" element={<InstancesPage />} />
            <Route path="/bank-course" element={<BankCoursePage />} />
            <Route path="/courses/:id/teaching-materials" element={<ManageTeachingMaterialsPage />} />
            <Route path="/monitor" element={<MonitorPage />} />
            <Route path="/access-control" element={<AccessControlPage />} />
            <Route path="/invites" element={<InvitesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>
        </Route>

        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* 404 - Redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
