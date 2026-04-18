import { useMemo, useRef, useState } from 'react';
import { FileDown, Upload, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { useStore, computeStock } from '@/store';
import { formatDate, formatINR, formatNumber, downloadBlob } from '@/lib/utils';

type Report = 'grn' | 'issue' | 'stock' | 'vendor' | 'project';

export function Reports() {
  const [report, setReport] = useState<Report>('grn');
  const importRef = useRef<HTMLInputElement>(null);

  const grns = useStore((s) => s.grns);
  const issues = useStore((s) => s.issues);
  const materials = useStore((s) => s.materials);
  const vendors = useStore((s) => s.vendors);
  const projects = useStore((s) => s.projects);
  const adjustments = useStore((s) => s.adjustments);
  const upsertMaterial = useStore((s) => s.upsertMaterial);

  const reports: { id: Report; label: string; desc: string }[] = [
    { id: 'grn', label: 'GRN Register', desc: 'All goods received notes' },
    { id: 'issue', label: 'Issue Register', desc: 'All material issue slips' },
    { id: 'stock', label: 'Stock Report', desc: 'Current stock across all materials' },
    { id: 'vendor', label: 'Vendor Performance', desc: 'Vendor-wise delivery analysis' },
    { id: 'project', label: 'Project Consumption', desc: 'Material consumption by project' },
  ];

  const rows = useMemo(() => {
    if (report === 'grn') {
      return grns.flatMap((g) => g.items.map((it) => {
        const m = materials.find((x) => x.id === it.materialId);
        return {
          'GRN No': g.id,
          'Date': formatDate(g.date),
          'Project': projects.find((p) => p.id === g.projectId)?.name ?? '',
          'Vendor': vendors.find((v) => v.id === g.vendorId)?.name ?? '',
          'PO No': g.poNumber,
          'Material': m?.name ?? '',
          'Unit': m?.unit ?? '',
          'Ordered': it.orderedQty,
          'Received': it.receivedQty,
          'Accepted': it.acceptedQty,
          'Rejected': it.rejectedQty,
          'Unit Rate': it.unitRate,
          'Value': it.acceptedQty * it.unitRate,
          'Quality': it.qualityStatus,
          'Delivery': g.deliveryStatus,
        };
      }));
    }
    if (report === 'issue') {
      return issues.flatMap((i) => i.items.map((it) => {
        const m = materials.find((x) => x.id === it.materialId);
        return {
          'Issue No': i.id,
          'Date': formatDate(i.date),
          'Project': projects.find((p) => p.id === i.projectId)?.name ?? '',
          'Department': i.department,
          'Requested By': i.requestedBy,
          'Material': m?.name ?? '',
          'Unit': m?.unit ?? '',
          'Requested': it.requestedQty,
          'Issued': it.issuedQty,
          'Purpose': it.purpose,
          'Work Area': it.workArea,
          'Flag': it.flag,
          'Approval': i.approvalStatus,
        };
      }));
    }
    if (report === 'stock') {
      return computeStock(materials, grns, issues, adjustments).map((r) => ({
        'Material': r.materialName, 'Category': r.category, 'Unit': r.unit,
        'Total Ordered': r.totalOrdered, 'Total Received': r.totalReceived,
        'Total Accepted': r.totalAccepted, 'Total Issued': r.totalIssued,
        'Current Stock': r.currentStock, 'Min Stock': r.minStockLevel,
        'Unit Rate (INR)': r.unitRate, 'Stock Value (INR)': r.value,
        'Status': r.stockAlert,
      }));
    }
    if (report === 'vendor') {
      return vendors.map((v) => {
        const vg = grns.filter((g) => g.vendorId === v.id);
        const totalValue = vg.reduce(
          (a, g) => a + g.items.reduce((b, it) => b + it.acceptedQty * it.unitRate, 0),
          0,
        );
        const onTime = vg.filter((g) => g.deliveryStatus === 'On Time').length;
        const rejected = vg.reduce(
          (a, g) => a + g.items.reduce((b, it) => b + it.rejectedQty, 0),
          0,
        );
        return {
          'Vendor': v.name,
          'GSTIN': v.gstin,
          'Total GRNs': vg.length,
          'Total Value (INR)': totalValue,
          'On-Time %': vg.length ? Math.round((onTime * 100) / vg.length) : 0,
          'Total Rejected Qty': rejected,
        };
      });
    }
    if (report === 'project') {
      return projects.map((p) => {
        const pg = grns.filter((g) => g.projectId === p.id);
        const pi = issues.filter((i) => i.projectId === p.id);
        const inValue = pg.reduce(
          (a, g) => a + g.items.reduce((b, it) => b + it.acceptedQty * it.unitRate, 0),
          0,
        );
        const outQty = pi.filter((i) => i.approvalStatus !== 'Rejected')
          .reduce((a, i) => a + i.items.reduce((b, it) => b + it.issuedQty, 0), 0);
        return {
          'Project': p.name, 'Code': p.code, 'Location': p.location,
          'GRNs': pg.length, 'Issues': pi.length,
          'Inward Value (INR)': inValue, 'Items Issued': outQty,
        };
      });
    }
    return [];
  }, [report, grns, issues, materials, vendors, projects, adjustments]);

  function exportExcel() {
    if (!rows.length) return;
    const ws = XLSX.utils.json_to_sheet(rows as any[]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    downloadBlob(new Blob([buf]), `${report}-${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success('Report exported');
  }

  function importMaterials(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const wb = XLSX.read(reader.result as ArrayBuffer, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]!];
        if (!ws) { toast.error('Empty workbook'); return; }
        const data = XLSX.utils.sheet_to_json<Record<string, any>>(ws);
        let count = 0;
        data.forEach((row) => {
          const name = String(row['Material'] ?? row['Name'] ?? '').trim();
          if (!name) return;
          upsertMaterial({
            id: 'm-' + Math.random().toString(36).slice(2, 8),
            name,
            category: String(row['Category'] ?? 'Other'),
            unit: String(row['Unit'] ?? 'Nos'),
            minStockLevel: Number(row['Min Stock'] ?? row['Min Stock Level'] ?? 0),
            unitRate: Number(row['Unit Rate'] ?? row['Unit Rate (INR)'] ?? 0),
            hsnCode: String(row['HSN'] ?? row['HSN Code'] ?? ''),
            description: '',
            active: true,
          });
          count++;
        });
        toast.success(`Imported ${count} materials`);
      } catch (err) {
        toast.error('Failed to parse Excel file');
      }
    };
    reader.readAsArrayBuffer(f);
    if (importRef.current) importRef.current.value = '';
  }

  const columns = rows.length ? Object.keys(rows[0] as any) : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row gap-2 lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1 card p-1.5">
          {reports.map((r) => (
            <button
              key={r.id}
              onClick={() => setReport(r.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                report === r.id ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input ref={importRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={importMaterials} />
          <button className="btn-secondary" onClick={() => importRef.current?.click()}>
            <Upload size={15} /> Import Materials
          </button>
          <button className="btn-primary" onClick={exportExcel} disabled={!rows.length}>
            <FileDown size={15} /> Export Excel
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
          <FileSpreadsheet size={15} />
          <span>{reports.find((x) => x.id === report)?.desc}</span>
          <span className="text-slate-300">·</span>
          <span>{rows.length} rows</span>
        </div>
        <div className="table-wrap overflow-x-auto max-h-[60vh] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-50 z-10">
              <tr>
                {columns.map((c) => <th key={c} className="th">{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 500).map((r, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  {columns.map((c) => {
                    const val = (r as any)[c];
                    const isNumeric = typeof val === 'number';
                    const isMoney = c.includes('Value') || c.includes('Rate');
                    return (
                      <td key={c} className={`td ${isNumeric ? 'text-right' : ''}`}>
                        {isMoney && isNumeric ? formatINR(val) : isNumeric ? formatNumber(val) : String(val ?? '')}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {rows.length > 500 && (
                <tr><td colSpan={columns.length} className="td text-center text-slate-400 py-2">
                  ... {rows.length - 500} more rows (exportable)
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
