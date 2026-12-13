import { api } from '@/api/client';
import { createResource } from '@/api/createResource';

export const competitionsApi = {
  ...createResource('/competitions'),
  current: () => api.get('/competitions/current'),
};
