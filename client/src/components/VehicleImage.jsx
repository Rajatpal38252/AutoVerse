import { useState } from 'react';
import { CarFront } from 'lucide-react';

export default function VehicleImage({ src, alt, className = '', label = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-[#111827] to-[#080B12] text-slate-400 ${className}`}
        role="img"
        aria-label={alt}
      >
        <CarFront className="h-12 w-12 text-[#38BDF8]/70 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium text-slate-300 px-3 text-center truncate max-w-full">
          {label || alt || 'AutoVerse Vehicle'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
