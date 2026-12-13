import { lazy } from 'react';
import { Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '@/layouts/DashboardLayout';
import { sponsorNav } from '@/config/navigation';
import { ROLES } from '@/config/roles';

const SponsorHomePage = lazy(() => import('@/features/sponsor-dashboard/pages/SponsorHomePage'));
const AgreementsPage = lazy(() => import('@/features/sponsor-dashboard/pages/AgreementsPage'));
const DeliverablesPage = lazy(() => import('@/features/sponsor-dashboard/pages/DeliverablesPage'));
const ReportsPage = lazy(() => import('@/features/sponsor-dashboard/pages/ReportsPage'));
const MediaCoveragePage = lazy(() => import('@/features/sponsor-dashboard/pages/MediaCoveragePage'));

export const sponsorRoutes = (
  <Route path="sponsor" element={<ProtectedRoute roles={[ROLES.SPONSOR, ROLES.ADMIN]} />}>
    <Route element={<DashboardLayout title="Sponsor Dashboard" items={sponsorNav} />}>
      <Route index element={<SponsorHomePage />} />
      <Route path="agreements" element={<AgreementsPage />} />
      <Route path="deliverables" element={<DeliverablesPage />} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="media" element={<MediaCoveragePage />} />
    </Route>
  </Route>
);
