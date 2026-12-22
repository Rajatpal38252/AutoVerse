import { SearchX } from 'lucide-react';

export default function EmptyState({
  icon: Icon = SearchX,
  title = 'No results found',
  description = 'Try adjusting your filters or search criteria.',
  action = null,
}) {
  return (
    <div className="surface-card px-6 py-14 text-center flex flex-col items-center">
      <div className="h-14 w-14 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] dark:text-[#38BDF8] flex items-center justify-center mb-4">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="font-heading text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-[#94A3B8] max-w-md mt-1.5">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
