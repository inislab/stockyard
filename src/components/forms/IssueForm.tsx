import { useMemo, useState } from 'react';
import { Trash2, Plus, AlertTriangle } from 'lucide-react';
import { useStore, useCurrentUser, computeStock } from '@/store';
import type { IssueSlip, IssueItem, ApprovalStatus, IssueFlag } from '@/types';
import { formatDateInput, todayISO, randomId, formatNumber } from '@/lib/utils';
import { can } from '@/lib/rbac';

interface Props {
  issueId: string;
  existing?: IssueSlip;
  onCancel: () => void;
  onSaved: (id: string) => void;
}

export function IssueForm({ issueId, existing, onCancel, onSaved }: Props) {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const projects = useStore((s) => s.projects);
  const materials = useStore((s) => s.materials);
  const departments = useStore((s) => s.departments);
  const purposes = useStore((s) => s.purposes);
  const workAreas = useStore((s) => s.workAreas);
  const grns = useStore((s) => s.grns);
  const allIssues = useStore((s) => s.issues);
  const adjustments = useStore((s) => s.adjustments);
  const upsertIssue = useStore((s) => s.upsertIssue);

  const userProjects = user.projectIds.length ? user.projectIds : projects.map((p) => p.id);
  const visibleProjects = projects.filter((p) => userProjects.includes(p.id));

  const canApprove = can(user.role, 'issue.approve', rolePerms);

  const [form, setForm] = useState<Omit<IssueSlip, 'items'>>(
    existing
      ? { ...existing }
      : {
          id: issueId,
          date: todayISO(),
          projectId: visibleProjects[0]?.id ?? '',
          department: departments[0]?.name ?? '',
          requestedBy: user.name,
          approvalStatus: canApprove ? 'Approved' : 'Pending',
          issuedBy: canApprove ? user.name : '',
          receivedBy: '',
          remarks: '',
          createdBy: user.id,
          createdAt: todayISO(),
        },
  );
  const [items, setItems] = useState<IssueItem[]>(
    existing?.items ?? [makeEmptyItem(materials[0]?.id ?? '', purposes[0]?.name ?? '', workAreas[0]?.name ?? '')],
  );
  const [errors, setErrors] = useState<string[]>([]);

  const stockRows = useMemo(
    () => computeStock(materials, grns, allIssues.filter((x) => x.id !== form.id), adjustments, form.projectId || undefined),
    [materials, grns, allIssues, adjustments, form.projectId, form.id],
  );
  const stockMap = useMemo(() => {
    const m = new Map<string, number>();
    stockRows.forEach((s) => m.set(s.materialId, s.currentStock));
    return m;
  }, [stockRows]);

  function update<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function updateItem(id: string, patch: Partial<IssueItem>) {
    setItems((prev) => prev.map((it) => {
      if (it.id !== id) return it;
      const merged = { ...it, ...patch };
      if ('requestedQty' in patch || 'issuedQty' in patch) {
        merged.flag = deriveFlag(merged);
      }
      return merged;
    }));
  }

  function addItem() {
    setItems((prev) => [...prev, makeEmptyItem(materials[0]?.id ?? '', purposes[0]?.name ?? '', workAreas[0]?.name ?? '')]);
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    if (!form.projectId) errs.push('Project is required');
    if (!form.requestedBy) errs.push('Requested By is required');
    if (!items.length) errs.push('Add at least one material');
    items.forEach((it, i) => {
      if (!it.materialId) errs.push(`Row ${i + 1}: material is required`);
      if (it.requestedQty <= 0) errs.push(`Row ${i + 1}: requested qty must be > 0`);
    });
    if (errs.length) {
      setErrors(errs);
      return;
    }
    upsertIssue({ ...form, items });
    onSaved(form.id);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {errors.length > 0 && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          <ul className="list-disc list-inside space-y-0.5">
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="label">Issue Slip No.</label>
          <input className="input" value={form.id} onChange={(e) => update('id', e.target.value)} />
        </div>
        <div>
          <label className="label">Date</label>
          <input
            type="date"
            className="input"
            value={formatDateInput(form.date)}
            onChange={(e) => update('date', new Date(e.target.value).toISOString())}
          />
        </div>
        <div>
          <label className="label">Project</label>
          <select className="input" value={form.projectId} onChange={(e) => update('projectId', e.target.value)}>
            {visibleProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Department</label>
          <select className="input" value={form.department} onChange={(e) => update('department', e.target.value)}>
            {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Requested By</label>
          <input className="input" value={form.requestedBy} onChange={(e) => update('requestedBy', e.target.value)} />
        </div>
        <div>
          <label className="label">Approval Status</label>
          <select
            className="input"
            value={form.approvalStatus}
            onChange={(e) => update('approvalStatus', e.target.value as ApprovalStatus)}
            disabled={!canApprove}
          >
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
          {!canApprove && (
            <div className="text-[10px] text-slate-400 mt-0.5">Only approvers can change this</div>
          )}
        </div>
        <div>
          <label className="label">Issued By</label>
          <input className="input" value={form.issuedBy} onChange={(e) => update('issuedBy', e.target.value)} />
        </div>
        <div>
          <label className="label">Received By</label>
          <input className="input" value={form.receivedBy} onChange={(e) => update('receivedBy', e.target.value)} />
        </div>
        <div className="col-span-2 lg:col-span-4">
          <label className="label">Remarks</label>
          <input className="input" value={form.remarks ?? ''} onChange={(e) => update('remarks', e.target.value)} />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-900">Materials Requested</h3>
          <button type="button" className="btn-secondary text-xs" onClick={addItem}>
            <Plus size={14} /> Add Row
          </button>
        </div>
        <div className="table-wrap">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="th">Material</th>
                <th className="th">Available</th>
                <th className="th">Requested</th>
                <th className="th">Issued</th>
                <th className="th">Purpose</th>
                <th className="th">Work Area</th>
                <th className="th">Flag</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => {
                const m = materials.find((x) => x.id === it.materialId);
                const available = stockMap.get(it.materialId) ?? 0;
                const overStock = it.issuedQty > available;
                return (
                  <tr key={it.id}>
                    <td className="td p-1 min-w-[200px]">
                      <select
                        className="input text-xs py-1"
                        value={it.materialId}
                        onChange={(e) => updateItem(it.id, { materialId: e.target.value })}
                      >
                        {materials.map((m) => (
                          <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>
                        ))}
                      </select>
                    </td>
                    <td className="td p-1 w-24">
                      <span className={overStock ? 'text-red-600 font-semibold' : 'text-slate-600'}>
                        {formatNumber(available)} {m?.unit}
                      </span>
                    </td>
                    <td className="td p-1 w-24">
                      <input type="number" className="input text-xs py-1" value={it.requestedQty}
                        onChange={(e) => updateItem(it.id, { requestedQty: Number(e.target.value) })} />
                    </td>
                    <td className="td p-1 w-24">
                      <input type="number" className="input text-xs py-1" value={it.issuedQty}
                        onChange={(e) => updateItem(it.id, { issuedQty: Number(e.target.value) })} />
                    </td>
                    <td className="td p-1">
                      <select className="input text-xs py-1" value={it.purpose}
                        onChange={(e) => updateItem(it.id, { purpose: e.target.value })}>
                        {purposes.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
                      </select>
                    </td>
                    <td className="td p-1">
                      <select className="input text-xs py-1" value={it.workArea}
                        onChange={(e) => updateItem(it.id, { workArea: e.target.value })}>
                        {workAreas.map((w) => <option key={w.id} value={w.name}>{w.name}</option>)}
                      </select>
                    </td>
                    <td className="td p-1 text-xs">
                      {it.flag === 'Short Issue' && <span className="badge-amber">{it.flag}</span>}
                      {it.flag === 'Over Issue' && <span className="badge-red">{it.flag}</span>}
                      {it.flag === 'Normal Issue' && <span className="badge-green">{it.flag}</span>}
                      {it.flag === 'Emergency Issue' && <span className="badge-amber">{it.flag}</span>}
                      {it.flag === 'Unauthorized Request' && <span className="badge-red">{it.flag}</span>}
                      {overStock && (
                        <div className="flex items-center gap-1 text-[10px] text-red-600 mt-0.5">
                          <AlertTriangle size={10} /> Exceeds stock
                        </div>
                      )}
                    </td>
                    <td className="td p-1">
                      <button type="button" className="btn-ghost p-1 text-red-600 hover:bg-red-50" onClick={() => removeItem(it.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">Save Issue Slip</button>
      </div>
    </form>
  );
}

function deriveFlag(it: IssueItem): IssueFlag {
  if (it.issuedQty < it.requestedQty) return 'Short Issue';
  if (it.issuedQty > it.requestedQty) return 'Over Issue';
  return 'Normal Issue';
}

function makeEmptyItem(materialId: string, purpose: string, workArea: string): IssueItem {
  return {
    id: randomId(),
    materialId,
    requestedQty: 0,
    issuedQty: 0,
    purpose,
    workArea,
    flag: 'Normal Issue',
    remarks: '',
  };
}
