import { useState } from 'react';
import { Upload, RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/store';

export function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const resetAll = useStore((s) => s.resetAll);
  const [local, setLocal] = useState(settings);

  function onLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLocal((s) => ({ ...s, logoUrl: reader.result as string }));
    };
    reader.readAsDataURL(f);
  }

  function save() {
    setSettings(local);
    toast.success('Settings saved');
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="card p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-4">Company Profile</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 flex items-center gap-4">
            <img src={local.logoUrl} alt="Logo" className="w-16 h-16 rounded-lg object-cover bg-slate-100 border border-slate-200" />
            <label className="btn-secondary cursor-pointer">
              <Upload size={15} /> Change Logo
              <input type="file" accept="image/*" className="hidden" onChange={onLogoUpload} />
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="label">Company Name</label>
            <input className="input" value={local.companyName} onChange={(e) => setLocal({ ...local, companyName: e.target.value })} />
          </div>
          <div>
            <label className="label">Currency</label>
            <select className="input" value={local.currency} onChange={(e) => setLocal({
              ...local,
              currency: e.target.value,
              currencySymbol: e.target.value === 'INR' ? '₹' : e.target.value === 'USD' ? '$' : local.currencySymbol,
            })}>
              <option value="INR">INR (Indian Rupee)</option>
              <option value="USD">USD (US Dollar)</option>
              <option value="AED">AED (UAE Dirham)</option>
            </select>
          </div>
          <div>
            <label className="label">Currency Symbol</label>
            <input className="input" value={local.currencySymbol} onChange={(e) => setLocal({ ...local, currencySymbol: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-4">Inventory Defaults</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Global Minimum Stock Threshold</label>
            <input type="number" className="input"
              value={local.globalMinStockThreshold}
              onChange={(e) => setLocal({ ...local, globalMinStockThreshold: Number(e.target.value) })} />
            <div className="text-[11px] text-slate-500 mt-1">Used when a material has no specific min stock level set.</div>
          </div>
        </div>
      </div>

      <div className="card p-5 border-red-200">
        <h3 className="text-sm font-bold text-slate-900 mb-1">Data Reset</h3>
        <p className="text-xs text-slate-500 mb-3">
          Restores all demo data to original seed values. Use this to reset the demo for a fresh walkthrough.
        </p>
        <button
          className="btn-secondary text-red-700 border-red-200 hover:bg-red-50"
          onClick={() => {
            if (confirm('Reset all data to demo seed? This cannot be undone.')) {
              resetAll();
              toast.success('Demo data reset');
              setLocal(useStore.getState().settings);
            }
          }}
        >
          <RotateCcw size={15} /> Reset Demo Data
        </button>
      </div>

      <div className="flex justify-end gap-2 pt-4 sticky bottom-0">
        <button className="btn-primary" onClick={save}>
          <Save size={15} /> Save Settings
        </button>
      </div>
    </div>
  );
}
