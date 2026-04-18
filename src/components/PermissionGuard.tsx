import { Navigate } from 'react-router-dom';
import { useCurrentUser, useStore } from '@/store';
import { can } from '@/lib/rbac';
import type { Permission } from '@/types';

export function PermissionGuard({
  permission,
  children,
}: {
  permission: Permission;
  children: React.ReactNode;
}) {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  if (!can(user.role, permission, rolePerms)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
