import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, TrendingUp, TrendingDown, AlertTriangle, Warehouse,
  IndianRupee, ArrowRight,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  Legend, LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';
import { useStore, computeStock } from '@/store';
import { formatINR, formatNumber, formatDate } from '@/lib/utils';

export function Dashboard() {
  const materials = useStore((s) => s.materials);
  const grns = useStore((s) => s.grns);
  const issues = useStore((s) => s.issues);

  const adjustments = useStore((s) => s.adjustments);
  const stock = useMemo(() => computeStock(materials, grns, issues, adjustments), [materials, grns, issues, adjustments]);

  const kpis = useMemo(() => {
    const totalMaterials = materials.length;
    const lowStock = stock.filter((s) => s.stockAlert !== 'OK').length;
    const totalValue = stock.reduce((acc, s) => acc + s.value, 0);

    const today = new Date().toISOString().slice(0, 10);
    const todayGRNs = grns.filter((g) => g.date.slice(0, 10) === today).length;
    const todayIssues = issues.filter((i) => i.date.slice(0, 10) === today).length;

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    const last30GRNs = grns.filter((g) => new Date(g.date) >= cutoff);
    const last30Issues = issues.filter((i) => new Date(i.date) >= cutoff);
    const grnValue = last30GRNs.reduce(
      (acc, g) => acc + g.items.reduce((a, it) => a + it.acceptedQty * it.unitRate, 0),
      0,
    );
    const pendingApprovals = issues.filter((i) => i.approvalStatus === 'Pending').length;
    const pendingAdjustments = adjustments.filter((a) => a.approvalStatus === 'Pending').length;
    return {
      totalMaterials, lowStock, totalValue, todayGRNs, todayIssues,
      last30GRNs: last30GRNs.length, last30Issues: last30Issues.length,
      grnValue, pendingApprovals, pendingAdjustments,
    };
  }, [materials, stock, grns, issues, adjustments]);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    stock.forEach((s) => map.set(s.category, (map.get(s.category) || 0) + s.value));
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [stock]);

  const trendData = useMemo(() => {
    const map = new Map<string, { date: string; in: number; out: number }>();
    const makeKey = (d: Date) => {
      const dd = String(d.getDate()).padStart(2, '0');
      const mmm = d.toLocaleString('en-US', { month: 'short' });
      return `${dd} ${mmm}`;
    };
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = makeKey(d);
      map.set(k, { date: k, in: 0, out: 0 });
    }
    grns.forEach((g) => {
      const k = makeKey(new Date(g.date));
      const row = map.get(k);
      if (row) row.in += g.items.reduce((a, it) => a + it.acceptedQty, 0);
    });
    issues.forEach((i) => {
      if (i.approvalStatus === 'Rejected') return;
      const k = makeKey(new Date(i.date));
      const row = map.get(k);
      if (row) row.out += i.items.reduce((a, it) => a + it.issuedQty, 0);
    });
    return Array.from(map.values());
  }, [grns, issues]);

  const lowStockRows = stock
    .filter((s) => s.stockAlert !== 'OK')
    .sort((a, b) => a.currentStock - b.currentStock)
    .slice(0, 8);

  const recentGRNs = [...grns].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const pieColors = ['#0062c4', '#369eff', '#0b7fe8', '#7dbfff', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <KpiCard icon={<Package size={18} />} label="Distinct Materials" value={formatNumber(kpis.totalMaterials)} tone="blue" />
        <KpiCard icon={<Warehouse size={18} />} label="Low / Out of Stock" value={formatNumber(kpis.lowStock)} tone={kpis.lowStock ? 'red' : 'green'} />
        <KpiCard icon={<IndianRupee size={18} />} label="Stock Value" value={formatINR(kpis.totalValue)} tone="amber" />
        <KpiCard icon={<AlertTriangle size={18} />} label="Pending Approvals" value={formatNumber(kpis.pendingApprovals + kpis.pendingAdjustments)} sub={`${kpis.pendingApprovals} issues · ${kpis.pendingAdjustments} adjustments`} tone={(kpis.pendingApprovals + kpis.pendingAdjustments) ? 'amber' : 'green'} />
        <KpiCard icon={<TrendingUp size={18} />} label="GRNs (30 days)" value={formatNumber(kpis.last30GRNs)} sub={`Today: ${kpis.todayGRNs}`} tone="green" />
        <KpiCard icon={<TrendingDown size={18} />} label="Issues (30 days)" value={formatNumber(kpis.last30Issues)} sub={`Today: ${kpis.todayIssues}`} tone="blue" />
        <KpiCard icon={<IndianRupee size={18} />} label="Inward Value (30d)" value={formatINR(kpis.grnValue)} tone="amber" />
        <KpiCard icon={<Package size={18} />} label="Active Projects" value={formatNumber(useStore.getState().projects.filter((p) => p.active).length)} tone="blue" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900">Inflow vs Outflow (last 30 days)</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="in" stroke="#0b7fe8" strokeWidth={2} dot={false} name="Accepted In" />
                <Line type="monotone" dataKey="out" stroke="#f59e0b" strokeWidth={2} dot={false} name="Issued Out" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Stock Value by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
                  {categoryData.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatINR(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1 mt-1">
            {categoryData.map((c, i) => (
              <div key={c.name} className="flex items-center gap-1.5 text-[11px] text-slate-600 truncate">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: pieColors[i % pieColors.length] }} />
                <span className="truncate">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock by category bar */}
      <div className="card p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Current Stock by Category (value)</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip formatter={(v) => formatINR(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="value" fill="#0b7fe8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Low stock + recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Low / Out of Stock</h3>
            <Link to="/stock" className="text-xs text-brand-600 font-medium inline-flex items-center gap-1 hover:underline">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="th">Material</th>
                  <th className="th">Current</th>
                  <th className="th">Min</th>
                  <th className="th">Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStockRows.length === 0 && (
                  <tr><td colSpan={4} className="td text-center text-slate-500 py-6">All materials are adequately stocked ✓</td></tr>
                )}
                {lowStockRows.map((s) => (
                  <tr key={s.materialId} className="hover:bg-slate-50">
                    <td className="td">
                      <div className="font-medium text-slate-900">{s.materialName}</div>
                      <div className="text-[11px] text-slate-500">{s.category}</div>
                    </td>
                    <td className="td">{formatNumber(s.currentStock)} <span className="text-slate-400 text-xs">{s.unit}</span></td>
                    <td className="td text-slate-500">{formatNumber(s.minStockLevel)}</td>
                    <td className="td">
                      {s.stockAlert === 'OUT'
                        ? <span className="badge-red">OUT</span>
                        : <span className="badge-amber">LOW</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Recent GRNs</h3>
            <Link to="/incoming" className="text-xs text-brand-600 font-medium inline-flex items-center gap-1 hover:underline">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="th">GRN No.</th>
                  <th className="th">Date</th>
                  <th className="th">Vendor</th>
                  <th className="th">Items</th>
                </tr>
              </thead>
              <tbody>
                {recentGRNs.map((g) => {
                  const vendor = useStore.getState().vendors.find((v) => v.id === g.vendorId)?.name ?? '—';
                  return (
                    <tr key={g.id} className="hover:bg-slate-50">
                      <td className="td font-medium text-brand-700">
                        <Link to={`/incoming/${g.id}`}>{g.id}</Link>
                      </td>
                      <td className="td text-slate-600">{formatDate(g.date)}</td>
                      <td className="td">{vendor}</td>
                      <td className="td">{g.items.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  icon, label, value, sub, tone = 'blue',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  tone?: 'blue' | 'green' | 'red' | 'amber';
}) {
  const tones: Record<string, string> = {
    blue: 'bg-brand-50 text-brand-700',
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    amber: 'bg-amber-50 text-amber-700',
  };
  return (
    <div className="card p-3.5 lg:p-4 flex items-start gap-3">
      <div className={`w-9 h-9 grid place-items-center rounded-lg shrink-0 ${tones[tone]}`}>{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wide truncate">{label}</div>
        <div className="text-lg lg:text-xl font-bold text-slate-900 mt-0.5 leading-tight truncate">{value}</div>
        {sub && <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}
