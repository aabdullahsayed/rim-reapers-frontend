import { createResource } from '@/api/createResource';

export const activityLogsApi = {
  ...createResource('/activity-logs'),
};
