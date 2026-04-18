import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, Eye, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { formatDate, formatNumber, nextId } from '@/lib/utils';
import { can } from '@/lib/rbac';
import { EmptyState } from '@/components/EmptyState';
import { AdjustmentForm } from '@/components/forms/AdjustmentForm';
import { Modal } from '@/components/Modal';

export function Adjustments() {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const adjustments = useStore((s) => s.adjustments);
  const projects = useStore((s) => s.projects);
  const materials = useStore((s) => s.materials);
  const deleteAdj = useStore((s) => s.deleteAdjustment);

  const [search, setSearch] = useState('');
  const [projectId, setProjectId] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const userProjects = user.projectIds.length ? user.projectIds : projects.map((p) => p.id);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return adjustments
      .filter((a) => userProjects.includes(a.projectId))
      .filter((a) => (projectId ? a.projectId === projectId : true))
      .filter((a) => (type ? a.type === type : true))
      .filter((a) => (status ? a.approvalStatus === status : true))
      .filter((a) => {
        if (!s) return true;
        if (a.id.toLowerCase().includes(s)) return true;
        if (a.reason.toLowerCase().includes(s)) return true;
        if (a.requestedBy.toLowerCase().includes(s)) return true;
        const name = materials.find((m) => m.id === a.materialId)?.name.toLowerCase() ?? '';
        return name.includes(s);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [adjustments, search, projectId, type, status, materials, userProjects]);

  const canCreate = can(user.role, 'adjustment.create', rolePerms);
  const canDelete = can(user.role, 'adjustment.delete', rolePerms);
  const newId = useMemo(() => nextId('ADJ', adjustments.map((a) => a.id)), [adjustments]);

  const stats = useMemo(() => ({
    pending: filtered.filter((a) => a.approvalStatus === 'Pending').length,
    approved: filtered.filter((a) => a.approvalStatus === 'Approved').length,
    rejected: filtered.filter((a) => a.approvalStatus === 'Rejected').length,
  }), [filtered]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="card p-3">
          <div className="text-[11px] text-slate-500 uppercase font-medium">Pending</div>
          <div className={`text-xl font-bold mt-1 ${stats.pending ? 'text-amber-600' : 'text-slate-700'}`}>{stats.pending}</div>
        </div>
        <div className="card p-3">
          <div className="text-[11px] text-slate-500 uppercase font-medium">Approved</div>
          <div className="text-xl font-bold text-emerald-700 mt-1">{stats.approved}</div>
        </div>
        <div className="card p-3">
          <div className="text-[11px] text-slate-500 uppercase font-medium">Rejected</div>
          <div className="text-xl font-bold text-red-600 mt-1">{stats.rejected}</div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="font-medium text-slate-900">{filtered.length}</span> adjustments
        </div>
        {canCreate && (
          <button className="btn-primary" onClick={() => setFormOpen(true)}>
            <Plus size={16} /> New Adjustment
          </button>
        )}
      </div>

      <div className="card p-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ADJ, reason, material..."
              className="input pl-9"
            />
          </div>
          <select className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">All Projects</option>
            {projects.filter((p) => userProjects.includes(p.id)).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All Types</option>
            <option>Physical Variance</option>
            <option>Damage / Loss</option>
            <option>Found / Excess</option>
            <option>Wastage</option>
            <option>Correction</option>
            <option>Transfer In</option>
            <option>Transfer Out</option>
            <option>Theft</option>
            <option>Other</option>
          </select>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Status</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="th">Adj. No.</th>
              <th className="th">Date</th>
              <th className="th">Project</th>
              <th className="th">Material</th>
              <th className="th">Type</th>
              <th className="th text-right">Delta</th>
              <th className="th">Reason</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={9}><EmptyState title="No adjustments match" message="Try adjusting filters or record a new stock adjustment." /></td></tr>
            )}
            {filtered.map((a) => {
              const project = projects.find((p) => p.id === a.projectId);
              const material = materials.find((m) => m.id === a.materialId);
              return (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="td font-medium">
                    <Link to={`/adjustments/${a.id}`} className="text-brand-700 hover:underline">{a.id}</Link>
                  </td>
                  <td className="td text-slate-600">{formatDate(a.date)}</td>
                  <td className="td text-slate-600">{project?.name ?? '—'}</td>
                  <td className="td">
                    <div className="font-medium text-slate-900">{material?.name ?? '—'}</div>
                    <div className="text-[11px] text-slate-500">{material?.category}</div>
                  </td>
                  <td className="td">
                    <span className="badge-slate text-xs">{a.type}</span>
                  </td>
                  <td className="td text-right">
                    <span className={`inline-flex items-center gap-1 font-bold ${a.delta < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                      {a.delta < 0 ? <ArrowDown size={13} /> : <ArrowUp size={13} />}
                      {a.delta > 0 ? '+' : ''}{formatNumber(a.delta)} {material?.unit}
                    </span>
                  </td>
                  <td className="td text-xs text-slate-600 max-w-xs truncate">{a.reason}</td>
                  <td className="td">
                    {a.approvalStatus === 'Approved' && <span className="badge-green">Approved</span>}
                    {a.approvalStatus === 'Pending' && <span className="badge-amber">Pending</span>}
                    {a.approvalStatus === 'Rejected' && <span className="badge-red">Rejected</span>}
                  </td>
                  <td className="td">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/adjustments/${a.id}`} className="btn-ghost p-1.5" title="View"><Eye size={15} /></Link>
                      {canDelete && (
                        <button
                          className="btn-ghost p-1.5 text-red-600 hover:bg-red-50"
                          onClick={() => {
                            if (confirm(`Delete ${a.id}?`)) {
                              deleteAdj(a.id);
                              toast.success(`${a.id} deleted`);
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
        <Modal open={formOpen} onClose={() => setFormOpen(false)} title={`New Stock Adjustment · ${newId}`} size="lg">
          <AdjustmentForm
            adjustmentId={newId}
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
