import { createResource } from '@/api/createResource';

export const newsApi = {
  ...createResource('/news'),
};
