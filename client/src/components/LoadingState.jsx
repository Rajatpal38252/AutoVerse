export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 py-16">
      <div className="h-10 w-10 rounded-full border-2 border-[#2563EB]/25 border-t-[#2563EB] animate-spin" />
      <p className="text-sm text-slate-500 dark:text-[#94A3B8]">{label}</p>
    </div>
  );
}

export function VehicleCardSkeleton() {
  return (
    <div className="surface-card overflow-hidden animate-pulse">
      <div className="h-48 bg-slate-200 dark:bg-slate-800" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-6 w-1/3 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        </div>
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl mt-2" />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <VehicleCardSkeleton key={i} />
      ))}
    </div>
  );
}
