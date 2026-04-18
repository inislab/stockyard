import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, FileDown, Trash2, Eye, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { formatDate, formatINR, nextId } from '@/lib/utils';
import { can } from '@/lib/rbac';
import { EmptyState } from '@/components/EmptyState';
import { GRNForm } from '@/components/forms/GRNForm';
import { Modal } from '@/components/Modal';

export function Incoming() {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const grns = useStore((s) => s.grns);
  const vendors = useStore((s) => s.vendors);
  const projects = useStore((s) => s.projects);
  const materials = useStore((s) => s.materials);
  const deleteGRN = useStore((s) => s.deleteGRN);

  const [search, setSearch] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const userProjects = user.projectIds.length ? user.projectIds : projects.map((p) => p.id);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return grns
      .filter((g) => userProjects.includes(g.projectId))
      .filter((g) => (vendorId ? g.vendorId === vendorId : true))
      .filter((g) => (projectId ? g.projectId === projectId : true))
      .filter((g) => (status ? g.deliveryStatus === status : true))
      .filter((g) => {
        if (!s) return true;
        if (g.id.toLowerCase().includes(s)) return true;
        if (g.poNumber.toLowerCase().includes(s)) return true;
        const vendor = vendors.find((v) => v.id === g.vendorId)?.name.toLowerCase() ?? '';
        if (vendor.includes(s)) return true;
        return g.items.some((it) => {
          const name = materials.find((m) => m.id === it.materialId)?.name.toLowerCase() ?? '';
          return name.includes(s);
        });
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [grns, search, vendorId, projectId, status, vendors, materials, userProjects]);

  const canCreate = can(user.role, 'grn.create', rolePerms);
  const canDelete = can(user.role, 'grn.delete', rolePerms);

  const newId = useMemo(() => nextId('GRN', grns.map((g) => g.id)), [grns]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="font-medium text-slate-900">{filtered.length}</span> records
        </div>
        <div className="flex gap-2">
          {canCreate && (
            <button className="btn-primary" onClick={() => setFormOpen(true)}>
              <Plus size={16} /> New GRN
            </button>
          )}
        </div>
      </div>

      <div className="card p-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search GRN, PO, vendor, material..."
              className="input pl-9"
            />
          </div>
          <select className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">All Projects</option>
            {projects.filter((p) => userProjects.includes(p.id)).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select className="input" value={vendorId} onChange={(e) => setVendorId(e.target.value)}>
            <option value="">All Vendors</option>
            {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Delivery Status</option>
            <option>On Time</option>
            <option>Late</option>
            <option>Early</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="th">GRN No.</th>
              <th className="th">Date</th>
              <th className="th">Project</th>
              <th className="th">Vendor</th>
              <th className="th">PO No.</th>
              <th className="th">Items</th>
              <th className="th">Value</th>
              <th className="th">Delivery</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={9}><EmptyState title="No GRNs match" message="Try clearing filters or create a new GRN." /></td></tr>
            )}
            {filtered.map((g) => {
              const vendor = vendors.find((v) => v.id === g.vendorId);
              const project = projects.find((p) => p.id === g.projectId);
              const value = g.items.reduce((a, it) => a + it.acceptedQty * it.unitRate, 0);
              return (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="td font-medium">
                    <Link to={`/incoming/${g.id}`} className="text-brand-700 hover:underline">{g.id}</Link>
                  </td>
                  <td className="td text-slate-600">{formatDate(g.date)}</td>
                  <td className="td">{project?.name ?? '—'}</td>
                  <td className="td">{vendor?.name ?? '—'}</td>
                  <td className="td text-slate-500">{g.poNumber}</td>
                  <td className="td">{g.items.length}</td>
                  <td className="td font-medium">{formatINR(value)}</td>
                  <td className="td">
                    {g.deliveryStatus === 'On Time'
                      ? <span className="badge-green">On Time</span>
                      : g.deliveryStatus === 'Late'
                      ? <span className="badge-red">Late</span>
                      : <span className="badge-blue">Early</span>}
                  </td>
                  <td className="td">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/incoming/${g.id}`} className="btn-ghost p-1.5" title="View">
                        <Eye size={15} />
                      </Link>
                      {canDelete && (
                        <button
                          className="btn-ghost p-1.5 text-red-600 hover:bg-red-50"
                          onClick={() => {
                            if (confirm(`Delete ${g.id}?`)) {
                              deleteGRN(g.id);
                              toast.success(`${g.id} deleted`);
                            }
                          }}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <Modal open={formOpen} onClose={() => setFormOpen(false)} title={`New GRN · ${newId}`} size="xl">
          <GRNForm
            grnId={newId}
            onCancel={() => setFormOpen(false)}
            onSaved={(id) => {
              setFormOpen(false);
              toast.success(`${id} created`);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
