import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { can } from '@/lib/rbac';
import { randomId } from '@/lib/utils';
import { Modal } from '@/components/Modal';
import type { Vendor } from '@/types';

export function VendorsTab() {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const vendors = useStore((s) => s.vendors);
  const upsert = useStore((s) => s.upsertVendor);
  const del = useStore((s) => s.deleteVendor);
  const canManage = can(user.role, 'masters.manage', rolePerms);
  const [editing, setEditing] = useState<Vendor | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        {canManage && (
          <button className="btn-primary" onClick={() => setEditing({
            id: 'v-' + randomId(), name: '', contactPerson: '', phone: '', gstin: '', address: '', active: true,
          })}>
            <Plus size={15} /> Add Vendor
          </button>
        )}
      </div>
      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="th">Vendor</th>
              <th className="th">Contact</th>
              <th className="th">Phone</th>
              <th className="th">GSTIN</th>
              <th className="th">Address</th>
              <th className="th">Status</th>
              <th className="th"></th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50">
                <td className="td font-medium text-slate-900">{v.name}</td>
                <td className="td">{v.contactPerson}</td>
                <td className="td text-slate-600">{v.phone}</td>
                <td className="td text-xs text-slate-500">{v.gstin}</td>
                <td className="td text-xs text-slate-500">{v.address}</td>
                <td className="td">{v.active ? <span className="badge-green">Active</span> : <span className="badge-slate">Inactive</span>}</td>
                <td className="td text-right">
                  {canManage && (
                    <div className="flex items-center justify-end gap-1">
                      <button className="btn-ghost p-1.5" onClick={() => setEditing(v)}><Pencil size={14} /></button>
                      <button className="btn-ghost p-1.5 text-red-600 hover:bg-red-50"
                        onClick={() => { if (confirm(`Delete "${v.name}"?`)) { del(v.id); toast.success('Deleted'); } }}>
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
        <Modal open={!!editing} onClose={() => setEditing(null)} title={vendors.some((v) => v.id === editing.id) ? 'Edit Vendor' : 'New Vendor'}>
          <VendorForm initial={editing} onCancel={() => setEditing(null)}
            onSave={(v) => { upsert(v); toast.success('Vendor saved'); setEditing(null); }} />
        </Modal>
      )}
    </div>
  );
}

function VendorForm({ initial, onCancel, onSave }: { initial: Vendor; onCancel: () => void; onSave: (v: Vendor) => void }) {
  const [v, setV] = useState(initial);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(v); }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label">Vendor Name *</label>
          <input required className="input" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Contact Person</label>
          <input className="input" value={v.contactPerson} onChange={(e) => setV({ ...v, contactPerson: e.target.value })} />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} />
        </div>
        <div className="col-span-2">
          <label className="label">GSTIN</label>
          <input className="input" value={v.gstin} onChange={(e) => setV({ ...v, gstin: e.target.value })} />
        </div>
        <div className="col-span-2">
          <label className="label">Address</label>
          <textarea rows={2} className="input" value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} />
        </div>
        <div className="flex items-center">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} />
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
