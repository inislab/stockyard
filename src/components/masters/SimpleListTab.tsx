import { useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { can } from '@/lib/rbac';
import { randomId } from '@/lib/utils';
import type { MasterItem } from '@/types';

type ListKey = 'categories' | 'units' | 'workAreas' | 'purposes' | 'departments';

export function SimpleListTab({ listKey, label }: { listKey: ListKey; label: string }) {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const items = useStore((s) => s[listKey]);
  const setList = useStore((s) => s.setMasterList);
  const canManage = can(user.role, 'masters.manage', rolePerms);

  const [newName, setNewName] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  function add(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    if (items.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
      toast.error(`${label} "${name}" already exists`);
      return;
    }
    const item: MasterItem = { id: randomId(), name };
    setList(listKey, [...items, item]);
    setNewName('');
    toast.success(`${label} added`);
  }

  function saveEdit(id: string) {
    const trimmed = editName.trim();
    if (!trimmed) return;
    setList(listKey, items.map((i) => (i.id === id ? { ...i, name: trimmed } : i)));
    setEditId(null);
    toast.success(`${label} updated`);
  }

  function remove(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    setList(listKey, items.filter((i) => i.id !== id));
    toast.success(`${label} deleted`);
  }

  return (
    <div className="space-y-3">
      {canManage && (
        <form onSubmit={add} className="card p-3 flex gap-2">
          <input
            className="input flex-1"
            placeholder={`Add new ${label.toLowerCase()}...`}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="submit" className="btn-primary whitespace-nowrap">
            <Plus size={15} /> Add
          </button>
        </form>
      )}

      <div className="card">
        {items.length === 0 && (
          <div className="p-6 text-center text-sm text-slate-500">No {label.toLowerCase()}s yet</div>
        )}
        <ul className="divide-y divide-slate-100">
          {items.map((it) => (
            <li key={it.id} className="flex items-center justify-between px-4 py-2.5">
              {editId === it.id ? (
                <div className="flex gap-2 flex-1">
                  <input
                    className="input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                  />
                  <button className="btn-primary text-xs" onClick={() => saveEdit(it.id)}>Save</button>
                  <button className="btn-secondary text-xs" onClick={() => setEditId(null)}>Cancel</button>
                </div>
              ) : (
                <>
                  <span className="text-sm text-slate-800">{it.name}</span>
                  {canManage && (
                    <div className="flex gap-1">
                      <button className="btn-ghost p-1.5" onClick={() => { setEditId(it.id); setEditName(it.name); }}>
                        <Pencil size={13} />
                      </button>
                      <button className="btn-ghost p-1.5 text-red-600 hover:bg-red-50" onClick={() => remove(it.id, it.name)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
