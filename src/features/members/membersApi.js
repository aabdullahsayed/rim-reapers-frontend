import { api } from '@/api/client';
import { createResource } from '@/api/createResource';

export const membersApi = {
  ...createResource('/members'),
  me: () => api.get('/members/me'),
  updateMe: (data) => api.put('/members/me', data),
};
