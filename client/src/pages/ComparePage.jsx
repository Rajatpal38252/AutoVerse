import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bookmark, GitCompareArrows, Info, Plus, Trash2, X } from 'lucide-react';
import { comparisonAPI, vehicleAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import VehicleImage from '../components/VehicleImage';
import ComparisonCharts from '../components/ComparisonCharts';
import { formatINR, formatSpec, getApiErrorMessage } from '../utils/formatters';

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { selectedVehicles, addVehicle, removeVehicle, replaceAll, clearComparison } = useCompare();

  const [catalog, setCatalog] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [diffOnly, setDiffOnly] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load catalog for picker
  useEffect(() => {
    vehicleAPI
      .list({ limit: 48, sort: 'newest' })
      .then((res) => setCatalog(res.data.data?.vehicles || []))
      .catch(() => {});
  }, []);

  // Load vehicles if ?ids= passed from Comparison History or shared URL
  useEffect(() => {
    const idsParam = searchParams.get('ids');
    if (!idsParam) return;
    const ids = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    if (ids.length === 0) return;

    Promise.all(ids.map((id) => vehicleAPI.getById(id).then((r) => r.data.data.vehicle)))
      .then((cars) => {
        replaceAll(cars.filter(Boolean));
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSaveComparison = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save comparisons to your history.');
      return;
    }
    if (selectedVehicles.length < 2) {
      toast.error('Select at least 2 vehicles to save.');
      return;
    }
    setSaving(true);
    try {
      await comparisonAPI.save({
        vehicleIds: selectedVehicles.map((v) => v._id),
      });
      toast.success('Comparison saved to your history!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const hasEV = selectedVehicles.some((v) => v.fuelType === 'Electric');
  const hasICE = selectedVehicles.some((v) => v.fuelType !== 'Electric');

  const specRows = useMemo(() => {
    const rows = [
      {
        label: 'Est. Price (INR)',
        values: selectedVehicles.map((v) => formatINR(v.price)),
      },
      { label: 'Brand', values: selectedVehicles.map((v) => v.brandId?.name || 'N/A') },
      { label: 'Model Year', values: selectedVehicles.map((v) => String(v.year || 'N/A')) },
      { label: 'Body Type', values: selectedVehicles.map((v) => v.bodyType || 'N/A') },
      { label: 'Fuel Type', values: selectedVehicles.map((v) => v.fuelType || 'N/A') },
      {
        label: 'Engine / Motor',
        values: selectedVehicles.map((v) => v.specifications?.engineType || 'N/A'),
      },
      {
        label: 'Horsepower (bhp)',
        values: selectedVehicles.map((v) => formatSpec(v.specifications?.horsepower, 'bhp')),
      },
      {
        label: 'Torque (Nm)',
        values: selectedVehicles.map((v) => formatSpec(v.specifications?.torqueNm, 'Nm')),
      },
      {
        label: 'Transmission',
        values: selectedVehicles.map((v) => v.specifications?.transmission || 'N/A'),
      },
      {
        label: 'Drivetrain',
        values: selectedVehicles.map((v) => v.specifications?.drivetrain || 'N/A'),
      },
      {
        label: '0–100 km/h (s)',
        values: selectedVehicles.map((v) => formatSpec(v.specifications?.accelerationSec, 's')),
      },
      {
        label: 'Top Speed (km/h)',
        values: selectedVehicles.map((v) => formatSpec(v.specifications?.topSpeedKmph, 'km/h')),
      },
      ...(hasICE
        ? [
            {
              label: 'ICE/Hybrid Mileage (km/l)',
              values: selectedVehicles.map((v) =>
                v.fuelType === 'Electric'
                  ? 'N/A (EV)'
                  : formatSpec(v.specifications?.mileageKmpl, 'km/l')
              ),
            },
          ]
        : []),
      ...(hasEV
        ? [
            {
              label: 'Electric Range (km)',
              values: selectedVehicles.map((v) =>
                v.fuelType === 'Electric'
                  ? formatSpec(v.specifications?.electricRangeKm, 'km')
                  : 'N/A (Non-EV)'
              ),
            },
            {
              label: 'Battery Capacity (kWh)',
              values: selectedVehicles.map((v) =>
                v.fuelType === 'Electric'
                  ? formatSpec(v.specifications?.batteryCapacityKwh, 'kWh')
                  : 'N/A (Non-EV)'
              ),
            },
          ]
        : []),
      {
        label: 'Seating Capacity',
        values: selectedVehicles.map((v) =>
          formatSpec(v.specifications?.seatingCapacity, 'Seats')
        ),
      },
      {
        label: 'Boot Space (L)',
        values: selectedVehicles.map((v) => formatSpec(v.specifications?.bootSpaceLiters, 'L')),
      },
      {
        label: 'Safety Rating',
        values: selectedVehicles.map((v) =>
          v.specifications?.safetyRating ? `${v.specifications.safetyRating} / 5` : 'Not Rated'
        ),
      },
      {
        label: 'Safety Features',
        values: selectedVehicles.map((v) => (v.features?.safety || []).join(', ') || 'N/A'),
      },
      {
        label: 'Tech Features',
        values: selectedVehicles.map((v) => (v.features?.technology || []).join(', ') || 'N/A'),
      },
    ];

    return rows.map((row) => ({
      ...row,
      isDifferent: selectedVehicles.length >= 2 && new Set(row.values).size > 1,
    }));
  }, [selectedVehicles, hasEV, hasICE]);

  const visibleRows = diffOnly ? specRows.filter((r) => r.isDifferent) : specRows;

  const filteredCatalog = catalog.filter((car) => {
    const label = `${car.brandId?.name || ''} ${car.model} ${car.variant}`.toLowerCase();
    return label.includes(pickerSearch.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold">Compare Vehicles</h1>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
            Compare 2 or 3 vehicles side by side using normalized measurement units. No arbitrary
            winner scores assigned.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedVehicles.length >= 2 && (
            <>
              <label className="inline-flex items-center gap-2 text-xs font-medium surface-card px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={diffOnly}
                  onChange={(e) => setDiffOnly(e.target.checked)}
                  className="rounded text-[#2563EB]"
                />
                Show differences only
              </label>
              <button
                type="button"
                onClick={handleSaveComparison}
                disabled={saving}
                className="btn-primary text-sm py-2"
              >
                <Bookmark className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Comparison'}
              </button>
            </>
          )}
          {selectedVehicles.length > 0 && (
            <button
              type="button"
              onClick={clearComparison}
              className="btn-secondary text-sm py-2 text-[#EF4444]"
            >
              <Trash2 className="h-4 w-4" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Vehicle Selection Slots */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[0, 1, 2].map((slot) => {
          const car = selectedVehicles[slot];
          if (!car) {
            return (
              <button
                key={slot}
                type="button"
                onClick={() => setPickerOpen(true)}
                className="surface-card border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#2563EB] min-h-[260px] flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-[#94A3B8] hover:text-[#2563EB] transition-colors"
              >
                <div className="h-12 w-12 rounded-xl bg-[#2563EB]/10 flex items-center justify-center">
                  <Plus className="h-6 w-6 text-[#2563EB] dark:text-[#38BDF8]" />
                </div>
                <span className="font-heading font-semibold text-sm">Add Vehicle {slot + 1}</span>
                <span className="text-xs">Select from catalog</span>
              </button>
            );
          }

          return (
            <div key={car._id} className="surface-card overflow-hidden relative">
              <button
                type="button"
                onClick={() => removeVehicle(car._id)}
                className="absolute top-3 right-3 z-10 h-8 w-8 rounded-full bg-[#080B12]/75 text-white hover:bg-[#EF4444] flex items-center justify-center transition-colors"
                aria-label={`Remove ${car.model}`}
              >
                <X className="h-4 w-4" />
              </button>
              <VehicleImage
                src={car.images?.[0]}
                alt={car.model}
                label={`${car.brandId?.name || ''} ${car.model}`}
                className="w-full h-44"
              />
              <div className="p-4">
                <p className="text-xs font-semibold uppercase text-[#2563EB] dark:text-[#38BDF8]">
                  {car.brandId?.name}
                </p>
                <Link
                  to={`/cars/${car.slug || car._id}`}
                  className="font-heading text-lg font-bold hover:text-[#38BDF8]"
                >
                  {car.model}
                </Link>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">{car.variant}</p>
                <p className="font-heading font-bold text-base mt-2">{formatINR(car.price)}</p>
              </div>
            </div>
          );
        })}
      </div>

      {hasEV && hasICE && (
        <div className="surface-panel p-4 mb-6 flex items-start gap-2.5 text-xs text-slate-600 dark:text-[#94A3B8]">
          <Info className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
          <span>
            You are comparing Electric and ICE/Hybrid vehicles together. Fuel economy (km/l) and
            electric driving range (km) are listed in separate rows so unrelated efficiency metrics
            are not mixed directly.
          </span>
        </div>
      )}

      {/* Comparison Table */}
      {selectedVehicles.length >= 2 ? (
        <>
          <div className="surface-card overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#111827]">
                  <th className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500 w-48">
                    Specification
                  </th>
                  {selectedVehicles.map((v) => (
                    <th key={v._id} className="p-4 font-heading font-bold text-sm">
                      {v.brandId?.name} {v.model}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr
                    key={row.label}
                    className={`border-b border-slate-200/70 dark:border-slate-800/70 ${
                      row.isDifferent ? 'bg-[#2563EB]/5 dark:bg-[#2563EB]/10' : ''
                    }`}
                  >
                    <td className="p-4 text-xs font-semibold text-slate-600 dark:text-[#94A3B8] align-top">
                      <div className="flex items-center gap-2">
                        {row.label}
                        {row.isDifferent && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" title="Differs" />
                        )}
                      </div>
                    </td>
                    {row.values.map((val, idx) => (
                      <td
                        key={`${row.label}-${idx}`}
                        className="p-4 text-sm text-slate-900 dark:text-[#F8FAFC] align-top"
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ComparisonCharts vehicles={selectedVehicles} />
        </>
      ) : (
        <div className="surface-card p-10 text-center">
          <GitCompareArrows className="h-10 w-10 text-[#38BDF8] mx-auto mb-3" />
          <h2 className="font-heading text-xl font-bold">Select at least 2 vehicles</h2>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1 mb-5">
            Click any empty slot above to pick models and unlock side-by-side comparison charts.
          </p>
          <button type="button" onClick={() => setPickerOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Choose Vehicles
          </button>
        </div>
      )}

      {/* Picker Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="surface-card w-full max-w-2xl max-h-[80vh] flex flex-col p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-bold">Add Vehicle to Compare</h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              placeholder="Search models by brand or name..."
              className="input-field mb-4"
            />
            <div className="overflow-y-auto space-y-2 pr-1">
              {filteredCatalog.map((car) => {
                const alreadyAdded = selectedVehicles.some((v) => v._id === car._id);
                return (
                  <div
                    key={car._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase text-[#2563EB] dark:text-[#38BDF8]">
                        {car.brandId?.name}
                      </p>
                      <p className="font-heading font-semibold text-sm truncate">
                        {car.model} — {car.variant}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                        {formatINR(car.price)} • {car.fuelType} • {car.specifications?.horsepower} bhp
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyAdded || selectedVehicles.length >= 3}
                      onClick={() => {
                        addVehicle(car);
                        setPickerOpen(false);
                      }}
                      className="btn-primary text-xs py-1.5 px-3 shrink-0"
                    >
                      {alreadyAdded ? 'Added' : 'Select'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
