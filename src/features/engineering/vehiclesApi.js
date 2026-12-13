import { createResource } from '@/api/createResource';

export const vehiclesApi = {
  ...createResource('/vehicles'),
};
