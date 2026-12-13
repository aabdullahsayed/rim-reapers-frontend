import { createResource } from '@/api/createResource';

export const projectsApi = {
  ...createResource('/projects'),
};
