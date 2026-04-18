import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { useStore, useCurrentUser } from '@/store';
import type { GRN, GRNItem, DeliveryStatus, YesNo, QualityStatus, PackagingCondition } from '@/types';
import { formatDateInput, todayISO, randomId, formatINR } from '@/lib/utils';

interface Props {
  grnId: string;
  existing?: GRN;
  onCancel: () => void;
  onSaved: (id: string) => void;
}

export function GRNForm({ grnId, existing, onCancel, onSaved }: Props) {
  const user = useCurrentUser();
  const vendors = useStore((s) => s.vendors);
  const projects = useStore((s) => s.projects);
  const materials = useStore((s) => s.materials);
  const upsertGRN = useStore((s) => s.upsertGRN);

  const userProjects = user.projectIds.length ? user.projectIds : projects.map((p) => p.id);
  const visibleProjects = projects.filter((p) => userProjects.includes(p.id));

  const [form, setForm] = useState<Omit<GRN, 'items'>>(
    existing
      ? { ...existing }
      : {
          id: grnId,
          date: todayISO(),
          vendorId: vendors[0]?.id ?? '',
          projectId: visibleProjects[0]?.id ?? '',
          poNumber: '',
          deliveryStatus: 'On Time',
          invoiceReceived: 'Yes',
          checkedBy: user.name,
          verifiedBy: '',
          remarks: '',
          createdBy: user.id,
          createdAt: todayISO(),
        },
  );
  const [items, setItems] = useState<GRNItem[]>(
    existing?.items ?? [makeEmptyItem(materials[0]?.id ?? '', materials[0]?.unitRate ?? 0)],
  );
  const [errors, setErrors] = useState<string[]>([]);

  function update<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function updateItem(id: string, patch: Partial<GRNItem>) {
    setItems((prev) => prev.map((it) => {
      if (it.id !== id) return it;
      const merged = { ...it, ...patch };
      // Auto: accepted = received - rejected
      if ('receivedQty' in patch || 'rejectedQty' in patch) {
        merged.acceptedQty = Math.max(0, merged.receivedQty - merged.rejectedQty);
      }
      return merged;
    }));
  }

  function addItem() {
    const m = materials[0];
    setItems((prev) => [...prev, makeEmptyItem(m?.id ?? '', m?.unitRate ?? 0)]);
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    if (!form.vendorId) errs.push('Vendor is required');
    if (!form.projectId) errs.push('Project is required');
    if (!items.length) errs.push('Add at least one material');
    items.forEach((it, i) => {
      if (!it.materialId) errs.push(`Row ${i + 1}: material is required`);
      if (it.orderedQty <= 0) errs.push(`Row ${i + 1}: ordered qty must be > 0`);
      if (it.receivedQty < 0) errs.push(`Row ${i + 1}: received qty cannot be negative`);
      if (it.acceptedQty + it.rejectedQty > it.receivedQty) {
        errs.push(`Row ${i + 1}: accepted + rejected exceeds received`);
      }
    });
    if (errs.length) {
      setErrors(errs);
      return;
    }
    upsertGRN({ ...form, items });
    onSaved(form.id);
  }

  const total = items.reduce((a, it) => a + it.acceptedQty * it.unitRate, 0);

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
          <label className="label">GRN No.</label>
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
          <label className="label">Vendor</label>
          <select className="input" value={form.vendorId} onChange={(e) => update('vendorId', e.target.value)}>
            {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">PO No.</label>
          <input className="input" value={form.poNumber} onChange={(e) => update('poNumber', e.target.value)} />
        </div>
        <div>
          <label className="label">Delivery Status</label>
          <select className="input" value={form.deliveryStatus} onChange={(e) => update('deliveryStatus', e.target.value as DeliveryStatus)}>
            <option>On Time</option>
            <option>Late</option>
            <option>Early</option>
          </select>
        </div>
        <div>
          <label className="label">Invoice Received</label>
          <select className="input" value={form.invoiceReceived} onChange={(e) => update('invoiceReceived', e.target.value as YesNo)}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </div>
        <div>
          <label className="label">Checked By</label>
          <input className="input" value={form.checkedBy} onChange={(e) => update('checkedBy', e.target.value)} />
        </div>
        <div>
          <label className="label">Verified By</label>
          <input className="input" value={form.verifiedBy} onChange={(e) => update('verifiedBy', e.target.value)} />
        </div>
        <div className="col-span-2 lg:col-span-4">
          <label className="label">Remarks</label>
          <input className="input" value={form.remarks ?? ''} onChange={(e) => update('remarks', e.target.value)} />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-900">Materials Received</h3>
          <button type="button" className="btn-secondary text-xs" onClick={addItem}>
            <Plus size={14} /> Add Row
          </button>
        </div>
        <div className="table-wrap">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="th">Material</th>
                <th className="th">Ordered</th>
                <th className="th">Received</th>
                <th className="th">Rejected</th>
                <th className="th">Accepted</th>
                <th className="th">Unit Rate</th>
                <th className="th">Quality</th>
                <th className="th">Pkg</th>
                <th className="th">Damage</th>
                <th className="th">Issue Type</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => {
                const m = materials.find((x) => x.id === it.materialId);
                return (
                  <tr key={it.id}>
                    <td className="td p-1 min-w-[200px]">
                      <select
                        className="input text-xs py-1"
                        value={it.materialId}
                        onChange={(e) => {
                          const mat = materials.find((x) => x.id === e.target.value);
                          updateItem(it.id, {
                            materialId: e.target.value,
                            unitRate: mat?.unitRate ?? it.unitRate,
                          });
                        }}
                      >
                        {materials.map((m) => (
                          <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>
                        ))}
                      </select>
                    </td>
                    <td className="td p-1 w-24">
                      <input type="number" className="input text-xs py-1" value={it.orderedQty}
                        onChange={(e) => updateItem(it.id, { orderedQty: Number(e.target.value) })} />
                    </td>
                    <td className="td p-1 w-24">
                      <input type="number" className="input text-xs py-1" value={it.receivedQty}
                        onChange={(e) => updateItem(it.id, { receivedQty: Number(e.target.value) })} />
                    </td>
                    <td className="td p-1 w-24">
                      <input type="number" className="input text-xs py-1" value={it.rejectedQty}
                        onChange={(e) => updateItem(it.id, { rejectedQty: Number(e.target.value) })} />
                    </td>
                    <td className="td p-1 w-24 font-medium text-emerald-700">{it.acceptedQty} {m?.unit}</td>
                    <td className="td p-1 w-24">
                      <input type="number" step="0.01" className="input text-xs py-1" value={it.unitRate}
                        onChange={(e) => updateItem(it.id, { unitRate: Number(e.target.value) })} />
                    </td>
                    <td className="td p-1">
                      <select className="input text-xs py-1" value={it.qualityStatus}
                        onChange={(e) => updateItem(it.id, { qualityStatus: e.target.value as QualityStatus })}>
                        <option>Accepted</option>
                        <option>Accepted with Remarks</option>
                        <option>Rejected</option>
                        <option>Hold</option>
                      </select>
                    </td>
                    <td className="td p-1">
                      <select className="input text-xs py-1" value={it.packagingCondition}
                        onChange={(e) => updateItem(it.id, { packagingCondition: e.target.value as PackagingCondition })}>
                        <option>Good</option>
                        <option>Damaged</option>
                        <option>Partial Damage</option>
                      </select>
                    </td>
                    <td className="td p-1">
                      <select className="input text-xs py-1" value={it.damageFound}
                        onChange={(e) => updateItem(it.id, { damageFound: e.target.value as YesNo })}>
                        <option>No</option>
                        <option>Yes</option>
                      </select>
                    </td>
                    <td className="td p-1">
                      <select className="input text-xs py-1" value={it.issueType}
                        onChange={(e) => updateItem(it.id, { issueType: e.target.value })}>
                        <option>None</option>
                        <option>Quantity Missing</option>
                        <option>Excess Quantity</option>
                        <option>Wrong Item</option>
                        <option>Damaged Material</option>
                        <option>Partial Delivery</option>
                        <option>Wrong Specification</option>
                        <option>Expired Item</option>
                        <option>Invoice Missing</option>
                        <option>Transport Damage</option>
                      </select>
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

      <div className="flex items-center justify-between pt-2 border-t border-slate-200">
        <div className="text-sm">
          <span className="text-slate-500">Total accepted value: </span>
          <span className="font-semibold text-slate-900">{formatINR(total)}</span>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn-primary">Save GRN</button>
        </div>
      </div>
    </form>
  );
}

function makeEmptyItem(materialId: string, unitRate: number): GRNItem {
  return {
    id: randomId(),
    materialId,
    orderedQty: 0,
    receivedQty: 0,
    acceptedQty: 0,
    rejectedQty: 0,
    unitRate,
    qualityStatus: 'Accepted',
    asPerSpec: 'Yes',
    packagingCondition: 'Good',
    damageFound: 'No',
    expiryChecked: 'No',
    issueType: 'None',
    remarks: '',
  };
}
