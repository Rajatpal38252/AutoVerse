import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { brandAPI, vehicleAPI } from '../../services/api';
import { PageLoader } from '../../components/LoadingState';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
  formatLakhs,
  getApiErrorMessage,
} from '../../utils/formatters';

const EMPTY_FORM = {
  brandId: '',
  model: '',
  variant: '',
  year: 2025,
  price: 1500000,
  description: '',
  bodyType: 'SUV',
  fuelType: 'Petrol',
  featured: false,
  imageUrl: '',
  specifications: {
    engineType: '1.5L Turbo Petrol',
    displacementCc: 1498,
    horsepower: 150,
    torqueNm: 250,
    transmission: 'Automatic',
    drivetrain: 'FWD',
    topSpeedKmph: 190,
    accelerationSec: 9.5,
    mileageKmpl: 16.5,
    electricRangeKm: '',
    batteryCapacityKwh: '',
    seatingCapacity: 5,
    bootSpaceLiters: 420,
    safetyRating: 5,
  },
};

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadVehicles = async (currentPage = page, q = search) => {
    setLoading(true);
    try {
      const [vRes, bRes] = await Promise.all([
        vehicleAPI.list({ page: currentPage, limit: 12, search: q || undefined, sort: 'newest' }),
        brandAPI.list(),
      ]);
      setVehicles(vRes.data.data?.vehicles || []);
      setMeta(vRes.data.meta || { total: 0, totalPages: 1 });
      setBrands(bRes.data.data?.brands || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles(page, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, brandId: brands[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (car) => {
    setEditingId(car._id);
    setForm({
      brandId: car.brandId?._id || car.brandId,
      model: car.model,
      variant: car.variant,
      year: car.year,
      price: car.price,
      description: car.description,
      bodyType: car.bodyType,
      fuelType: car.fuelType,
      featured: Boolean(car.featured),
      imageUrl: car.images?.[0] || '',
      specifications: {
        engineType: car.specifications?.engineType || '',
        displacementCc: car.specifications?.displacementCc ?? '',
        horsepower: car.specifications?.horsepower || 100,
        torqueNm: car.specifications?.torqueNm || 150,
        transmission: car.specifications?.transmission || 'Automatic',
        drivetrain: car.specifications?.drivetrain || 'FWD',
        topSpeedKmph: car.specifications?.topSpeedKmph ?? '',
        accelerationSec: car.specifications?.accelerationSec ?? '',
        mileageKmpl: car.specifications?.mileageKmpl ?? '',
        electricRangeKm: car.specifications?.electricRangeKm ?? '',
        batteryCapacityKwh: car.specifications?.batteryCapacityKwh ?? '',
        seatingCapacity: car.specifications?.seatingCapacity || 5,
        bootSpaceLiters: car.specifications?.bootSpaceLiters ?? '',
        safetyRating: car.specifications?.safetyRating ?? '',
      },
    });
    setModalOpen(true);
  };

  const handleSpecChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      specifications: { ...prev.specifications, [key]: value },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const numOrNull = (val) => (val === '' || val === null || val === undefined ? null : Number(val));
    const payload = {
      brandId: form.brandId,
      model: form.model,
      variant: form.variant,
      year: Number(form.year),
      price: Number(form.price),
      description: form.description,
      bodyType: form.bodyType,
      fuelType: form.fuelType,
      featured: form.featured,
      images: form.imageUrl ? [form.imageUrl] : [],
      specifications: {
        engineType: form.specifications.engineType,
        displacementCc: numOrNull(form.specifications.displacementCc),
        horsepower: Number(form.specifications.horsepower),
        torqueNm: Number(form.specifications.torqueNm),
        transmission: form.specifications.transmission,
        drivetrain: form.specifications.drivetrain,
        topSpeedKmph: numOrNull(form.specifications.topSpeedKmph),
        accelerationSec: numOrNull(form.specifications.accelerationSec),
        mileageKmpl: numOrNull(form.specifications.mileageKmpl),
        electricRangeKm: numOrNull(form.specifications.electricRangeKm),
        batteryCapacityKwh: numOrNull(form.specifications.batteryCapacityKwh),
        seatingCapacity: Number(form.specifications.seatingCapacity),
        bootSpaceLiters: numOrNull(form.specifications.bootSpaceLiters),
        safetyRating: numOrNull(form.specifications.safetyRating),
      },
    };

    try {
      if (editingId) {
        await vehicleAPI.update(editingId, payload);
        toast.success('Vehicle updated!');
      } else {
        await vehicleAPI.create(payload);
        toast.success('Vehicle added!');
      }
      setModalOpen(false);
      await loadVehicles(page, search);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await vehicleAPI.remove(deleteTarget._id);
      toast.success('Vehicle deleted.');
      setDeleteTarget(null);
      await loadVehicles(page, search);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold">Manage Vehicles</h1>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
            Create, edit, feature, or remove vehicles ({meta.total} total).
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add Vehicle
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          loadVehicles(1, search);
        }}
        className="surface-card p-3 flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vehicles by model or brand..."
            className="input-field pl-10"
          />
        </div>
        <button type="submit" className="btn-secondary">
          Search
        </button>
      </form>

      {loading ? (
        <PageLoader label="Loading vehicles..." />
      ) : (
        <div className="surface-card overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 bg-slate-100/70 dark:bg-[#111827]">
                <th className="p-4">Vehicle</th>
                <th className="p-4">Segment</th>
                <th className="p-4">Price</th>
                <th className="p-4">Power</th>
                <th className="p-4">Featured</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {vehicles.map((car) => (
                <tr key={car._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="p-4">
                    <p className="font-heading font-semibold">
                      {car.brandId?.name} {car.model}
                    </p>
                    <p className="text-xs text-slate-500">
                      {car.variant} • {car.year}
                    </p>
                  </td>
                  <td className="p-4 text-xs">
                    {car.bodyType} / {car.fuelType}
                  </td>
                  <td className="p-4 font-medium">{formatLakhs(car.price)}</td>
                  <td className="p-4 text-xs">{car.specifications?.horsepower} bhp</td>
                  <td className="p-4">
                    {car.featured ? (
                      <span className="badge bg-[#2563EB]/15 text-[#38BDF8]">
                        <Star className="h-3 w-3 fill-current" /> Featured
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Standard</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(car)}
                      className="btn-ghost p-2"
                      aria-label={`Edit ${car.model}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(car)}
                      className="btn-ghost p-2 text-[#EF4444]"
                      aria-label={`Delete ${car.model}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="flex justify-center items-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-secondary text-xs py-2"
          >
            Previous
          </button>
          <span className="text-xs text-slate-500">
            Page {page} of {meta.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-secondary text-xs py-2"
          >
            Next
          </button>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="surface-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading text-xl font-bold">
                {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Brand</label>
                  <select
                    required
                    value={form.brandId}
                    onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select Brand</option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Model</label>
                  <input
                    required
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Variant</label>
                  <input
                    required
                    value={form.variant}
                    onChange={(e) => setForm({ ...form, variant: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Year</label>
                  <input
                    type="number"
                    required
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Price (INR)</label>
                  <input
                    type="number"
                    required
                    min="100000"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Body Type</label>
                  <select
                    value={form.bodyType}
                    onChange={(e) => setForm({ ...form, bodyType: e.target.value })}
                    className="input-field"
                  >
                    {BODY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Fuel Type</label>
                  <select
                    value={form.fuelType}
                    onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
                    className="input-field"
                  >
                    {FUEL_TYPES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Transmission</label>
                  <select
                    value={form.specifications.transmission}
                    onChange={(e) => handleSpecChange('transmission', e.target.value)}
                    className="input-field"
                  >
                    {TRANSMISSIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Horsepower (bhp)</label>
                  <input
                    type="number"
                    required
                    value={form.specifications.horsepower}
                    onChange={(e) => handleSpecChange('horsepower', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Torque (Nm)</label>
                  <input
                    type="number"
                    required
                    value={form.specifications.torqueNm}
                    onChange={(e) => handleSpecChange('torqueNm', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Seats</label>
                  <input
                    type="number"
                    required
                    min="2"
                    max="9"
                    value={form.specifications.seatingCapacity}
                    onChange={(e) => handleSpecChange('seatingCapacity', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Image URL</label>
                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="input-field"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded text-[#2563EB]"
                />
                <span>Feature on Homepage</span>
              </label>

              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Update Vehicle' : 'Create Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Vehicle"
        message={`Delete ${deleteTarget?.brandId?.name || ''} ${deleteTarget?.model || ''}? Associated reviews, favourites, and comparisons referencing it will also be removed.`}
        confirmLabel="Delete Vehicle"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
