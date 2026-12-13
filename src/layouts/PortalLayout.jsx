import DashboardLayout from './DashboardLayout';
import { departmentNav, portalNav } from '@/config/navigation';
import { ROLES } from '@/config/roles';
import { useAuth } from '@/hooks/useAuth';

export default function PortalLayout() {
  const { hasRole } = useAuth();
  const isHead = hasRole(ROLES.DEPARTMENT_HEAD, ROLES.ADMIN);
  return (
    <DashboardLayout title="Member Portal" items={isHead ? [...portalNav, ...departmentNav] : portalNav} />
  );
}
