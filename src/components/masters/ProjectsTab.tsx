import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { can } from '@/lib/rbac';
import { randomId } from '@/lib/utils';
import { Modal } from '@/components/Modal';
import type { Project } from '@/types';

export function ProjectsTab() {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const projects = useStore((s) => s.projects);
  const upsert = useStore((s) => s.upsertProject);
  const del = useStore((s) => s.deleteProject);
  const canManage = can(user.role, 'masters.manage', rolePerms);
  const [editing, setEditing] = useState<Project | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        {canManage && (
          <button className="btn-primary" onClick={() => setEditing({
            id: 'proj-' + randomId(), name: '', code: '', location: '', active: true,
          })}>
            <Plus size={15} /> Add Project
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {projects.map((p) => (
          <div key={p.id} className="card p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-slate-400 font-medium">{p.code}</div>
                <h3 className="text-base font-bold text-slate-900">{p.name}</h3>
                <div className="text-xs text-slate-500 mt-0.5">{p.location}</div>
              </div>
              {p.active ? <span className="badge-green">Active</span> : <span className="badge-slate">Inactive</span>}
            </div>
            {canManage && (
              <div className="flex gap-1 pt-2 border-t border-slate-100">
                <button className="btn-ghost text-xs" onClick={() => setEditing(p)}>
                  <Pencil size={13} /> Edit
                </button>
                <button className="btn-ghost text-xs text-red-600 hover:bg-red-50"
                  onClick={() => { if (confirm(`Delete "${p.name}"?`)) { del(p.id); toast.success('Project deleted'); } }}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {editing && (
        <Modal open={!!editing} onClose={() => setEditing(null)} title={projects.some((p) => p.id === editing.id) ? 'Edit Project' : 'New Project'}>
          <ProjectForm initial={editing} onCancel={() => setEditing(null)}
            onSave={(p) => { upsert(p); toast.success('Project saved'); setEditing(null); }} />
        </Modal>
      )}
    </div>
  );
}

function ProjectForm({ initial, onCancel, onSave }: { initial: Project; onCancel: () => void; onSave: (p: Project) => void }) {
  const [p, setP] = useState(initial);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(p); }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label">Project Name *</label>
          <input required className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Code</label>
          <input className="input" value={p.code} onChange={(e) => setP({ ...p, code: e.target.value })} />
        </div>
        <div>
          <label className="label">Location</label>
          <input className="input" value={p.location} onChange={(e) => setP({ ...p, location: e.target.value })} />
        </div>
        <div className="flex items-center col-span-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={p.active} onChange={(e) => setP({ ...p, active: e.target.checked })} />
            Active
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">Save</button>
      </div>
    </form>
  );
}
