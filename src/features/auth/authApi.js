import { api } from '@/api/client';

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials), // -> { token, user }
  me: () => api.get('/auth/me'), // -> user { id, name, roles[], permissions[] }
};
