import { Link } from 'react-router-dom';
import { Fuel, Gauge, GitCompareArrows, Heart, Star, Users, Zap } from 'lucide-react';
import VehicleImage from './VehicleImage';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { formatLakhs } from '../utils/formatters';

export default function VehicleCard({ vehicle }) {
  const { favouriteIds, toggleFavourite } = useAuth();
  const { isSelected, toggleVehicle } = useCompare();

  if (!vehicle) return null;

  const brandName = vehicle.brandId?.name || 'AutoVerse';
  const specs = vehicle.specifications || {};
  const isFav = favouriteIds.has(vehicle._id);
  const compared = isSelected(vehicle._id);
  const isEV = vehicle.fuelType === 'Electric';

  return (
    <article className="surface-card overflow-hidden group flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-[#2563EB]/50">
      <div className="relative h-48 overflow-hidden bg-slate-900">
        <Link to={`/cars/${vehicle.slug || vehicle._id}`} className="block h-full w-full">
          <VehicleImage
            src={vehicle.images?.[0]}
            alt={`${brandName} ${vehicle.model}`}
            label={`${brandName} ${vehicle.model}`}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {vehicle.featured && (
            <span className="badge bg-[#2563EB] text-white shadow">Featured</span>
          )}
          <span
            className={`badge backdrop-blur-md ${
              isEV
                ? 'bg-[#22C55E]/90 text-slate-950'
                : 'bg-[#080B12]/75 text-[#F8FAFC] border border-white/10'
            }`}
          >
            {isEV && <Zap className="h-3 w-3" />}
            {vehicle.fuelType}
          </span>
        </div>

        {/* Actions */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavourite(vehicle._id)}
            aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
            className={`h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors ${
              isFav
                ? 'bg-[#EF4444] text-white'
                : 'bg-[#080B12]/70 text-white hover:bg-[#080B12]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleVehicle(vehicle)}
            aria-label={compared ? 'Remove from compare' : 'Add to compare'}
            className={`h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors ${
              compared
                ? 'bg-[#38BDF8] text-slate-950'
                : 'bg-[#080B12]/70 text-white hover:bg-[#080B12]'
            }`}
          >
            <GitCompareArrows className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#94A3B8]">
          <span className="font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8]">
            {brandName}
          </span>
          <span>
            {vehicle.year} • {vehicle.bodyType}
          </span>
        </div>

        <Link
          to={`/cars/${vehicle.slug || vehicle._id}`}
          className="mt-1 font-heading text-lg font-bold text-slate-900 dark:text-[#F8FAFC] hover:text-[#2563EB] dark:hover:text-[#38BDF8] transition-colors line-clamp-1"
        >
          {vehicle.model}
        </Link>
        <p className="text-xs text-slate-500 dark:text-[#94A3B8] line-clamp-1">{vehicle.variant}</p>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div>
            <span className="font-heading text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              {formatLakhs(vehicle.price)}
            </span>
            <span className="block text-[11px] text-slate-400 dark:text-slate-500">
              Est. ex-showroom
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-[#94A3B8]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{vehicle.ratingAverage > 0 ? vehicle.ratingAverage.toFixed(1) : 'New'}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div className="flex flex-col items-center rounded-lg bg-slate-100 dark:bg-[#0D1320] py-2 px-1">
            <Gauge className="h-3.5 w-3.5 text-[#38BDF8] mb-0.5" />
            <span className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
              {specs.horsepower ? `${specs.horsepower} bhp` : 'N/A'}
            </span>
          </div>
          <div className="flex flex-col items-center rounded-lg bg-slate-100 dark:bg-[#0D1320] py-2 px-1">
            {isEV ? (
              <Zap className="h-3.5 w-3.5 text-[#22C55E] mb-0.5" />
            ) : (
              <Fuel className="h-3.5 w-3.5 text-[#2563EB] mb-0.5" />
            )}
            <span className="font-semibold text-slate-900 dark:text-[#F8FAFC] truncate max-w-full">
              {isEV
                ? specs.electricRangeKm
                  ? `${specs.electricRangeKm} km`
                  : 'N/A'
                : specs.mileageKmpl
                  ? `${specs.mileageKmpl} km/l`
                  : 'N/A'}
            </span>
          </div>
          <div className="flex flex-col items-center rounded-lg bg-slate-100 dark:bg-[#0D1320] py-2 px-1">
            <Users className="h-3.5 w-3.5 text-slate-400 mb-0.5" />
            <span className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
              {specs.seatingCapacity ? `${specs.seatingCapacity} Seats` : 'N/A'}
            </span>
          </div>
        </div>

        <Link
          to={`/cars/${vehicle.slug || vehicle._id}`}
          className="btn-secondary mt-4 w-full text-sm py-2"
        >
          View Specifications
        </Link>
      </div>
    </article>
  );
}
