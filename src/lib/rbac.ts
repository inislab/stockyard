import type { Role, Permission } from '@/types';

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Admin',
  store_keeper: 'Store Keeper',
  site_engineer: 'Site Engineer',
};

export const DEFAULT_ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [
    'dashboard.view',
    'grn.view', 'grn.create', 'grn.edit', 'grn.delete',
    'issue.view', 'issue.create', 'issue.edit', 'issue.approve', 'issue.delete',
    'stock.view',
    'adjustment.view', 'adjustment.create', 'adjustment.approve', 'adjustment.delete',
    'masters.view', 'masters.manage',
    'users.view', 'users.manage',
    'reports.view',
    'settings.manage',
  ],
  store_keeper: [
    'dashboard.view',
    'grn.view', 'grn.create', 'grn.edit',
    'issue.view', 'issue.create', 'issue.edit', 'issue.approve',
    'stock.view',
    'adjustment.view', 'adjustment.create', 'adjustment.approve',
    'masters.view',
    'reports.view',
  ],
  site_engineer: [
    'dashboard.view',
    'grn.view',
    'issue.view', 'issue.create',
    'stock.view',
    'adjustment.view', 'adjustment.create',
    'reports.view',
  ],
};

export function can(
  role: Role,
  permission: Permission,
  rolePermissions: Record<Role, Permission[]> = DEFAULT_ROLE_PERMISSIONS,
): boolean {
  return rolePermissions[role]?.includes(permission) ?? false;
}
