import { api } from '@/api/client';
import { createResource } from '@/api/createResource';

export const usersApi = {
  ...createResource('/users'),
  setRoles: (id, roles) => api.put(`/users/${id}/roles`, { roles }),
};
