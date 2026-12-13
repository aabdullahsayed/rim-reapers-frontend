import { ROLES } from '@/config/roles';

export function homePathFor(user) {
  if (user?.roles?.includes(ROLES.ADMIN)) return '/admin';
  if (user?.roles?.includes(ROLES.SPONSOR)) return '/sponsor';
  return '/portal';
}
