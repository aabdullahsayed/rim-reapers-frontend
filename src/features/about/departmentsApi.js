import { createResource } from '@/api/createResource';

export const departmentsApi = {
  ...createResource('/departments'),
};
