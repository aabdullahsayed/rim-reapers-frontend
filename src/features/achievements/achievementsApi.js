import { api } from '@/api/client';
import { createResource } from '@/api/createResource';

export const achievementsApi = {
  ...createResource('/achievements'),
  approve: (id) => api.patch(`/achievements/${id}/approve`),
};
