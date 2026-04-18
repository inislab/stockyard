import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Pencil } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { formatDate, formatINR, formatNumber } from '@/lib/utils';
import { can } from '@/lib/rbac';
import { Modal } from '@/components/Modal';
import { GRNForm } from '@/components/forms/GRNForm';
import { generateGRNPdf } from '@/lib/pdf';

export function IncomingDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const grns = useStore((s) => s.grns);
  const vendors = useStore((s) => s.vendors);
  const projects = useStore((s) => s.projects);
  const materials = useStore((s) => s.materials);
  const settings = useStore((s) => s.settings);
  const [editOpen, setEditOpen] = useState(false);

  const grn = grns.find((g) => g.id === id);
  if (!grn) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-600 text-sm">GRN <span className="font-semibold">{id}</span> not found.</p>
        <Link to="/incoming" className="btn-secondary mt-3 inline-flex"><ArrowLeft size={14} /> Back</Link>
      </div>
    );
  }

  const vendor = vendors.find((v) => v.id === grn.vendorId);
  const project = projects.find((p) => p.id === grn.projectId);
  const total = grn.items.reduce((a, it) => a + it.acceptedQty * it.unitRate, 0);
  const canEdit = can(user.role, 'grn.edit', rolePerms);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button onClick={() => nav(-1)} className="btn-ghost self-start">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => {
            generateGRNPdf(grn, vendor, project, materials, settings);
            toast.success('PDF downloaded');
          }}>
            <Download size={15} /> Download PDF
          </button>
          {canEdit && (
            <button className="btn-primary" onClick={() => setEditOpen(true)}>
              <Pencil size={15} /> Edit
            </button>
          )}
        </div>
      </div>

      <div className="card p-5 lg:p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-5">
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">Goods Received Note</div>
            <h2 className="text-2xl font-bold text-slate-900 mt-0.5">{grn.id}</h2>
            <div className="text-xs text-slate-500 mt-0.5">PO: {grn.poNumber}</div>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1">
            <div className="text-xs text-slate-500">Date</div>
            <div className="text-sm font-semibold text-slate-900">{formatDate(grn.date)}</div>
            <div className="flex gap-1.5 mt-1">
              {grn.deliveryStatus === 'On Time'
                ? <span className="badge-green">On Time</span>
                : grn.deliveryStatus === 'Late'
                ? <span className="badge-red">Late</span>
                : <span className="badge-blue">Early</span>}
              {grn.invoiceReceived === 'Yes'
                ? <span className="badge-green">Invoice ✓</span>
                : <span className="badge-amber">No Invoice</span>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-5 border-b border-slate-200">
          <Info label="Project" value={project?.name ?? '—'} sub={project?.location} />
          <Info label="Vendor" value={vendor?.name ?? '—'} sub={vendor?.contactPerson} />
          <Info label="Checked / Verified By" value={grn.checkedBy} sub={grn.verifiedBy ? `Verified by ${grn.verifiedBy}` : undefined} />
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Materials</h3>
          <div className="table-wrap">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="th">#</th>
                  <th className="th">Material</th>
                  <th className="th text-right">Ordered</th>
                  <th className="th text-right">Received</th>
                  <th className="th text-right">Accepted</th>
                  <th className="th text-right">Rejected</th>
                  <th className="th text-right">Rate</th>
                  <th className="th text-right">Value</th>
                  <th className="th">Quality</th>
                </tr>
              </thead>
              <tbody>
                {grn.items.map((it, i) => {
                  const m = materials.find((x) => x.id === it.materialId);
                  return (
                    <tr key={it.id}>
                      <td className="td">{i + 1}</td>
                      <td className="td">
                        <div className="font-medium text-slate-900">{m?.name ?? '—'}</div>
                        <div className="text-[11px] text-slate-500">{m?.category} · {m?.unit}</div>
                      </td>
                      <td className="td text-right">{formatNumber(it.orderedQty)}</td>
                      <td className="td text-right">{formatNumber(it.receivedQty)}</td>
                      <td className="td text-right font-medium text-emerald-700">{formatNumber(it.acceptedQty)}</td>
                      <td className="td text-right text-red-600">{it.rejectedQty ? formatNumber(it.rejectedQty) : '—'}</td>
                      <td className="td text-right">{formatINR(it.unitRate)}</td>
                      <td className="td text-right font-semibold">{formatINR(it.acceptedQty * it.unitRate)}</td>
                      <td className="td">
                        {it.qualityStatus === 'Accepted' && <span className="badge-green">Accepted</span>}
                        {it.qualityStatus === 'Accepted with Remarks' && <span className="badge-amber">With Remarks</span>}
                        {it.qualityStatus === 'Rejected' && <span className="badge-red">Rejected</span>}
                        {it.qualityStatus === 'Hold' && <span className="badge-slate">Hold</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={7} className="td text-right font-semibold text-slate-700">Total Accepted Value</td>
                  <td className="td text-right font-bold text-lg text-slate-900">{formatINR(total)}</td>
                  <td className="td"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {grn.remarks && (
          <div className="mt-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
            <span className="font-medium text-slate-800">Remarks: </span>{grn.remarks}
          </div>
        )}
      </div>

      {editOpen && (
        <Modal open={editOpen} onClose={() => setEditOpen(false)} title={`Edit ${grn.id}`} size="xl">
          <GRNForm
            grnId={grn.id}
            existing={grn}
            onCancel={() => setEditOpen(false)}
            onSaved={() => {
              setEditOpen(false);
              toast.success('GRN updated');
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
