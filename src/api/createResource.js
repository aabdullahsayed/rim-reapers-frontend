import { api } from './client';

/** Standard CRUD calls for a REST controller. */
export const createResource = (path) => ({
  list: (params) => api.get(params ? `${path}?${new URLSearchParams(params)}` : path),
  get: (id) => api.get(`${path}/${id}`),
  create: (data) => api.post(path, data),
  update: (id, data) => api.put(`${path}/${id}`, data),
  remove: (id) => api.delete(`${path}/${id}`),
});
