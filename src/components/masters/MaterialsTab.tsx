import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { can } from '@/lib/rbac';
import { formatINR, randomId } from '@/lib/utils';
import { Modal } from '@/components/Modal';
import type { Material } from '@/types';

export function MaterialsTab() {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const materials = useStore((s) => s.materials);
  const categories = useStore((s) => s.categories);
  const units = useStore((s) => s.units);
  const upsert = useStore((s) => s.upsertMaterial);
  const del = useStore((s) => s.deleteMaterial);

  const canManage = can(user.role, 'masters.manage', rolePerms);

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Material | null>(null);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return materials.filter((m) =>
      m.name.toLowerCase().includes(s) || m.category.toLowerCase().includes(s),
    );
  }, [materials, search]);

  function openNew() {
    setEditing({
      id: 'm-' + randomId(),
      name: '', category: categories[0]?.name ?? '',
      unit: units[0]?.name ?? '', minStockLevel: 0, unitRate: 0,
      hsnCode: '', description: '', active: true,
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search materials..."
            className="input pl-9"
          />
        </div>
        {canManage && (
          <button className="btn-primary" onClick={openNew}>
            <Plus size={15} /> Add Material
          </button>
        )}
      </div>

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="th">Material</th>
              <th className="th">Category</th>
              <th className="th">Unit</th>
              <th className="th text-right">Unit Rate</th>
              <th className="th text-right">Min Stock</th>
              <th className="th">HSN</th>
              <th className="th">Status</th>
              <th className="th text-right"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50">
                <td className="td font-medium text-slate-900">{m.name}</td>
                <td className="td">{m.category}</td>
                <td className="td">{m.unit}</td>
                <td className="td text-right">{formatINR(m.unitRate)}</td>
                <td className="td text-right">{m.minStockLevel}</td>
                <td className="td text-xs text-slate-500">{m.hsnCode ?? '—'}</td>
                <td className="td">{m.active ? <span className="badge-green">Active</span> : <span className="badge-slate">Inactive</span>}</td>
                <td className="td text-right">
                  {canManage && (
                    <div className="flex items-center justify-end gap-1">
                      <button className="btn-ghost p-1.5" onClick={() => setEditing(m)}><Pencil size={14} /></button>
                      <button
                        className="btn-ghost p-1.5 text-red-600 hover:bg-red-50"
                        onClick={() => {
                          if (confirm(`Delete "${m.name}"?`)) {
                            del(m.id);
                            toast.success('Material deleted');
                          }
                        }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal open={!!editing} onClose={() => setEditing(null)} title={materials.some((m) => m.id === editing.id) ? 'Edit Material' : 'New Material'}>
          <MaterialForm
            initial={editing}
            onCancel={() => setEditing(null)}
            onSave={(m) => {
              upsert(m);
              toast.success(`Saved ${m.name}`);
              setEditing(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}

function MaterialForm({ initial, onCancel, onSave }: {
  initial: Material;
  onCancel: () => void;
  onSave: (m: Material) => void;
}) {
  const categories = useStore((s) => s.categories);
  const units = useStore((s) => s.units);
  const [m, setM] = useState(initial);

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSave(m); }}
      className="space-y-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label">Name *</label>
          <input required className="input" value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={m.category} onChange={(e) => setM({ ...m, category: e.target.value })}>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Unit</label>
          <select className="input" value={m.unit} onChange={(e) => setM({ ...m, unit: e.target.value })}>
            {units.map((u) => <option key={u.id} value={u.name}>{u.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Unit Rate (INR)</label>
          <input type="number" step="0.01" className="input" value={m.unitRate}
            onChange={(e) => setM({ ...m, unitRate: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label">Min Stock Level</label>
          <input type="number" className="input" value={m.minStockLevel}
            onChange={(e) => setM({ ...m, minStockLevel: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label">HSN Code</label>
          <input className="input" value={m.hsnCode ?? ''} onChange={(e) => setM({ ...m, hsnCode: e.target.value })} />
        </div>
        <div className="flex items-end">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={m.active} onChange={(e) => setM({ ...m, active: e.target.checked })} />
            Active
          </label>
        </div>
        <div className="col-span-2">
          <label className="label">Description</label>
          <textarea rows={2} className="input" value={m.description ?? ''}
            onChange={(e) => setM({ ...m, description: e.target.value })} />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">Save</button>
      </div>
    </form>
  );
}
