import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal } from 'lucide-react';
import { useStore } from '@/store';
import { formatDate, formatNumber, formatINR } from '@/lib/utils';

interface LedgerRow {
  date: string;
  type: 'GRN' | 'Issue' | 'Adjustment';
  ref: string;
  project: string;
  qtyIn: number;
  qtyOut: number;
  balance: number;
  note?: string;
  adjustmentType?: string;
}

export function StockLedger({ materialId, projectId }: { materialId: string; projectId?: string }) {
  const materials = useStore((s) => s.materials);
  const grns = useStore((s) => s.grns);
  const issues = useStore((s) => s.issues);
  const adjustments = useStore((s) => s.adjustments);
  const projects = useStore((s) => s.projects);

  const material = materials.find((m) => m.id === materialId);

  const rows = useMemo(() => {
    const entries: Omit<LedgerRow, 'balance'>[] = [];
    grns.forEach((g) => {
      if (projectId && g.projectId !== projectId) return;
      g.items.forEach((it) => {
        if (it.materialId !== materialId) return;
        const p = projects.find((x) => x.id === g.projectId)?.name ?? '—';
        entries.push({
          date: g.date, type: 'GRN', ref: g.id, project: p,
          qtyIn: it.acceptedQty, qtyOut: 0,
          note: it.rejectedQty ? `${it.rejectedQty} rejected` : undefined,
        });
      });
    });
    issues.forEach((i) => {
      if (projectId && i.projectId !== projectId) return;
      if (i.approvalStatus === 'Rejected') return;
      i.items.forEach((it) => {
        if (it.materialId !== materialId) return;
        const p = projects.find((x) => x.id === i.projectId)?.name ?? '—';
        entries.push({
          date: i.date, type: 'Issue', ref: i.id, project: p,
          qtyIn: 0, qtyOut: it.issuedQty,
          note: `${it.purpose} · ${it.workArea}`,
        });
      });
    });
    adjustments.forEach((a) => {
      if (a.materialId !== materialId) return;
      if (projectId && a.projectId !== projectId) return;
      if (a.approvalStatus !== 'Approved') return;
      const p = projects.find((x) => x.id === a.projectId)?.name ?? '—';
      entries.push({
        date: a.date, type: 'Adjustment', ref: a.id, project: p,
        qtyIn: a.delta > 0 ? a.delta : 0,
        qtyOut: a.delta < 0 ? -a.delta : 0,
        note: `${a.type} · ${a.reason.slice(0, 60)}${a.reason.length > 60 ? '...' : ''}`,
        adjustmentType: a.type,
      });
    });
    entries.sort((a, b) => a.date.localeCompare(b.date));
    let bal = 0;
    return entries.map((e) => {
      bal += e.qtyIn - e.qtyOut;
      return { ...e, balance: bal } as LedgerRow;
    }).reverse();
  }, [grns, issues, materialId, projectId, projects]);

  const totalIn = rows.reduce((a, r) => a + r.qtyIn, 0);
  const totalOut = rows.reduce((a, r) => a + r.qtyOut, 0);
  const currentBalance = totalIn - totalOut;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">{material?.name}</h3>
          <div className="text-xs text-slate-500">{material?.category} · Unit: {material?.unit} · Rate: {formatINR(material?.unitRate ?? 0)}</div>
        </div>
        <div className="flex gap-3 text-sm">
          <Stat label="Total In" value={`+${formatNumber(totalIn)}`} tone="green" />
          <Stat label="Total Out" value={`-${formatNumber(totalOut)}`} tone="red" />
          <Stat label="Current" value={formatNumber(currentBalance)} tone="blue" />
        </div>
      </div>

      <div className="table-wrap max-h-[60vh] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-50 z-10">
            <tr>
              <th className="th">Date</th>
              <th className="th">Type</th>
              <th className="th">Ref</th>
              <th className="th">Project</th>
              <th className="th text-right">In</th>
              <th className="th text-right">Out</th>
              <th className="th text-right">Balance</th>
              <th className="th">Note</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={8} className="td text-center py-8 text-slate-500">No transactions yet</td></tr>
            )}
            {rows.map((r, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="td text-slate-600">{formatDate(r.date)}</td>
                <td className="td">
                  {r.type === 'GRN' && (
                    <span className="inline-flex items-center gap-1 text-emerald-700"><ArrowDownToLine size={13} /> In</span>
                  )}
                  {r.type === 'Issue' && (
                    <span className="inline-flex items-center gap-1 text-amber-700"><ArrowUpFromLine size={13} /> Out</span>
                  )}
                  {r.type === 'Adjustment' && (
                    <span className="inline-flex items-center gap-1 text-purple-700"><SlidersHorizontal size={13} /> Adj</span>
                  )}
                </td>
                <td className="td">
                  <Link
                    to={r.type === 'GRN' ? `/incoming/${r.ref}` : r.type === 'Issue' ? `/outgoing/${r.ref}` : `/adjustments/${r.ref}`}
                    className="text-brand-700 hover:underline font-medium"
                  >
                    {r.ref}
                  </Link>
                </td>
                <td className="td">{r.project}</td>
                <td className="td text-right text-emerald-700 font-medium">{r.qtyIn ? `+${formatNumber(r.qtyIn)}` : '—'}</td>
                <td className="td text-right text-red-600 font-medium">{r.qtyOut ? `-${formatNumber(r.qtyOut)}` : '—'}</td>
                <td className="td text-right font-semibold">{formatNumber(r.balance)}</td>
                <td className="td text-xs text-slate-500">{r.note ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: 'green' | 'red' | 'blue' }) {
  const tones = {
    green: 'text-emerald-700',
    red: 'text-red-600',
    blue: 'text-brand-700',
  };
  return (
    <div className="text-right">
      <div className="text-[10px] uppercase text-slate-500 font-medium">{label}</div>
      <div className={`text-base font-bold ${tones[tone]}`}>{value}</div>
    </div>
  );
}
