import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CheckCircle2,
  GitCompareArrows,
  Info,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { recommendationAPI } from '../services/api';
import { useCompare } from '../context/CompareContext';
import VehicleImage from '../components/VehicleImage';
import { BODY_TYPES, FUEL_TYPES, formatLakhs, getApiErrorMessage } from '../utils/formatters';

const DRIVING_STYLES = [
  { id: 'city', label: 'City Commute', desc: 'Compact size, auto gearbox, efficiency' },
  { id: 'highway', label: 'Highway Touring', desc: 'Cruising range & overtaking power' },
  { id: 'family', label: 'Family Practicality', desc: 'Safety rating, seats & boot space' },
  { id: 'performance', label: 'Performance', desc: 'High horsepower & brisk 0–100 km/h' },
  { id: 'offroad', label: 'Off-Road / Adventure', desc: 'AWD/4WD & rugged SUV capability' },
  { id: 'mixed', label: 'All-Rounder / Mixed', desc: 'Balanced across everyday scenarios' },
];

const PRIORITIES = ['Safety', 'Efficiency', 'Technology', 'Performance', 'Comfort'];

export default function RecommendPage() {
  const { addVehicle } = useCompare();

  const [budgetMax, setBudgetMax] = useState(3500000);
  const [bodyTypes, setBodyTypes] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [minSeats, setMinSeats] = useState(5);
  const [drivingStyle, setDrivingStyle] = useState('mixed');
  const [priorities, setPriorities] = useState(['Safety']);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const toggleItem = (list, setter, item) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await recommendationAPI.generate({
        budgetMax: Number(budgetMax),
        bodyTypes,
        fuelTypes,
        minSeats: Number(minSeats),
        drivingStyle,
        priorities: priorities.map((p) => p.toLowerCase()),
        limit: 9,
      });
      setResults(data.data);
      toast.success('Ranked recommendations generated!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBudgetMax(3500000);
    setBodyTypes([]);
    setFuelTypes([]);
    setMinSeats(5);
    setDrivingStyle('mixed');
    setPriorities(['Safety']);
    setResults(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="badge bg-[#2563EB]/10 text-[#2563EB] dark:text-[#38BDF8] mb-2">
          Rule-Based Recommendation Engine
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold">
          Smart Vehicle Finder Quiz
        </h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1 max-w-3xl">
          Tell us what matters most in your next car. Results are computed by a transparent,
          deterministic weighted scoring algorithm — not artificial intelligence.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="surface-card p-6 sm:p-8 space-y-8 mb-10">
        {/* Budget */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="quiz-budget" className="font-heading font-semibold text-base">
              1. Maximum Budget (Ex-Showroom INR)
            </label>
            <span className="font-heading text-lg font-bold text-[#2563EB] dark:text-[#38BDF8]">
              {formatLakhs(budgetMax)}
            </span>
          </div>
          <input
            id="quiz-budget"
            type="range"
            min="800000"
            max="20000000"
            step="200000"
            value={budgetMax}
            onChange={(e) => setBudgetMax(e.target.value)}
            className="w-full accent-[#2563EB]"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>₹8 Lakh</span>
            <span>₹50 Lakh</span>
            <span>₹1 Cr</span>
            <span>₹2 Cr</span>
          </div>
        </div>

        {/* Body Type */}
        <div>
          <p className="font-heading font-semibold text-base mb-2.5">
            2. Preferred Body Type (Optional — leave empty for any)
          </p>
          <div className="flex flex-wrap gap-2">
            {BODY_TYPES.map((type) => {
              const active = bodyTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleItem(bodyTypes, setBodyTypes, type)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-[#94A3B8] hover:border-[#2563EB]'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fuel Preference */}
        <div>
          <p className="font-heading font-semibold text-base mb-2.5">
            3. Fuel / Powertrain Preference (Optional)
          </p>
          <div className="flex flex-wrap gap-2">
            {FUEL_TYPES.map((fuel) => {
              const active = fuelTypes.includes(fuel);
              return (
                <button
                  key={fuel}
                  type="button"
                  onClick={() => toggleItem(fuelTypes, setFuelTypes, fuel)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-[#94A3B8] hover:border-[#2563EB]'
                  }`}
                >
                  {fuel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Seating */}
        <div>
          <p className="font-heading font-semibold text-base mb-2.5">
            4. Minimum Seating Capacity
          </p>
          <div className="flex flex-wrap gap-2">
            {[2, 4, 5, 6, 7].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setMinSeats(count)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                  minSeats === count
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-[#94A3B8]'
                }`}
              >
                {count}+ Seats
              </button>
            ))}
          </div>
        </div>

        {/* Driving Requirement */}
        <div>
          <p className="font-heading font-semibold text-base mb-2.5">
            5. Primary Driving Requirement
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {DRIVING_STYLES.map((style) => {
              const active = drivingStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setDrivingStyle(style.id)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-[#2563EB]/10 border-[#2563EB] text-slate-900 dark:text-[#F8FAFC]'
                      : 'border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/50'
                  }`}
                >
                  <p className="font-heading font-semibold text-sm">{style.label}</p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-0.5">{style.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Priorities */}
        <div>
          <p className="font-heading font-semibold text-base mb-2.5">6. Priority Features</p>
          <div className="flex flex-wrap gap-2">
            {PRIORITIES.map((p) => {
              const active = priorities.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => toggleItem(priorities, setPriorities, p)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                    active
                      ? 'bg-[#38BDF8] text-slate-950 border-[#38BDF8] font-semibold'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-[#94A3B8]'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary px-7">
            <Sparkles className="h-4 w-4" />
            {loading ? 'Calculating Matches...' : 'Get Recommendations'}
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary">
            <RotateCcw className="h-4 w-4" /> Reset Quiz
          </button>
        </div>
      </form>

      {/* Results */}
      {results && (
        <section>
          <div className="surface-panel p-4 mb-6 flex items-start gap-2.5 text-xs text-slate-600 dark:text-[#94A3B8]">
            <Info className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
            <span>{results.disclaimer}</span>
          </div>

          <h2 className="font-heading text-2xl font-bold mb-6">
            Top Matching Vehicles ({results.recommendations?.length || 0})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(results.recommendations || []).map((item, idx) => {
              const car = item.vehicle;
              return (
                <article key={car._id} className="surface-card overflow-hidden flex flex-col">
                  <div className="relative">
                    <VehicleImage
                      src={car.images?.[0]}
                      alt={car.model}
                      label={`${car.brandId?.name || ''} ${car.model}`}
                      className="w-full h-44"
                    />
                    <div className="absolute top-3 left-3 badge bg-[#080B12]/80 text-white backdrop-blur">
                      #{idx + 1} Match
                    </div>
                    <div className="absolute top-3 right-3 badge bg-[#22C55E] text-slate-950 font-bold">
                      {item.matchPercentage}%
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-semibold uppercase text-[#2563EB] dark:text-[#38BDF8]">
                      {car.brandId?.name} • {car.bodyType}
                    </p>
                    <h3 className="font-heading text-lg font-bold mt-0.5">{car.model}</h3>
                    <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                      {car.variant} • {formatLakhs(car.price)}
                    </p>

                    {/* Match Meter */}
                    <div className="mt-3">
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8]"
                          style={{ width: `${item.matchPercentage}%` }}
                        />
                      </div>
                    </div>

                    {item.reasons?.length > 0 && (
                      <div className="mt-4 space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#22C55E]">
                          Why it matches
                        </p>
                        {item.reasons.map((reason) => (
                          <p
                            key={reason}
                            className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E] shrink-0 mt-0.5" />
                            {reason}
                          </p>
                        ))}
                      </div>
                    )}

                    {item.tradeOffs?.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                          Trade-offs
                        </p>
                        {item.tradeOffs.map((t) => (
                          <p
                            key={t}
                            className="text-xs text-slate-500 dark:text-[#94A3B8] flex items-start gap-1.5"
                          >
                            <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                            {t}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto pt-4 flex gap-2">
                      <Link
                        to={`/cars/${car.slug || car._id}`}
                        className="btn-primary flex-1 text-xs py-2"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => addVehicle(car)}
                        className="btn-secondary text-xs py-2 px-3"
                        title="Add to Compare"
                      >
                        <GitCompareArrows className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
