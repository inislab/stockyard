import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Pencil, Check, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useStore, useCurrentUser } from '@/store';
import { formatDate, formatNumber } from '@/lib/utils';
import { can } from '@/lib/rbac';
import { Modal } from '@/components/Modal';
import { IssueForm } from '@/components/forms/IssueForm';
import { generateIssuePdf } from '@/lib/pdf';

export function OutgoingDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const user = useCurrentUser();
  const rolePerms = useStore((s) => s.rolePermissions);
  const issues = useStore((s) => s.issues);
  const projects = useStore((s) => s.projects);
  const materials = useStore((s) => s.materials);
  const settings = useStore((s) => s.settings);
  const upsertIssue = useStore((s) => s.upsertIssue);
  const [editOpen, setEditOpen] = useState(false);

  const iss = issues.find((g) => g.id === id);
  if (!iss) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-600 text-sm">Issue slip <span className="font-semibold">{id}</span> not found.</p>
        <Link to="/outgoing" className="btn-secondary mt-3 inline-flex"><ArrowLeft size={14} /> Back</Link>
      </div>
    );
  }

  const project = projects.find((p) => p.id === iss.projectId);
  const canEdit = can(user.role, 'issue.edit', rolePerms);
  const canApprove = can(user.role, 'issue.approve', rolePerms);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button onClick={() => nav(-1)} className="btn-ghost self-start">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex gap-2 flex-wrap">
          {canApprove && iss.approvalStatus === 'Pending' && (
            <>
              <button className="btn-secondary text-emerald-700 border-emerald-200 hover:bg-emerald-50" onClick={() => {
                upsertIssue({ ...iss, approvalStatus: 'Approved', issuedBy: iss.issuedBy || user.name });
                toast.success('Issue approved');
              }}>
                <Check size={15} /> Approve
              </button>
              <button className="btn-secondary text-red-700 border-red-200 hover:bg-red-50" onClick={() => {
                upsertIssue({ ...iss, approvalStatus: 'Rejected' });
                toast.success('Issue rejected');
              }}>
                <X size={15} /> Reject
              </button>
            </>
          )}
          <button className="btn-secondary" onClick={() => {
            generateIssuePdf(iss, project, materials, settings);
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
            <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">Material Issue Slip</div>
            <h2 className="text-2xl font-bold text-slate-900 mt-0.5">{iss.id}</h2>
            <div className="text-xs text-slate-500 mt-0.5">{formatDate(iss.date)}</div>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1">
            {iss.approvalStatus === 'Approved' && <span className="badge-green">Approved</span>}
            {iss.approvalStatus === 'Pending' && <span className="badge-amber">Pending Approval</span>}
            {iss.approvalStatus === 'Rejected' && <span className="badge-red">Rejected</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-5 border-b border-slate-200">
          <Info label="Project" value={project?.name ?? '—'} />
          <Info label="Department" value={iss.department} />
          <Info label="Requested By" value={iss.requestedBy} />
          <Info label="Issued / Received" value={`${iss.issuedBy || '—'} / ${iss.receivedBy || '—'}`} />
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Materials</h3>
          <div className="table-wrap">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="th">#</th>
                  <th className="th">Material</th>
                  <th className="th text-right">Requested</th>
                  <th className="th text-right">Issued</th>
                  <th className="th">Purpose</th>
                  <th className="th">Work Area</th>
                  <th className="th">Flag</th>
                </tr>
              </thead>
              <tbody>
                {iss.items.map((it, i) => {
                  const m = materials.find((x) => x.id === it.materialId);
                  return (
                    <tr key={it.id}>
                      <td className="td">{i + 1}</td>
                      <td className="td">
                        <div className="font-medium text-slate-900">{m?.name ?? '—'}</div>
                        <div className="text-[11px] text-slate-500">{m?.category} · {m?.unit}</div>
                      </td>
                      <td className="td text-right">{formatNumber(it.requestedQty)}</td>
                      <td className="td text-right font-medium">{formatNumber(it.issuedQty)}</td>
                      <td className="td">{it.purpose}</td>
                      <td className="td">{it.workArea}</td>
                      <td className="td">
                        {it.flag === 'Normal Issue' && <span className="badge-green">{it.flag}</span>}
                        {it.flag === 'Short Issue' && <span className="badge-amber">{it.flag}</span>}
                        {it.flag === 'Over Issue' && <span className="badge-red">{it.flag}</span>}
                        {it.flag === 'Emergency Issue' && <span className="badge-amber">{it.flag}</span>}
                        {it.flag === 'Unauthorized Request' && <span className="badge-red">{it.flag}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {iss.remarks && (
          <div className="mt-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
            <span className="font-medium text-slate-800">Remarks: </span>{iss.remarks}
          </div>
        )}
      </div>

      {editOpen && (
        <Modal open={editOpen} onClose={() => setEditOpen(false)} title={`Edit ${iss.id}`} size="xl">
          <IssueForm
            issueId={iss.id}
            existing={iss}
            onCancel={() => setEditOpen(false)}
            onSaved={() => {
              setEditOpen(false);
              toast.success('Issue slip updated');
            }}
          />
        </Modal>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">{label}</div>
      <div className="text-sm font-semibold text-slate-900 mt-0.5">{value}</div>
    </div>
  );
}
