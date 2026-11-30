import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import { getDefaultRouteForRole } from '@/services/authService';

import { LandingPage } from '@/pages/landing/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';

import { WorkerDashboard } from '@/pages/worker/WorkerDashboard';
import { WorkerProfilePage } from '@/pages/worker/WorkerProfilePage';
import { ExperienceDeclarationPage } from '@/pages/worker/ExperienceDeclarationPage';
import { AISkillMappingPage } from '@/pages/worker/AISkillMappingPage';
import { EvidenceUploadPage } from '@/pages/worker/EvidenceUploadPage';
import { PracticalAssessmentPage } from '@/pages/worker/PracticalAssessmentPage';
import { CompetencyReportPage } from '@/pages/worker/CompetencyReportPage';

import { AssessorDashboard } from '@/pages/assessor/AssessorDashboard';
import { AssessorEvaluatePage } from '@/pages/assessor/AssessorEvaluatePage';
import { AssessorSectionPage } from '@/pages/assessor/AssessorViewsPage';

import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminSectionPage } from '@/pages/admin/AdminManagementPages';

import { NotificationsPage } from '@/pages/common/NotificationsPage';
import { SettingsPage } from '@/pages/common/SettingsPage';

const RequireRole: React.FC<{ role: UserRole; children: React.ReactNode }> = ({ role, children }) => {
  const { state } = useApp();
  if (!state.currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (state.currentUser.role !== role) {
    return <Navigate to={getDefaultRouteForRole(state.currentUser.role)} replace />;
  }
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Worker Routes */}
      <Route
        path="/worker/dashboard"
        element={<RequireRole role="worker"><WorkerDashboard /></RequireRole>}
      />
      <Route
        path="/worker/profile"
        element={<RequireRole role="worker"><WorkerProfilePage /></RequireRole>}
      />
      <Route
        path="/worker/experience"
        element={<RequireRole role="worker"><ExperienceDeclarationPage /></RequireRole>}
      />
      <Route
        path="/worker/ai-mapping"
        element={<RequireRole role="worker"><AISkillMappingPage /></RequireRole>}
      />
      <Route
        path="/worker/assessment"
        element={<RequireRole role="worker"><PracticalAssessmentPage /></RequireRole>}
      />
      <Route
        path="/worker/evidence"
        element={<RequireRole role="worker"><EvidenceUploadPage /></RequireRole>}
      />
      <Route
        path="/worker/report"
        element={<RequireRole role="worker"><CompetencyReportPage /></RequireRole>}
      />
      <Route
        path="/worker/notifications"
        element={<RequireRole role="worker"><NotificationsPage /></RequireRole>}
      />
      <Route
        path="/worker/settings"
        element={<RequireRole role="worker"><SettingsPage /></RequireRole>}
      />

      {/* Assessor Routes */}
      <Route
        path="/assessor/dashboard"
        element={<RequireRole role="assessor"><AssessorDashboard /></RequireRole>}
      />
      <Route
        path="/assessor/candidates"
        element={<RequireRole role="assessor"><AssessorSectionPage section="candidates" /></RequireRole>}
      />
      <Route
        path="/assessor/queue"
        element={<RequireRole role="assessor"><AssessorSectionPage section="queue" /></RequireRole>}
      />
      <Route
        path="/assessor/verification"
        element={<RequireRole role="assessor"><AssessorSectionPage section="verification" /></RequireRole>}
      />
      <Route
        path="/assessor/evaluate/:id"
        element={<RequireRole role="assessor"><AssessorEvaluatePage /></RequireRole>}
      />
      <Route
        path="/assessor/evidence"
        element={<RequireRole role="assessor"><AssessorSectionPage section="evidence" /></RequireRole>}
      />
      <Route
        path="/assessor/reports"
        element={<RequireRole role="assessor"><AssessorSectionPage section="reports" /></RequireRole>}
      />
      <Route
        path="/assessor/schedule"
        element={<RequireRole role="assessor"><AssessorSectionPage section="schedule" /></RequireRole>}
      />
      <Route
        path="/assessor/settings"
        element={<RequireRole role="assessor"><SettingsPage /></RequireRole>}
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={<RequireRole role="admin"><AdminDashboard /></RequireRole>}
      />
      <Route
        path="/admin/workers"
        element={<RequireRole role="admin"><AdminSectionPage section="workers" /></RequireRole>}
      />
      <Route
        path="/admin/assessors"
        element={<RequireRole role="admin"><AdminSectionPage section="assessors" /></RequireRole>}
      />
      <Route
        path="/admin/trades"
        element={<RequireRole role="admin"><AdminSectionPage section="trades" /></RequireRole>}
      />
      <Route
        path="/admin/qualifications"
        element={<RequireRole role="admin"><AdminSectionPage section="qualifications" /></RequireRole>}
      />
      <Route
        path="/admin/assessments"
        element={<RequireRole role="admin"><AdminSectionPage section="assessments" /></RequireRole>}
      />
      <Route
        path="/admin/reports"
        element={<RequireRole role="admin"><AdminSectionPage section="reports" /></RequireRole>}
      />
      <Route
        path="/admin/analytics"
        element={<RequireRole role="admin"><AdminSectionPage section="analytics" /></RequireRole>}
      />
      <Route
        path="/admin/settings"
        element={<RequireRole role="admin"><SettingsPage /></RequireRole>}
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
