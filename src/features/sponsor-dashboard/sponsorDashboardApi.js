import { api } from '@/api/client';
import { createResource } from '@/api/createResource';

export const sponsorDashboardApi = {
  ...createResource('/sponsorship-agreements'),
  myDashboard: () => api.get('/sponsor-dashboard/me'),
};
