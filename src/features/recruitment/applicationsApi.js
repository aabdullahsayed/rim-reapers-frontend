import { api } from '@/api/client';
import { createResource } from '@/api/createResource';

export const applicationsApi = {
  ...createResource('/applications'),
  track: (referenceId) => api.get(`/applications/track/${encodeURIComponent(referenceId)}`),
  setStatus: (id, status) => api.patch(`/applications/${id}/status`, { status }),
};
