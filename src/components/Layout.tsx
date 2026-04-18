import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, PackagePlus, PackageMinus, Warehouse, Boxes,
  Users, FileBarChart2, Settings as SettingsIcon, Menu, X,
  SlidersHorizontal,
} from 'lucide-react';
import { useCurrentUser, useStore } from '@/store';
import { can, ROLE_LABEL } from '@/lib/rbac';
import type { Permission, Role } from '@/types';
import { cn } from '@/lib/utils';
import { Toaster } from 'sonner';

interface NavEntry {
  to: string;
  label: string;
  icon: React.ReactNode;
  perm: Permission;
}

const NAV: NavEntry[] = [
  { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={18} />, perm: 'dashboard.view' },
  { to: '/incoming', label: 'Incoming (GRN)', icon: <PackagePlus size={18} />, perm: 'grn.view' },
  { to: '/outgoing', label: 'Outgoing (Issue)', icon: <PackageMinus size={18} />, perm: 'issue.view' },
  { to: '/stock', label: 'Stock Summary', icon: <Warehouse size={18} />, perm: 'stock.view' },
  { to: '/adjustments', label: 'Stock Adjustments', icon: <SlidersHorizontal size={18} />, perm: 'adjustment.view' },
  { to: '/masters', label: 'Masters', icon: <Boxes size={18} />, perm: 'masters.view' },
  { to: '/users', label: 'Users & Roles', icon: <Users size={18} />, perm: 'users.view' },
  { to: '/reports', label: 'Reports', icon: <FileBarChart2 size={18} />, perm: 'reports.view' },
  { to: '/settings', label: 'Settings', icon: <SettingsIcon size={18} />, perm: 'settings.manage' },
];

export function Layout() {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const settings = useStore((s) => s.settings);
  const users = useStore((s) => s.users);
  const setCurrentUser = useStore((s) => s.setCurrentUser);
  const [mobileOpen, setMobileOpen] = useState(false);
  const loc = useLocation();

  const visibleNav = NAV.filter((n) => can(user.role, n.perm, rolePerms));

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Toaster position="top-right" richColors />

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 transform transition-transform lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-200">
          <img src={settings.logoUrl} alt="Logo" className="w-9 h-9 rounded-md object-cover bg-slate-100" />
          <div>
            <div className="text-sm font-bold text-slate-900 tracking-tight">StockYard</div>
            <div className="text-[11px] text-slate-500 leading-tight">{settings.companyName}</div>
          </div>
        </div>
        <nav className="p-3 flex flex-col gap-1">
          {visibleNav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )
              }
            >
              {n.icon}
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-4 left-3 right-3 text-[11px] text-slate-400 px-2">
          v1.0 · Demo Build
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <main className="flex-1 min-w-0 flex flex-col">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center gap-4 sticky top-0 z-20">
          <button
            className="lg:hidden btn-ghost p-2"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base lg:text-lg font-semibold text-slate-900 truncate">
              {pageTitle(loc.pathname)}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <label className="hidden md:flex items-center gap-2 text-xs text-slate-500">
              Viewing as
              <select
                value={user.id}
                onChange={(e) => setCurrentUser(e.target.value)}
                className="input py-1.5 text-xs min-w-[180px]"
              >
                {users.filter((u) => u.active).map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — {ROLE_LABEL[u.role]}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-brand-600 text-white grid place-items-center text-sm font-semibold">
                {user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</div>
                <div className="text-[11px] text-slate-500 leading-tight">
                  <RoleBadge role={user.role} />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile role switcher */}
        <div className="md:hidden px-4 py-2 bg-white border-b border-slate-200">
          <select
            value={user.id}
            onChange={(e) => setCurrentUser(e.target.value)}
            className="input py-1.5 text-xs"
          >
            {users.filter((u) => u.active).map((u) => (
              <option key={u.id} value={u.id}>
                View as: {u.name} — {ROLE_LABEL[u.role]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 p-4 lg:p-6 min-w-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function pageTitle(path: string): string {
  if (path === '/') return 'Dashboard';
  if (path.startsWith('/incoming')) return 'Incoming Material (GRN)';
  if (path.startsWith('/outgoing')) return 'Outgoing Material (Issue Slips)';
  if (path.startsWith('/stock')) return 'Stock Summary';
  if (path.startsWith('/adjustments')) return 'Stock Adjustments';
  if (path.startsWith('/masters')) return 'Master Data';
  if (path.startsWith('/users')) return 'Users & Roles';
  if (path.startsWith('/reports')) return 'Reports';
  if (path.startsWith('/settings')) return 'Settings';
  return '';
}

function RoleBadge({ role }: { role: Role }) {
  return <span>{ROLE_LABEL[role]}</span>;
}
