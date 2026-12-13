import { createResource } from '@/api/createResource';

export const alumniApi = {
  ...createResource('/alumni'),
};
