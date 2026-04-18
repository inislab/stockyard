import { useMemo, useState } from 'react';
import { Search, FileDown, Eye, SlidersHorizontal } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { useStore, computeStock, useCurrentUser } from '@/store';
import { formatINR, formatNumber, downloadBlob, nextId } from '@/lib/utils';
import { can } from '@/lib/rbac';
import { Modal } from '@/components/Modal';
import { StockLedger } from '@/components/StockLedger';
import { AdjustmentForm } from '@/components/forms/AdjustmentForm';

export function Stock() {
  const user = useCurrentUser();
  const materials = useStore((s) => s.materials);
  const grns = useStore((s) => s.grns);
  const issues = useStore((s) => s.issues);
  const projects = useStore((s) => s.projects);
  const categories = useStore((s) => s.categories);

  const userProjects = user.projectIds.length ? user.projectIds : projects.map((p) => p.id);

  const rolePerms = useStore((s) => s.rolePermissions);
  const canAdjust = can(user.role, 'adjustment.create', rolePerms);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [alert, setAlert] = useState('');
  const [projectId, setProjectId] = useState('');
  const [ledgerId, setLedgerId] = useState<string | null>(null);
  const [adjustFor, setAdjustFor] = useState<{ materialId: string; projectId: string } | null>(null);

  const adjustments = useStore((s) => s.adjustments);
  const effectiveProject = projectId || undefined;
  const stock = useMemo(
    () => computeStock(materials, grns, issues, adjustments, effectiveProject),
    [materials, grns, issues, adjustments, effectiveProject],
  );

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return stock
      .filter((r) => (category ? r.category === category : true))
      .filter((r) => (alert ? r.stockAlert === alert : true))
      .filter((r) => r.materialName.toLowerCase().includes(s))
      .sort((a, b) => {
        const order = { OUT: 0, 'LOW STOCK': 1, OK: 2 } as const;
        return order[a.stockAlert] - order[b.stockAlert] || a.materialName.localeCompare(b.materialName);
      });
  }, [stock, search, category, alert]);

  const totals = useMemo(() => {
    const value = filtered.reduce((a, r) => a + r.value, 0);
    const qty = filtered.reduce((a, r) => a + r.currentStock, 0);
    const low = filtered.filter((r) => r.stockAlert !== 'OK').length;
    return { value, qty, low };
  }, [filtered]);

  function exportExcel() {
    const rows = filtered.map((r) => ({
      'Material': r.materialName,
      'Category': r.category,
      'Unit': r.unit,
      'Total Ordered': r.totalOrdered,
      'Total Received': r.totalReceived,
      'Total Accepted': r.totalAccepted,
      'Total Rejected': r.totalRejected,
      'Total Issued': r.totalIssued,
      'Current Stock': r.currentStock,
      'Min Stock Level': r.minStockLevel,
      'Unit Rate (INR)': r.unitRate,
      'Stock Value (INR)': r.value,
      'Status': r.stockAlert,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Stock');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    downloadBlob(new Blob([buf]), `StockSummary_${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  return (
    <div className="space-y-4">
      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card p-3">
          <div className="text-[11px] text-slate-500 uppercase font-medium">Materials Shown</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{formatNumber(filtered.length)}</div>
        </div>
        <div className="card p-3">
          <div className="text-[11px] text-slate-500 uppercase font-medium">Stock Value</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{formatINR(totals.value)}</div>
        </div>
        <div className="card p-3">
          <div className="text-[11px] text-slate-500 uppercase font-medium">Low / Out</div>
          <div className={`text-xl font-bold mt-1 ${totals.low ? 'text-red-600' : 'text-emerald-600'}`}>{formatNumber(totals.low)}</div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="text-sm text-slate-500">Live stock from GRN accepted minus approved issues</div>
        <button className="btn-secondary" onClick={exportExcel}>
          <FileDown size={15} /> Export Excel
        </button>
      </div>

      <div className="card p-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search material..."
              className="input pl-9"
            />
          </div>
          <select className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">All Projects (combined)</option>
            {projects.filter((p) => userProjects.includes(p.id)).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <select className="input" value={alert} onChange={(e) => setAlert(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="OK">OK</option>
            <option value="LOW STOCK">Low Stock</option>
            <option value="OUT">Out of Stock</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="th">Material</th>
              <th className="th">Category</th>
              <th className="th text-right">Ordered</th>
              <th className="th text-right">Received</th>
              <th className="th text-right">Accepted</th>
              <th className="th text-right">Issued</th>
              <th className="th text-right">Current</th>
              <th className="th text-right">Min</th>
              <th className="th text-right">Value</th>
              <th className="th">Status</th>
              <th className="th"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={11} className="td text-center py-8 text-slate-500">No materials match filters</td></tr>
            )}
            {filtered.map((r) => (
              <tr key={r.materialId}
                  className={r.stockAlert === 'OUT' ? 'bg-red-50/60' : r.stockAlert === 'LOW STOCK' ? 'bg-amber-50/40' : 'hover:bg-slate-50'}>
                <td className="td font-medium text-slate-900">{r.materialName}</td>
                <td className="td text-slate-600">{r.category}</td>
                <td className="td text-right">{formatNumber(r.totalOrdered)}</td>
                <td className="td text-right">{formatNumber(r.totalReceived)}</td>
                <td className="td text-right">{formatNumber(r.totalAccepted)}</td>
                <td className="td text-right">{formatNumber(r.totalIssued)}</td>
                <td className="td text-right font-semibold">
                  {formatNumber(r.currentStock)} <span className="text-slate-400 text-xs">{r.unit}</span>
                </td>
                <td className="td text-right text-slate-500">{formatNumber(r.minStockLevel)}</td>
                <td className="td text-right">{formatINR(r.value)}</td>
                <td className="td">
                  {r.stockAlert === 'OK' && <span className="badge-green">OK</span>}
                  {r.stockAlert === 'LOW STOCK' && <span className="badge-amber">LOW STOCK</span>}
                  {r.stockAlert === 'OUT' && <span className="badge-red">OUT</span>}
                </td>
                <td className="td">
                  <div className="flex items-center justify-end gap-1">
                    <button className="btn-ghost p-1.5" onClick={() => setLedgerId(r.materialId)} title="View ledger">
                      <Eye size={15} />
                    </button>
                    {canAdjust && (
                      <button
                        className="btn-ghost p-1.5 text-amber-700 hover:bg-amber-50"
                        onClick={() => setAdjustFor({ materialId: r.materialId, projectId: effectiveProject ?? '' })}
                        title="Quick adjust stock"
                      >
                        <SlidersHorizontal size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {ledgerId && (
        <Modal open={!!ledgerId} onClose={() => setLedgerId(null)} title="Stock Ledger" size="xl">
          <StockLedger materialId={ledgerId} projectId={effectiveProject} />
        </Modal>
      )}

      {adjustFor && (
        <Modal open={!!adjustFor} onClose={() => setAdjustFor(null)}
               title={`Quick Adjust · ${materials.find((m) => m.id === adjustFor.materialId)?.name ?? ''}`} size="lg">
          <AdjustmentForm
            adjustmentId={nextId('ADJ', useStore.getState().adjustments.map((a) => a.id))}
            defaultMaterialId={adjustFor.materialId}
            defaultProjectId={adjustFor.projectId || projects.find((p) => userProjects.includes(p.id))?.id}
            onCancel={() => setAdjustFor(null)}
            onSaved={(id) => {
              setAdjustFor(null);
              toast.success(`${id} created`);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
