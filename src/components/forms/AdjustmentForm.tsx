import { useMemo, useState } from 'react';
import { Plus, Minus, AlertTriangle } from 'lucide-react';
import { useStore, useCurrentUser, computeStock } from '@/store';
import type { StockAdjustment, AdjustmentType } from '@/types';
import { formatDateInput, todayISO, formatNumber } from '@/lib/utils';
import { can } from '@/lib/rbac';

interface Props {
  adjustmentId: string;
  existing?: StockAdjustment;
  defaultMaterialId?: string;
  defaultProjectId?: string;
  onCancel: () => void;
  onSaved: (id: string) => void;
}

const ADJUSTMENT_TYPES: { value: AdjustmentType; sign: 'neg' | 'pos' | 'either'; hint: string }[] = [
  { value: 'Physical Variance', sign: 'either', hint: 'Physical count vs system — enter physical qty, delta auto-computed' },
  { value: 'Damage / Loss',     sign: 'neg', hint: 'Material damaged in store (water, breakage, etc.)' },
  { value: 'Found / Excess',    sign: 'pos', hint: 'Extra stock found during audit' },
  { value: 'Wastage',           sign: 'neg', hint: 'Cutting waste, breakage during handling' },
  { value: 'Correction',        sign: 'either', hint: 'Data-entry correction — for earlier GRN/Issue mistakes' },
  { value: 'Transfer In',       sign: 'pos', hint: 'Material received from another project/site' },
  { value: 'Transfer Out',      sign: 'neg', hint: 'Material sent to another project/site' },
  { value: 'Theft',             sign: 'neg', hint: 'Reported theft — incident should be logged separately' },
  { value: 'Other',             sign: 'either', hint: 'Any other reason' },
];

