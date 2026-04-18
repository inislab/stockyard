import { PackageOpen } from 'lucide-react';

export function EmptyState({
  title = 'No records yet',
  message = 'Click the button above to add your first entry.',
  icon,
}: {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="text-center py-14 px-6">
      <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 grid place-items-center text-slate-400 mb-3">
        {icon ?? <PackageOpen size={24} />}
      </div>
      <h3 className="text-sm font-semibold text-slate-900 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 max-w-sm mx-auto">{message}</p>
    </div>
  );
}
