import { api } from '@/api/client';
import { createResource } from '@/api/createResource';

export const sponsorsApi = {
  ...createResource('/sponsors'),
  inquire: (data) => api.post('/sponsors/inquiries', data),
};