export function AdjustmentForm({ adjustmentId, existing, defaultMaterialId, defaultProjectId, onCancel, onSaved }: Props) {
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const materials = useStore((s) => s.materials);
  const projects = useStore((s) => s.projects);
  const grns = useStore((s) => s.grns);
  const issues = useStore((s) => s.issues);
  const allAdjustments = useStore((s) => s.adjustments);
  const upsert = useStore((s) => s.upsertAdjustment);

  const userProjects = user.projectIds.length ? user.projectIds : projects.map((p) => p.id);
  const visibleProjects = projects.filter((p) => userProjects.includes(p.id));
  const canApprove = can(user.role, 'adjustment.approve', rolePerms);

  const [form, setForm] = useState<StockAdjustment>(
    existing ?? {
      id: adjustmentId,
      date: todayISO(),
      projectId: defaultProjectId || visibleProjects[0]?.id || '',
      materialId: defaultMaterialId || materials[0]?.id || '',
      type: 'Physical Variance',
      delta: 0,
      systemCountAtEntry: 0,
      physicalCount: undefined,
      reason: '',
      approvalStatus: canApprove ? 'Approved' : 'Pending',
      requestedBy: user.name,
      approvedBy: canApprove ? user.name : undefined,
      remarks: '',
      createdBy: user.id,
      createdAt: todayISO(),
    },
  );
  const [errors, setErrors] = useState<string[]>([]);

  const currentSystemStock = useMemo(() => {
    const stockRows = computeStock(
      materials, grns,
      issues,
      allAdjustments.filter((a) => a.id !== form.id), // exclude self
      form.projectId || undefined,
    );
    return stockRows.find((s) => s.materialId === form.materialId)?.currentStock ?? 0;
  }, [materials, grns, issues, allAdjustments, form.projectId, form.materialId, form.id]);

  const material = materials.find((m) => m.id === form.materialId);
  const selectedType = ADJUSTMENT_TYPES.find((t) => t.value === form.type)!;

  function update<K extends keyof StockAdjustment>(k: K, v: StockAdjustment[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function setType(type: AdjustmentType) {
    const typeInfo = ADJUSTMENT_TYPES.find((t) => t.value === type)!;
    setForm((f) => ({
      ...f,
      type,
      delta: typeInfo.sign === 'neg' ? -Math.abs(f.delta) : typeInfo.sign === 'pos' ? Math.abs(f.delta) : f.delta,
    }));
  }

  function setPhysicalCount(count: number) {
    setForm((f) => ({
      ...f,
      physicalCount: count,
      delta: count - currentSystemStock,
    }));
  }

  const projectedStock = currentSystemStock + form.delta;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    if (!form.materialId) errs.push('Material required');
    if (!form.projectId) errs.push('Project required');
    if (form.delta === 0) errs.push('Adjustment quantity cannot be zero');
    if (!form.reason.trim()) errs.push('Reason is required');
    if (selectedType.sign === 'neg' && form.delta > 0) errs.push('This type must be negative (reducing stock)');
    if (selectedType.sign === 'pos' && form.delta < 0) errs.push('This type must be positive (adding stock)');
    if (errs.length) {
      setErrors(errs);
      return;
    }
    upsert({
      ...form,
      systemCountAtEntry: currentSystemStock,
    });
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

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label className="label">Adjustment No.</label>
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
        <div className="col-span-2 lg:col-span-3">
          <label className="label">Material</label>
          <select
            className="input"
            value={form.materialId}
            onChange={(e) => update('materialId', e.target.value)}
          >
            {materials.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Current stock panel */}
      <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <div>
          <div className="text-[11px] text-slate-500 uppercase font-medium">System Stock</div>
          <div className="text-lg font-bold text-slate-900">{formatNumber(currentSystemStock)} {material?.unit}</div>
        </div>
        <div className="text-slate-400 text-lg">→</div>
        <div>
          <div className="text-[11px] text-slate-500 uppercase font-medium">After Adjustment</div>
          <div className={`text-lg font-bold ${projectedStock < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
            {formatNumber(projectedStock)} {material?.unit}
          </div>
        </div>
        {projectedStock < 0 && (
          <div className="flex items-center gap-1.5 text-xs text-red-600 ml-auto">
            <AlertTriangle size={14} /> Will result in negative stock
          </div>
        )}
      </div>

      <div>
        <label className="label">Adjustment Type</label>
        <select className="input" value={form.type} onChange={(e) => setType(e.target.value as AdjustmentType)}>
          {ADJUSTMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.value}</option>)}
        </select>
        <div className="text-[11px] text-slate-500 mt-1">{selectedType.hint}</div>
      </div>

      {form.type === 'Physical Variance' ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="label">Physical Count</label>
            <input
              type="number"
              className="input"
              value={form.physicalCount ?? ''}
              onChange={(e) => setPhysicalCount(Number(e.target.value))}
              placeholder="Actual counted qty"
            />
          </div>
          <div className="flex items-center">
            <div className="text-sm">
              <span className="text-slate-500">Auto-computed delta: </span>
              <span className={`font-bold ${form.delta < 0 ? 'text-red-600' : form.delta > 0 ? 'text-emerald-700' : 'text-slate-600'}`}>
                {form.delta >= 0 ? '+' : ''}{formatNumber(form.delta)} {material?.unit}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <label className="label">Adjustment Quantity ({material?.unit ?? 'units'})</label>
          <div className="flex gap-2 items-center">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => update('delta', -Math.abs(form.delta || 0))}
              disabled={selectedType.sign === 'pos'}
            >
              <Minus size={14} />
            </button>
            <input
              type="number"
              className="input text-center font-bold text-base"
              value={form.delta}
              onChange={(e) => update('delta', Number(e.target.value))}
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={() => update('delta', Math.abs(form.delta || 0))}
              disabled={selectedType.sign === 'neg'}
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Negative values reduce stock, positive values add stock
          </div>
        </div>
      )}

      <div>
        <label className="label">Reason *</label>
        <textarea
          rows={2}
          className="input"
          placeholder="Explain why the adjustment is being made..."
          value={form.reason}
          onChange={(e) => update('reason', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Requested By</label>
          <input className="input" value={form.requestedBy} onChange={(e) => update('requestedBy', e.target.value)} />
        </div>
        <div>
          <label className="label">Approval Status</label>
          <select
            className="input"
            value={form.approvalStatus}
            onChange={(e) => update('approvalStatus', e.target.value as any)}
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
      </div>

      <div>
        <label className="label">Remarks (optional)</label>
        <input className="input" value={form.remarks ?? ''} onChange={(e) => update('remarks', e.target.value)} />
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">Save Adjustment</button>
      </div>
    </form>
  );
}
