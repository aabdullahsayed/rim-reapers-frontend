import { api } from '@/api/client';
import { createResource } from '@/api/createResource';

export const workshopsApi = {
  ...createResource('/workshops'),
  register: (id, data) => api.post(`/workshops/${id}/registrations`, data),
};
