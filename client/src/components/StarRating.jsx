import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange = null, size = 'sm', count = null }) {
  const stars = [1, 2, 3, 4, 5];
  const iconClass = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <div className="inline-flex items-center gap-1">
      {stars.map((star) => {
        const filled = star <= Math.round(value);
        if (onChange) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={`Rate ${star} stars`}
              className="focus:outline-none transition-transform hover:scale-110"
            >
              <Star
                className={`${iconClass} ${
                  filled ? 'fill-amber-400 text-amber-400' : 'text-slate-400 dark:text-slate-600'
                }`}
              />
            </button>
          );
        }
        return (
          <Star
            key={star}
            className={`${iconClass} ${
              filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'
            }`}
          />
        );
      })}
      {count !== null && (
        <span className="text-xs text-slate-500 dark:text-[#94A3B8] ml-1">
          {value > 0 ? Number(value).toFixed(1) : 'New'} {count > 0 ? `(${count})` : ''}
        </span>
      )}
    </div>
  );
}
