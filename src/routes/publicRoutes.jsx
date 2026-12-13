import { lazy } from 'react';
import { Route } from 'react-router-dom';
import PublicLayout from '@/layouts/PublicLayout';

const HomePage = lazy(() => import('@/features/home/pages/HomePage'));
const AboutPage = lazy(() => import('@/features/about/pages/AboutPage'));
const EngineeringPage = lazy(() => import('@/features/engineering/pages/EngineeringPage'));
const VehicleDetailPage = lazy(() => import('@/features/engineering/pages/VehicleDetailPage'));
const TeamPage = lazy(() => import('@/features/members/pages/TeamPage'));
const MemberProfilePage = lazy(() => import('@/features/members/pages/MemberProfilePage'));
const AlumniPage = lazy(() => import('@/features/alumni/pages/AlumniPage'));
const AchievementsPage = lazy(() => import('@/features/achievements/pages/AchievementsPage'));
const CompetitionPage = lazy(() => import('@/features/competition/pages/CompetitionPage'));
const NewsPage = lazy(() => import('@/features/news/pages/NewsPage'));
const NewsDetailPage = lazy(() => import('@/features/news/pages/NewsDetailPage'));
const SponsorsPage = lazy(() => import('@/features/sponsors/pages/SponsorsPage'));
const RecruitmentPage = lazy(() => import('@/features/recruitment/pages/RecruitmentPage'));
const ApplyPage = lazy(() => import('@/features/recruitment/pages/ApplyPage'));
const TrackApplicationPage = lazy(() => import('@/features/recruitment/pages/TrackApplicationPage'));
const WorkshopsPage = lazy(() => import('@/features/workshops/pages/WorkshopsPage'));
const WorkshopDetailPage = lazy(() => import('@/features/workshops/pages/WorkshopDetailPage'));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const NotFoundPage = lazy(() => import('@/features/errors/pages/NotFoundPage'));
const UnauthorizedPage = lazy(() => import('@/features/errors/pages/UnauthorizedPage'));

export const publicRoutes = (
  <Route element={<PublicLayout />}>
    <Route index element={<HomePage />} />
    <Route path="about" element={<AboutPage />} />
    <Route path="engineering" element={<EngineeringPage />} />
    <Route path="engineering/:vehicleId" element={<VehicleDetailPage />} />
    <Route path="team" element={<TeamPage />} />
    <Route path="team/:memberId" element={<MemberProfilePage />} />
    <Route path="alumni" element={<AlumniPage />} />
    <Route path="achievements" element={<AchievementsPage />} />
    <Route path="competition" element={<CompetitionPage />} />
    <Route path="news" element={<NewsPage />} />
    <Route path="news/:newsId" element={<NewsDetailPage />} />
    <Route path="sponsors" element={<SponsorsPage />} />
    <Route path="recruitment" element={<RecruitmentPage />} />
    <Route path="recruitment/apply" element={<ApplyPage />} />
    <Route path="recruitment/track" element={<TrackApplicationPage />} />
    <Route path="workshops" element={<WorkshopsPage />} />
    <Route path="workshops/:workshopId" element={<WorkshopDetailPage />} />
    <Route path="login" element={<LoginPage />} />
    <Route path="unauthorized" element={<UnauthorizedPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
);
