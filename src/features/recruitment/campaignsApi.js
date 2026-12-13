import { createResource } from '@/api/createResource';

export const campaignsApi = {
  ...createResource('/recruitment-campaigns'),
};
