import { useState } from 'react';
import { Plus, Pencil, Trash2, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { ROLE_LABEL, DEFAULT_ROLE_PERMISSIONS, can } from '@/lib/rbac';
import { randomId } from '@/lib/utils';
import { Modal } from '@/components/Modal';
import type { User, Role, Permission } from '@/types';

const ALL_PERMISSIONS: { id: Permission; group: string; label: string }[] = [
  { id: 'dashboard.view', group: 'Dashboard', label: 'View Dashboard' },
  { id: 'grn.view', group: 'Incoming (GRN)', label: 'View GRNs' },
  { id: 'grn.create', group: 'Incoming (GRN)', label: 'Create GRN' },
  { id: 'grn.edit', group: 'Incoming (GRN)', label: 'Edit GRN' },
  { id: 'grn.delete', group: 'Incoming (GRN)', label: 'Delete GRN' },
  { id: 'issue.view', group: 'Outgoing (Issue)', label: 'View Issues' },
  { id: 'issue.create', group: 'Outgoing (Issue)', label: 'Create Issue' },
  { id: 'issue.edit', group: 'Outgoing (Issue)', label: 'Edit Issue' },
  { id: 'issue.approve', group: 'Outgoing (Issue)', label: 'Approve / Reject Issue' },
  { id: 'issue.delete', group: 'Outgoing (Issue)', label: 'Delete Issue' },
  { id: 'stock.view', group: 'Stock', label: 'View Stock' },
  { id: 'adjustment.view', group: 'Stock Adjustments', label: 'View Adjustments' },
  { id: 'adjustment.create', group: 'Stock Adjustments', label: 'Create Adjustment' },
  { id: 'adjustment.approve', group: 'Stock Adjustments', label: 'Approve / Reject Adjustment' },
  { id: 'adjustment.delete', group: 'Stock Adjustments', label: 'Delete Adjustment' },
  { id: 'masters.view', group: 'Masters', label: 'View Masters' },
  { id: 'masters.manage', group: 'Masters', label: 'Manage Masters' },
  { id: 'users.view', group: 'Users & Roles', label: 'View Users' },
  { id: 'users.manage', group: 'Users & Roles', label: 'Manage Users & Permissions' },
  { id: 'reports.view', group: 'Reports', label: 'View Reports' },
  { id: 'settings.manage', group: 'Settings', label: 'Manage Settings' },
];

export function Users() {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const users = useStore((s) => s.users);
  const projects = useStore((s) => s.projects);
  const upsertUser = useStore((s) => s.upsertUser);
  const deleteUser = useStore((s) => s.deleteUser);

  const canManage = can(user.role, 'users.manage', rolePerms);

  const [editing, setEditing] = useState<User | null>(null);
  const [showRoleEditor, setShowRoleEditor] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="text-sm text-slate-500">
          <span className="font-semibold text-slate-900">{users.length}</span> users configured
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={() => setShowRoleEditor(true)}>
              <Shield size={15} /> Role Permissions
            </button>
            <button className="btn-primary" onClick={() => setEditing({
              id: 'u-' + randomId(), name: '', email: '', role: 'site_engineer',
              projectIds: [], active: true, createdAt: new Date().toISOString(),
            })}>
              <Plus size={15} /> Add User
            </button>
          </div>
        )}
      </div>

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="th">Name</th>
              <th className="th">Email</th>
              <th className="th">Role</th>
              <th className="th">Projects</th>
              <th className="th">Status</th>
              <th className="th text-right"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const ps = u.projectIds.length === 0 ? 'All projects' :
                u.projectIds.map((id) => projects.find((p) => p.id === id)?.name ?? id).join(', ');
              return (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="td">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-brand-600 text-white grid place-items-center text-[11px] font-semibold">
                        {u.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                      </div>
                      <div className="font-medium text-slate-900">{u.name}</div>
                    </div>
                  </td>
                  <td className="td text-slate-600 text-xs">{u.email}</td>
                  <td className="td">
                    <span className={
                      u.role === 'admin' ? 'badge-blue'
                      : u.role === 'store_keeper' ? 'badge-amber' : 'badge-slate'
                    }>
                      {ROLE_LABEL[u.role]}
                    </span>
                  </td>
                  <td className="td text-xs text-slate-600 max-w-xs truncate">{ps}</td>
                  <td className="td">{u.active ? <span className="badge-green">Active</span> : <span className="badge-slate">Inactive</span>}</td>
                  <td className="td text-right">
                    {canManage && (
                      <div className="flex items-center justify-end gap-1">
                        <button className="btn-ghost p-1.5" onClick={() => setEditing(u)}><Pencil size={14} /></button>
                        <button className="btn-ghost p-1.5 text-red-600 hover:bg-red-50"
                          onClick={() => { if (confirm(`Delete "${u.name}"?`)) { deleteUser(u.id); toast.success('User deleted'); } }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal open={!!editing} onClose={() => setEditing(null)} title={users.some((u) => u.id === editing.id) ? 'Edit User' : 'New User'} size="md">
          <UserForm initial={editing} onCancel={() => setEditing(null)}
            onSave={(u) => { upsertUser(u); toast.success('User saved'); setEditing(null); }} />
        </Modal>
      )}

      {showRoleEditor && (
        <Modal open={showRoleEditor} onClose={() => setShowRoleEditor(false)} title="Role Permissions" size="lg">
          <RoleEditor onClose={() => setShowRoleEditor(false)} />
        </Modal>
      )}
    </div>
  );
}

function UserForm({ initial, onCancel, onSave }: { initial: User; onCancel: () => void; onSave: (u: User) => void }) {
  const projects = useStore((s) => s.projects);
  const [u, setU] = useState(initial);

  function toggleProject(id: string) {
    setU((prev) => ({
      ...prev,
      projectIds: prev.projectIds.includes(id)
        ? prev.projectIds.filter((x) => x !== id)
        : [...prev.projectIds, id],
    }));
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(u); }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Name *</label>
          <input required className="input" value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Email *</label>
          <input type="email" required className="input" value={u.email} onChange={(e) => setU({ ...u, email: e.target.value })} />
        </div>
        <div>
          <label className="label">Role</label>
          <select className="input" value={u.role} onChange={(e) => setU({ ...u, role: e.target.value as Role })}>
            <option value="admin">Admin</option>
            <option value="store_keeper">Store Keeper</option>
            <option value="site_engineer">Site Engineer</option>
          </select>
        </div>
        <div className="flex items-end">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={u.active} onChange={(e) => setU({ ...u, active: e.target.checked })} />
            Active
          </label>
        </div>
      </div>
      <div>
        <label className="label">Project Access</label>
        <div className="text-[11px] text-slate-500 mb-2">Leave all unchecked to grant access to <span className="font-semibold">all projects</span>.</div>
        <div className="grid grid-cols-2 gap-2">
          {projects.map((p) => (
            <label key={p.id} className="inline-flex items-center gap-2 text-sm p-2 rounded-md border border-slate-200 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={u.projectIds.includes(p.id)}
                onChange={() => toggleProject(p.id)}
              />
              {p.name}
            </label>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">Save</button>
      </div>
    </form>
  );
}

function RoleEditor({ onClose }: { onClose: () => void }) {
  const rolePerms = useStore((s) => s.rolePermissions);
  const setRolePerms = useStore((s) => s.setRolePermissions);
  const [perms, setPerms] = useState<Record<Role, Permission[]>>(rolePerms);

  function toggle(role: Role, perm: Permission) {
    setPerms((prev) => ({
      ...prev,
      [role]: prev[role].includes(perm)
        ? prev[role].filter((p) => p !== perm)
        : [...prev[role], perm],
    }));
  }

  const groups = Array.from(new Set(ALL_PERMISSIONS.map((p) => p.group)));

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        Fine-grained permission control. Toggle permissions per role — changes apply immediately when saved.
      </p>
      <div className="table-wrap max-h-[55vh] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-50">
            <tr>
              <th className="th">Permission</th>
              <th className="th text-center">Admin</th>
              <th className="th text-center">Store Keeper</th>
              <th className="th text-center">Site Engineer</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <>
                <tr key={`h-${g}`}>
                  <td colSpan={4} className="px-3 py-1.5 text-[11px] font-semibold text-slate-500 uppercase bg-slate-50">{g}</td>
                </tr>
                {ALL_PERMISSIONS.filter((p) => p.group === g).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="td text-slate-700">{p.label}</td>
                    {(['admin', 'store_keeper', 'site_engineer'] as Role[]).map((r) => (
                      <td key={r} className="td text-center">
                        <input
                          type="checkbox"
                          checked={perms[r].includes(p.id)}
                          onChange={() => toggle(r, p.id)}
                          className="w-4 h-4 accent-brand-600"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-slate-200">
        <button type="button" className="btn-ghost text-xs" onClick={() => setPerms(DEFAULT_ROLE_PERMISSIONS)}>
          Reset to defaults
        </button>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => { setRolePerms(perms); toast.success('Permissions updated'); onClose(); }}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
