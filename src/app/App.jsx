import { Suspense } from 'react';
import { Routes } from 'react-router-dom';
import Loader from '@/components/ui/Loader';
import { publicRoutes } from '@/routes/publicRoutes';
import { portalRoutes } from '@/routes/portalRoutes';
import { sponsorRoutes } from '@/routes/sponsorRoutes';
import { adminRoutes } from '@/routes/adminRoutes';

export default function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {portalRoutes}
        {sponsorRoutes}
        {adminRoutes}
        {publicRoutes}
      </Routes>
    </Suspense>
  );
}
