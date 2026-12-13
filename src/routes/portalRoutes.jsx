import { lazy } from 'react';
import { Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import PortalLayout from '@/layouts/PortalLayout';
import { ROLES } from '@/config/roles';

const PortalHomePage = lazy(() => import('@/features/portal/pages/PortalHomePage'));
const MyProfilePage = lazy(() => import('@/features/portal/pages/MyProfilePage'));
const MyProjectsPage = lazy(() => import('@/features/portal/pages/MyProjectsPage'));
const AnnouncementsPage = lazy(() => import('@/features/portal/pages/AnnouncementsPage'));
const EventsPage = lazy(() => import('@/features/portal/pages/EventsPage'));
const MyDepartmentPage = lazy(() => import('@/features/portal/pages/MyDepartmentPage'));

export const portalRoutes = (
  <Route path="portal" element={<ProtectedRoute roles={[ROLES.MEMBER, ROLES.DEPARTMENT_HEAD, ROLES.ADMIN]} />}>
    <Route element={<PortalLayout />}>
      <Route index element={<PortalHomePage />} />
      <Route path="profile" element={<MyProfilePage />} />
      <Route path="projects" element={<MyProjectsPage />} />
      <Route path="announcements" element={<AnnouncementsPage />} />
      <Route path="events" element={<EventsPage />} />
      <Route element={<ProtectedRoute roles={[ROLES.DEPARTMENT_HEAD, ROLES.ADMIN]} />}>
        <Route path="department" element={<MyDepartmentPage />} />
      </Route>
    </Route>
  </Route>
);
