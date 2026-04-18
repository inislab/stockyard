import { useState } from 'react';
import { Package, Building2, Briefcase, Layers, Ruler, MapPin, Target, Users2 } from 'lucide-react';
import { MaterialsTab } from '@/components/masters/MaterialsTab';
import { VendorsTab } from '@/components/masters/VendorsTab';
import { ProjectsTab } from '@/components/masters/ProjectsTab';
import { SimpleListTab } from '@/components/masters/SimpleListTab';

const TABS = [
  { id: 'materials', label: 'Materials', icon: <Package size={15} /> },
  { id: 'vendors', label: 'Vendors', icon: <Building2 size={15} /> },
  { id: 'projects', label: 'Projects', icon: <Briefcase size={15} /> },
  { id: 'categories', label: 'Categories', icon: <Layers size={15} /> },
  { id: 'units', label: 'Units', icon: <Ruler size={15} /> },
  { id: 'workAreas', label: 'Work Areas', icon: <MapPin size={15} /> },
  { id: 'purposes', label: 'Purposes', icon: <Target size={15} /> },
  { id: 'departments', label: 'Departments', icon: <Users2 size={15} /> },
] as const;

type TabId = typeof TABS[number]['id'];

export function Masters() {
  const [tab, setTab] = useState<TabId>('materials');

  return (
    <div className="space-y-4">
      <div className="card p-1.5 overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'materials' && <MaterialsTab />}
      {tab === 'vendors' && <VendorsTab />}
      {tab === 'projects' && <ProjectsTab />}
      {tab === 'categories' && <SimpleListTab listKey="categories" label="Category" />}
      {tab === 'units' && <SimpleListTab listKey="units" label="Unit" />}
      {tab === 'workAreas' && <SimpleListTab listKey="workAreas" label="Work Area" />}
      {tab === 'purposes' && <SimpleListTab listKey="purposes" label="Purpose" />}
      {tab === 'departments' && <SimpleListTab listKey="departments" label="Department" />}
    </div>
  );
}
