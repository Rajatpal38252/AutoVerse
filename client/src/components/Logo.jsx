export default function Logo({ showTagline = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#080B12" />
        <rect x="2" y="2" width="60" height="60" rx="14" stroke="#2563EB" strokeWidth="2.5" strokeOpacity="0.85" />
        <path d="M16 42L27 18H33L44 42H37.5L35 36.2H25L22.5 42H16ZM27 31H33L30 24L27 31Z" fill="#F8FAFC" />
        <path d="M36 42L48 22H52L42 42H36Z" fill="#38BDF8" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-heading font-bold tracking-tight ${textSize} text-slate-900 dark:text-[#F8FAFC]`}>
          Auto<span className="text-[#2563EB] dark:text-[#38BDF8]">Verse</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium tracking-wider uppercase text-slate-500 dark:text-[#94A3B8] mt-1">
            Discover. Compare. Drive.
          </span>
        )}
      </div>
    </div>
  );
}
