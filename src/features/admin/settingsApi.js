import { createResource } from '@/api/createResource';

export const settingsApi = {
  ...createResource('/settings'),
};
