import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Check, X, ArrowUp, ArrowDown } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { formatDate, formatNumber } from '@/lib/utils';
import { can } from '@/lib/rbac';
import { Modal } from '@/components/Modal';
import { AdjustmentForm } from '@/components/forms/AdjustmentForm';

export function AdjustmentDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const adjustments = useStore((s) => s.adjustments);
  const projects = useStore((s) => s.projects);
  const materials = useStore((s) => s.materials);
  const upsert = useStore((s) => s.upsertAdjustment);
  const [editOpen, setEditOpen] = useState(false);

  const adj = adjustments.find((a) => a.id === id);
  if (!adj) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-600 text-sm">Adjustment <span className="font-semibold">{id}</span> not found.</p>
        <Link to="/adjustments" className="btn-secondary mt-3 inline-flex"><ArrowLeft size={14} /> Back</Link>
      </div>
    );
  }

  const project = projects.find((p) => p.id === adj.projectId);
  const material = materials.find((m) => m.id === adj.materialId);
  const canEdit = can(user.role, 'adjustment.create', rolePerms);
  const canApprove = can(user.role, 'adjustment.approve', rolePerms);

  const afterStock = adj.systemCountAtEntry + (adj.approvalStatus === 'Approved' ? adj.delta : 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button onClick={() => nav(-1)} className="btn-ghost self-start">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex gap-2 flex-wrap">
          {canApprove && adj.approvalStatus === 'Pending' && (
            <>
              <button className="btn-secondary text-emerald-700 border-emerald-200 hover:bg-emerald-50" onClick={() => {
                upsert({ ...adj, approvalStatus: 'Approved', approvedBy: user.name });
                toast.success('Adjustment approved — stock updated');
              }}>
                <Check size={15} /> Approve
              </button>
              <button className="btn-secondary text-red-700 border-red-200 hover:bg-red-50" onClick={() => {
                upsert({ ...adj, approvalStatus: 'Rejected', approvedBy: user.name });
                toast.success('Adjustment rejected');
              }}>
                <X size={15} /> Reject
              </button>
            </>
          )}
          {canEdit && adj.approvalStatus !== 'Approved' && (
            <button className="btn-primary" onClick={() => setEditOpen(true)}>
              <Pencil size={15} /> Edit
            </button>
          )}
        </div>
      </div>

      <div className="card p-5 lg:p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-5">
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">Stock Adjustment</div>
            <h2 className="text-2xl font-bold text-slate-900 mt-0.5">{adj.id}</h2>
            <div className="text-xs text-slate-500 mt-0.5">{formatDate(adj.date)}</div>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1">
            {adj.approvalStatus === 'Approved' && <span className="badge-green">Approved</span>}
            {adj.approvalStatus === 'Pending' && <span className="badge-amber">Pending Approval</span>}
            {adj.approvalStatus === 'Rejected' && <span className="badge-red">Rejected</span>}
            <span className="badge-slate text-xs mt-1">{adj.type}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-5 border-b border-slate-200">
          <Info label="Project" value={project?.name ?? '—'} sub={project?.location} />
          <Info label="Material" value={material?.name ?? '—'} sub={`${material?.category} · ${material?.unit}`} />
          <Info label="Requested / Approved By"
                value={adj.requestedBy}
                sub={adj.approvedBy ? `${adj.approvalStatus} by ${adj.approvedBy}` : undefined} />
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <div className="text-[11px] text-slate-500 uppercase font-medium">System Stock (at entry)</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{formatNumber(adj.systemCountAtEntry)} <span className="text-sm text-slate-500 font-normal">{material?.unit}</span></div>
          </div>
          <div className={`rounded-lg border p-4 ${adj.delta < 0 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
            <div className="text-[11px] text-slate-500 uppercase font-medium">Adjustment</div>
            <div className={`text-2xl font-bold mt-1 inline-flex items-center gap-1 ${adj.delta < 0 ? 'text-red-700' : 'text-emerald-700'}`}>
              {adj.delta < 0 ? <ArrowDown size={18} /> : <ArrowUp size={18} />}
              {adj.delta > 0 ? '+' : ''}{formatNumber(adj.delta)}
              <span className="text-sm text-slate-600 font-normal">{material?.unit}</span>
            </div>
            {adj.physicalCount != null && (
              <div className="text-[11px] text-slate-500 mt-1">Physical count: {formatNumber(adj.physicalCount)}</div>
            )}
          </div>
          <div className="rounded-lg bg-brand-50 border border-brand-200 p-4">
            <div className="text-[11px] text-brand-700 uppercase font-medium">{adj.approvalStatus === 'Approved' ? 'Stock After' : 'Projected Stock'}</div>
            <div className="text-2xl font-bold text-brand-800 mt-1">{formatNumber(afterStock)} <span className="text-sm text-brand-600 font-normal">{material?.unit}</span></div>
            {adj.approvalStatus !== 'Approved' && (
              <div className="text-[11px] text-slate-500 mt-1">Applied only after approval</div>
            )}
          </div>
        </div>

        <div className="mt-5">
          <div className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1.5">Reason</div>
          <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-800">{adj.reason}</div>
        </div>

        {adj.remarks && (
          <div className="mt-3">
            <div className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1.5">Remarks</div>
            <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-600">{adj.remarks}</div>
          </div>
        )}
      </div>

      {editOpen && (
        <Modal open={editOpen} onClose={() => setEditOpen(false)} title={`Edit ${adj.id}`} size="lg">
          <AdjustmentForm
            adjustmentId={adj.id}
            existing={adj}
            onCancel={() => setEditOpen(false)}
            onSaved={() => {
              setEditOpen(false);
              toast.success('Adjustment updated');
            }}
          />
        </Modal>
      )}
    </div>
  );
}

function Info({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">{label}</div>
      <div className="text-sm font-semibold text-slate-900 mt-0.5">{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  );
}
