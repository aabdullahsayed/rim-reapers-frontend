import { lazy } from 'react';
import { Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '@/layouts/DashboardLayout';
import { adminNav } from '@/config/navigation';
import { ROLES } from '@/config/roles';

const AdminHomePage = lazy(() => import('@/features/admin/pages/AdminHomePage'));
const ManageUsersPage = lazy(() => import('@/features/admin/pages/ManageUsersPage'));
const ManageMembersPage = lazy(() => import('@/features/admin/pages/ManageMembersPage'));
const ManageAlumniPage = lazy(() => import('@/features/admin/pages/ManageAlumniPage'));
const ManageDepartmentsPage = lazy(() => import('@/features/admin/pages/ManageDepartmentsPage'));
const ManageVehiclesPage = lazy(() => import('@/features/admin/pages/ManageVehiclesPage'));
const ManageRecruitmentPage = lazy(() => import('@/features/admin/pages/ManageRecruitmentPage'));
const ManageSponsorsPage = lazy(() => import('@/features/admin/pages/ManageSponsorsPage'));
const ManageCompetitionsPage = lazy(() => import('@/features/admin/pages/ManageCompetitionsPage'));
const ManageNewsPage = lazy(() => import('@/features/admin/pages/ManageNewsPage'));
const ManageAchievementsPage = lazy(() => import('@/features/admin/pages/ManageAchievementsPage'));
const ManageWorkshopsPage = lazy(() => import('@/features/admin/pages/ManageWorkshopsPage'));
const ManageFilesPage = lazy(() => import('@/features/admin/pages/ManageFilesPage'));
const ActivityLogsPage = lazy(() => import('@/features/admin/pages/ActivityLogsPage'));
const SettingsPage = lazy(() => import('@/features/admin/pages/SettingsPage'));

export const adminRoutes = (
  <Route path="admin" element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
    <Route element={<DashboardLayout title="Admin" items={adminNav} />}>
      <Route index element={<AdminHomePage />} />
      <Route path="users" element={<ManageUsersPage />} />
      <Route path="members" element={<ManageMembersPage />} />
      <Route path="alumni" element={<ManageAlumniPage />} />
      <Route path="departments" element={<ManageDepartmentsPage />} />
      <Route path="vehicles" element={<ManageVehiclesPage />} />
      <Route path="recruitment" element={<ManageRecruitmentPage />} />
      <Route path="sponsors" element={<ManageSponsorsPage />} />
      <Route path="competitions" element={<ManageCompetitionsPage />} />
      <Route path="news" element={<ManageNewsPage />} />
      <Route path="achievements" element={<ManageAchievementsPage />} />
      <Route path="workshops" element={<ManageWorkshopsPage />} />
      <Route path="files" element={<ManageFilesPage />} />
      <Route path="activity-logs" element={<ActivityLogsPage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
  </Route>
);
