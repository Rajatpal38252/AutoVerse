import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  CheckCircle2,
  GitCompareArrows,
  Heart,
  Info,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { reviewAPI, vehicleAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import VehicleImage from '../components/VehicleImage';
import VehicleCard from '../components/VehicleCard';
import StarRating from '../components/StarRating';
import { PageLoader } from '../components/LoadingState';
import { formatDate, formatINR, formatSpec, getApiErrorMessage } from '../utils/formatters';

export default function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, favouriteIds, toggleFavourite } = useAuth();
  const { isSelected, toggleVehicle } = useCompare();

  const [vehicle, setVehicle] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await vehicleAPI.getById(id);
      const found = data.data.vehicle;
      setVehicle(found);
      setRelated(data.data.relatedVehicles || []);

      const revRes = await vehicleAPI.getReviews(found._id);
      setReviews(revRes.data.data?.reviews || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Vehicle not found.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to submit a review.');
      navigate('/login');
      return;
    }
    setSubmitting(true);
    try {
      await vehicleAPI.createReview(vehicle._id, { rating, title, comment });
      toast.success('Review published!');
      setTitle('');
      setComment('');
      setRating(5);
      await loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await reviewAPI.remove(reviewId);
      toast.success('Review deleted.');
      await loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading) return <PageLoader label="Loading vehicle specifications..." />;

  if (error || !vehicle) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold mb-2">Vehicle Not Found</h1>
        <p className="text-slate-500 dark:text-[#94A3B8] mb-6">{error}</p>
        <Link to="/explore" className="btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Explore
        </Link>
      </div>
    );
  }

  const brandName = vehicle.brandId?.name || 'Brand';
  const specs = vehicle.specifications || {};
  const isEV = vehicle.fuelType === 'Electric';
  const isFav = favouriteIds.has(vehicle._id);
  const compared = isSelected(vehicle._id);

  const specRows = [
    ['Engine / Motor', specs.engineType],
    ['Displacement', isEV ? 'Not Applicable (EV)' : formatSpec(specs.displacementCc, 'cc')],
    ['Horsepower', formatSpec(specs.horsepower, 'bhp')],
    ['Torque', formatSpec(specs.torqueNm, 'Nm')],
    ['Transmission', specs.transmission],
    ['Drivetrain', specs.drivetrain],
    ['Top Speed', formatSpec(specs.topSpeedKmph, 'km/h')],
    ['0–100 km/h', formatSpec(specs.accelerationSec, 's')],
    isEV
      ? ['Electric Range', formatSpec(specs.electricRangeKm, 'km')]
      : ['Fuel Economy', formatSpec(specs.mileageKmpl, 'km/l')],
    isEV ? ['Battery Capacity', formatSpec(specs.batteryCapacityKwh, 'kWh')] : null,
    ['Seating Capacity', formatSpec(specs.seatingCapacity, 'Seats')],
    ['Boot Space', formatSpec(specs.bootSpaceLiters, 'L')],
    ['Body Type', vehicle.bodyType],
    ['Fuel Type', vehicle.fuelType],
    ['Safety Rating', specs.safetyRating ? `${specs.safetyRating} / 5` : 'Not Rated'],
  ].filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-[#94A3B8] hover:text-[#2563EB] mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Explore Cars
      </Link>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <div className="surface-card overflow-hidden">
            <VehicleImage
              src={vehicle.images?.[0]}
              alt={`${brandName} ${vehicle.model}`}
              label={`${brandName} ${vehicle.model} (${vehicle.year})`}
              className="w-full h-72 sm:h-96"
            />
          </div>
          {vehicle.imageAttribution && (
            <p className="text-[11px] text-slate-400 mt-2">{vehicle.imageAttribution}</p>
          )}
        </div>

        <div className="lg:col-span-5 surface-card p-6 sm:p-7">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/brands/${vehicle.brandId?.slug}`}
              className="badge bg-[#2563EB]/10 text-[#2563EB] dark:text-[#38BDF8] font-semibold"
            >
              {brandName}
            </Link>
            <span className="badge bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {vehicle.year}
            </span>
            <span className="badge bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {vehicle.fuelType}
            </span>
            {vehicle.featured && (
              <span className="badge bg-[#2563EB] text-white">Featured</span>
            )}
          </div>

          <h1 className="font-heading text-3xl font-bold mt-3">{vehicle.model}</h1>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8]">{vehicle.variant}</p>

          <div className="mt-4 flex items-center gap-3">
            <StarRating value={vehicle.ratingAverage} count={vehicle.ratingCount} size="md" />
          </div>

          <div className="mt-5 p-4 rounded-xl bg-slate-100 dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800">
            <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
              Illustrative Ex-Showroom Price
            </span>
            <p className="font-heading text-3xl font-bold text-slate-900 dark:text-[#F8FAFC] mt-0.5">
              {formatINR(vehicle.price)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-start gap-1.5">
              <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#38BDF8]" />
              {vehicle.priceNote}
            </p>
          </div>

          <p className="mt-5 text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
            {vehicle.description}
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => toggleFavourite(vehicle._id)}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl font-medium px-5 py-2.5 transition-colors ${
                isFav
                  ? 'bg-[#EF4444] hover:bg-red-600 text-white'
                  : 'btn-primary'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
              {isFav ? 'Saved in Garage' : 'Save to Garage'}
            </button>
            <button
              type="button"
              onClick={() => toggleVehicle(vehicle)}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl font-medium px-5 py-2.5 transition-colors ${
                compared
                  ? 'bg-[#38BDF8] text-slate-950 hover:bg-sky-400'
                  : 'btn-secondary'
              }`}
            >
              <GitCompareArrows className="h-4 w-4" />
              {compared ? 'Added to Compare' : 'Add to Compare'}
            </button>
          </div>

          {vehicle.isEstimatedSpec && (
            <p className="mt-4 text-[11px] text-amber-600 dark:text-amber-400">
              Note: Technical specifications in seed data are illustrative estimates for comparison
              and academic demonstration.
            </p>
          )}
        </div>
      </div>

      {/* Technical Specifications */}
      <section className="mt-10 surface-card p-6 sm:p-8">
        <h2 className="font-heading text-2xl font-bold mb-6">Technical Specifications</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {specRows.map(([label, value]) => (
            <div
              key={label}
              className="p-4 rounded-xl bg-slate-50 dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80"
            >
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">{label}</p>
              <p className="font-heading font-semibold text-base mt-0.5 text-slate-900 dark:text-[#F8FAFC]">
                {value || 'N/A'}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { key: 'safety', title: 'Safety Features', icon: Shield },
          { key: 'technology', title: 'Technology Features', icon: Sparkles },
          { key: 'comfort', title: 'Comfort & Convenience', icon: CheckCircle2 },
        ].map(({ key, title: fTitle, icon: Icon }) => {
          const items = vehicle.features?.[key] || [];
          return (
            <div key={key} className="surface-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Icon className="h-5 w-5 text-[#2563EB] dark:text-[#38BDF8]" />
                <h3 className="font-heading text-lg font-semibold">{fTitle}</h3>
              </div>
              {items.length > 0 ? (
                <ul className="space-y-2 text-sm text-slate-600 dark:text-[#94A3B8]">
                  {items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400">No features listed yet.</p>
              )}
            </div>
          );
        })}
      </section>

      {/* Reviews */}
      <section className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 surface-card p-6 h-fit">
          <h2 className="font-heading text-xl font-bold mb-1">Write a Review</h2>
          <p className="text-xs text-slate-500 dark:text-[#94A3B8] mb-5">
            Share your perspective on driving dynamics, comfort, or value.
          </p>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
                Your Rating
              </label>
              <StarRating value={rating} onChange={setRating} size="lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
                Review Title
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Balanced highway cruiser"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-[#94A3B8] mb-1.5">
                Detailed Comment
              </label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe what stood out..."
                className="input-field resize-none"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Submitting...' : isAuthenticated ? 'Publish Review' : 'Sign In to Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-heading text-2xl font-bold">
            User Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="surface-card p-8 text-center text-sm text-slate-500 dark:text-[#94A3B8]">
              No reviews yet for this model. Be the first to share your thoughts!
            </div>
          ) : (
            reviews.map((rev) => {
              const isOwner = user && String(rev.userId?._id) === String(user._id);
              const canDelete = isOwner || user?.role === 'admin';
              return (
                <article key={rev._id} className="surface-card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <StarRating value={rev.rating} />
                      <h3 className="font-heading font-semibold text-base mt-1">{rev.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                        By {rev.userId?.name || 'AutoVerse Member'} • {formatDate(rev.createdAt)}
                      </p>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev._id)}
                        className="text-slate-400 hover:text-[#EF4444] p-1.5 rounded-lg"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rev.comment}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Related Vehicles */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="font-heading text-2xl font-bold mb-6">Related Vehicles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((car) => (
              <VehicleCard key={car._id} vehicle={car} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
