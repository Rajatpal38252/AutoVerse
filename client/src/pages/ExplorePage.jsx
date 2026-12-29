import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, ChevronLeft, ChevronRight, RefreshCw, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { brandAPI, vehicleAPI } from '../services/api';
import VehicleCard from '../components/VehicleCard';
import { GridSkeleton } from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { BODY_TYPES, FUEL_TYPES, TRANSMISSIONS, getApiErrorMessage } from '../utils/formatters';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [brands, setBrands] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const queryState = useMemo(
    () => ({
      search: searchParams.get('search') || '',
      brand: searchParams.get('brand') || '',
      bodyType: searchParams.get('bodyType') || '',
      fuelType: searchParams.get('fuelType') || '',
      transmission: searchParams.get('transmission') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      minHp: searchParams.get('minHp') || '',
      seats: searchParams.get('seats') || '',
      electric: searchParams.get('electric') || '',
      featured: searchParams.get('featured') || '',
      sort: searchParams.get('sort') || 'newest',
      page: Number(searchParams.get('page')) || 1,
    }),
    [searchParams]
  );

  const [searchInput, setSearchInput] = useState(queryState.search);

  useEffect(() => {
    setSearchInput(queryState.search);
  }, [queryState.search]);

  useEffect(() => {
    brandAPI
      .list()
      .then((res) => setBrands(res.data.data?.brands || []))
      .catch(() => {});
  }, []);

  const [slowLoad, setSlowLoad] = useState(false);

  const loadVehicles = useCallback(() => {
    setLoading(true);
    setSlowLoad(false);
    setError('');
    const params = { ...queryState, limit: 12 };
    Object.keys(params).forEach((k) => {
      if (params[k] === '' || params[k] === null || params[k] === undefined) delete params[k];
    });

    const slowTimer = setTimeout(() => setSlowLoad(true), 4000);
    return vehicleAPI
      .list(params)
      .then((res) => {
        setVehicles(res.data.data?.vehicles || []);
        setMeta(res.data.meta || { total: 0, page: 1, totalPages: 1 });
      })
      .catch((err) => {
        setVehicles([]);
        setMeta({ total: 0, page: 1, totalPages: 1 });
        setError(
          getApiErrorMessage(
            err,
            'Could not reach the AutoVerse backend API. Please try again in a moment.'
          )
        );
      })
      .finally(() => {
        clearTimeout(slowTimer);
        setSlowLoad(false);
        setLoading(false);
      });
  }, [queryState]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const activeFilterCount = [
    queryState.brand,
    queryState.bodyType,
    queryState.fuelType,
    queryState.transmission,
    queryState.minPrice,
    queryState.maxPrice,
    queryState.minHp,
    queryState.seats,
    queryState.electric,
    queryState.featured,
  ].filter(Boolean).length;

  const FilterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold">Filters</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] flex items-center gap-1 hover:underline"
          >
            <RotateCcw className="h-3 w-3" /> Reset ({activeFilterCount})
          </button>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
          Brand
        </label>
        <select
          className="input-field"
          value={queryState.brand}
          onChange={(e) => updateParam('brand', e.target.value)}
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b._id} value={b.slug}>
              {b.name} ({b.vehicleCount})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
          Body Type
        </label>
        <select
          className="input-field"
          value={queryState.bodyType}
          onChange={(e) => updateParam('bodyType', e.target.value)}
        >
          <option value="">All Body Types</option>
          {BODY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
          Fuel Type
        </label>
        <select
          className="input-field"
          value={queryState.fuelType}
          onChange={(e) => updateParam('fuelType', e.target.value)}
        >
          <option value="">All Fuel Types</option>
          {FUEL_TYPES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
          Transmission
        </label>
        <select
          className="input-field"
          value={queryState.transmission}
          onChange={(e) => updateParam('transmission', e.target.value)}
        >
          <option value="">All Transmissions</option>
          {TRANSMISSIONS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
          Price Range (INR)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            step="100000"
            placeholder="Min ₹"
            value={queryState.minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            className="input-field"
          />
          <input
            type="number"
            min="0"
            step="100000"
            placeholder="Max ₹"
            value={queryState.maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
          Minimum Horsepower (bhp)
        </label>
        <input
          type="number"
          min="0"
          step="25"
          placeholder="e.g. 150"
          value={queryState.minHp}
          onChange={(e) => updateParam('minHp', e.target.value)}
          className="input-field"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
          Minimum Seats
        </label>
        <select
          className="input-field"
          value={queryState.seats}
          onChange={(e) => updateParam('seats', e.target.value)}
        >
          <option value="">Any Seating</option>
          <option value="4">4+ Seats</option>
          <option value="5">5+ Seats</option>
          <option value="6">6+ Seats</option>
          <option value="7">7+ Seats</option>
        </select>
      </div>

      <label className="flex items-center gap-2.5 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={queryState.electric === 'true'}
          onChange={(e) => updateParam('electric', e.target.checked ? 'true' : '')}
          className="rounded border-slate-400 text-[#2563EB] focus:ring-[#2563EB]"
        />
        <span>Electric Vehicles Only</span>
      </label>

      <label className="flex items-center gap-2.5 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={queryState.featured === 'true'}
          onChange={(e) => updateParam('featured', e.target.checked ? 'true' : '')}
          className="rounded border-slate-400 text-[#2563EB] focus:ring-[#2563EB]"
        />
        <span>Featured Models Only</span>
      </label>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold">Explore Vehicles</h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
          Server-side filtered discovery across our MongoDB vehicle catalog. Shareable via URL query
          parameters.
        </p>
      </div>

      {/* Top Search & Sort Bar */}
      <div className="surface-card p-4 mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search model, variant, brand, or body type..."
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary py-2 px-4 shrink-0">
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <select
            value={queryState.sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort vehicles"
            className="input-field w-auto"
          >
            <option value="newest">Newest Additions</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="power_desc">Power: High to Low</option>
            <option value="rating_desc">Highest Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            className="lg:hidden btn-secondary py-2 px-3 shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="surface-card p-5 sticky top-24">{FilterPanel}</div>
        </aside>

        {/* Mobile Drawer */}
        {filtersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/60" onClick={() => setFiltersOpen(false)} />
            <div className="relative ml-auto w-80 max-w-full bg-white dark:bg-[#111827] h-full p-5 overflow-y-auto shadow-2xl">
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {FilterPanel}
            </div>
          </div>
        )}

        {/* Results */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-4 text-sm text-slate-500 dark:text-[#94A3B8]">
            <span>
              Showing <strong className="text-slate-900 dark:text-[#F8FAFC]">{vehicles.length}</strong>{' '}
              of <strong className="text-slate-900 dark:text-[#F8FAFC]">{meta.total}</strong> vehicles
            </span>
            {queryState.page > 1 && <span>Page {meta.page}</span>}
          </div>

          {loading ? (
            <div>
              {slowLoad && (
                <div className="surface-panel p-3.5 mb-5 text-xs text-slate-600 dark:text-[#94A3B8] flex items-center gap-2">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#38BDF8] shrink-0" />
                  Waking up the backend service — free-tier cold starts can take up to 50 seconds...
                </div>
              )}
              <GridSkeleton count={6} />
            </div>
          ) : error ? (
            <div className="surface-card p-8 border-amber-500/40 text-center">
              <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-3" />
              <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                Unable to load vehicles
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#94A3B8] max-w-lg mx-auto mt-1.5">
                {error}
              </p>
              <button type="button" onClick={loadVehicles} className="btn-primary mt-5">
                <RefreshCw className="h-4 w-4" /> Retry
              </button>
            </div>
          ) : vehicles.length === 0 ? (
            <EmptyState
              title="No matching vehicles found"
              description="Try widening your price range, clearing filters, or searching for another model."
              action={
                <button type="button" onClick={resetFilters} className="btn-primary">
                  Reset All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {vehicles.map((vehicle) => (
                  <VehicleCard key={vehicle._id} vehicle={vehicle} />
                ))}
              </div>

              {meta.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={meta.page <= 1}
                    onClick={() => updateParam('page', String(meta.page - 1))}
                    className="btn-secondary py-2 px-4"
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </button>
                  <span className="text-sm font-medium text-slate-600 dark:text-[#94A3B8]">
                    Page {meta.page} of {meta.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => updateParam('page', String(meta.page + 1))}
                    className="btn-secondary py-2 px-4"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
