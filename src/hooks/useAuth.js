import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { ROLES } from '@/config/roles';

export function useAuth() {
  const auth = useContext(AuthContext);
  const hasRole = (...roles) => !!auth.user?.roles?.some((r) => roles.includes(r));
  const can = (permission) =>
    hasRole(ROLES.ADMIN) || !!auth.user?.permissions?.includes(permission);
  return { ...auth, hasRole, can };
}
