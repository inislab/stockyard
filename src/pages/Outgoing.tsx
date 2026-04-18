import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { formatDate, formatNumber, nextId } from '@/lib/utils';
import { can } from '@/lib/rbac';
import { EmptyState } from '@/components/EmptyState';
import { IssueForm } from '@/components/forms/IssueForm';
import { Modal } from '@/components/Modal';

export function Outgoing() {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const issues = useStore((s) => s.issues);
  const projects = useStore((s) => s.projects);
  const materials = useStore((s) => s.materials);
  const deleteIssue = useStore((s) => s.deleteIssue);

  const [search, setSearch] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');
  const [flag, setFlag] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const userProjects = user.projectIds.length ? user.projectIds : projects.map((p) => p.id);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return issues
      .filter((i) => userProjects.includes(i.projectId))
      .filter((i) => (projectId ? i.projectId === projectId : true))
      .filter((i) => (status ? i.approvalStatus === status : true))
      .filter((i) => (flag ? i.items.some((it) => it.flag === flag) : true))
      .filter((i) => {
        if (!s) return true;
        if (i.id.toLowerCase().includes(s)) return true;
        if (i.requestedBy.toLowerCase().includes(s)) return true;
        if (i.department.toLowerCase().includes(s)) return true;
        return i.items.some((it) => {
          const name = materials.find((m) => m.id === it.materialId)?.name.toLowerCase() ?? '';
          return name.includes(s);
        });
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [issues, search, projectId, status, flag, materials, userProjects]);

  const canCreate = can(user.role, 'issue.create', rolePerms);
  const canDelete = can(user.role, 'issue.delete', rolePerms);

  const newId = useMemo(() => nextId('ISS', issues.map((g) => g.id)), [issues]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="font-medium text-slate-900">{filtered.length}</span> issue slips
        </div>
        {canCreate && (
          <button className="btn-primary" onClick={() => setFormOpen(true)}>
            <Plus size={16} /> New Issue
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
              placeholder="Search ISS, requester, material..."
              className="input pl-9"
            />
          </div>
          <select className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">All Projects</option>
            {projects.filter((p) => userProjects.includes(p.id)).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Approvals</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
          <select className="input" value={flag} onChange={(e) => setFlag(e.target.value)}>
            <option value="">All Flags</option>
            <option>Normal Issue</option>
            <option>Short Issue</option>
            <option>Over Issue</option>
            <option>Emergency Issue</option>
            <option>Unauthorized Request</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="th">Slip No.</th>
              <th className="th">Date</th>
              <th className="th">Project</th>
              <th className="th">Department</th>
              <th className="th">Requested By</th>
              <th className="th">Items</th>
              <th className="th">Issued Qty</th>
              <th className="th">Approval</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={9}><EmptyState title="No issue slips match" message="Try adjusting filters or create a new issue." /></td></tr>
            )}
            {filtered.map((i) => {
              const project = projects.find((p) => p.id === i.projectId);
              const totalIssued = i.items.reduce((a, it) => a + it.issuedQty, 0);
              return (
                <tr key={i.id} className="hover:bg-slate-50">
                  <td className="td font-medium">
                    <Link to={`/outgoing/${i.id}`} className="text-brand-700 hover:underline">{i.id}</Link>
                  </td>
                  <td className="td text-slate-600">{formatDate(i.date)}</td>
                  <td className="td">{project?.name ?? '—'}</td>
                  <td className="td">{i.department}</td>
                  <td className="td">{i.requestedBy}</td>
                  <td className="td">{i.items.length}</td>
                  <td className="td">{formatNumber(totalIssued)}</td>
                  <td className="td">
                    {i.approvalStatus === 'Approved' && <span className="badge-green">Approved</span>}
                    {i.approvalStatus === 'Pending' && <span className="badge-amber">Pending</span>}
                    {i.approvalStatus === 'Rejected' && <span className="badge-red">Rejected</span>}
                  </td>
                  <td className="td">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/outgoing/${i.id}`} className="btn-ghost p-1.5" title="View"><Eye size={15} /></Link>
                      {canDelete && (
                        <button
                          className="btn-ghost p-1.5 text-red-600 hover:bg-red-50"
                          onClick={() => {
                            if (confirm(`Delete ${i.id}?`)) {
                              deleteIssue(i.id);
                              toast.success(`${i.id} deleted`);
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
        <Modal open={formOpen} onClose={() => setFormOpen(false)} title={`New Issue Slip · ${newId}`} size="xl">
          <IssueForm
            issueId={newId}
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
