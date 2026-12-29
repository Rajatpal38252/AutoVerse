import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CarFront,
  CheckCircle2,
  GitCompareArrows,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { brandAPI, isApiConfigured, vehicleAPI } from '../services/api';
import VehicleCard from '../components/VehicleCard';
import { GridSkeleton } from '../components/LoadingState';
import { getApiErrorMessage } from '../utils/formatters';

const CATEGORIES = [
  { name: 'SUV', desc: 'Commanding road presence & family space' },
  { name: 'Sedan', desc: 'Refined aerodynamics & executive comfort' },
  { name: 'Electric', desc: 'Zero-emission instant torque', param: 'fuelType=Electric' },
  { name: 'Hatchback', desc: 'Agile city manoeuvrability & efficiency' },
  { name: 'Sports', desc: 'Track-bred precision & raw output' },
  { name: 'Hybrid', desc: 'Self-charging urban fuel economy', param: 'fuelType=Hybrid' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [brands, setBrands] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [slowLoad, setSlowLoad] = useState(false);
  const [apiError, setApiError] = useState('');

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setSlowLoad(false);
    setApiError('');

    if (!isApiConfigured) {
      setApiError(
        'Backend API URL is not configured for this deployment yet. Set VITE_API_URL in Vercel and redeploy.'
      );
      setLoading(false);
      return;
    }

    const slowTimer = setTimeout(() => setSlowLoad(true), 4000);
    try {
      const [featuredRes, latestRes, brandsRes, summaryRes] = await Promise.all([
        vehicleAPI.list({ featured: 'true', limit: 6 }),
        vehicleAPI.list({ sort: 'newest', limit: 3 }),
        brandAPI.list(),
        vehicleAPI.summary(),
      ]);
      setFeatured(featuredRes.data.data?.vehicles || []);
      setLatest(latestRes.data.data?.vehicles || []);
      setBrands((brandsRes.data.data?.brands || []).slice(0, 10));
      setSummary(summaryRes.data.data || null);
    } catch (err) {
      setApiError(
        getApiErrorMessage(
          err,
          'Unable to reach the AutoVerse backend API. It may be waking up from a cold start or temporarily unavailable.'
        )
      );
    } finally {
      clearTimeout(slowTimer);
      setSlowLoad(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative bg-[#080B12] text-[#F8FAFC] border-b border-slate-800/80">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=80')",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080B12] via-[#080B12]/75 to-[#080B12]/60"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl"
          >
            <span className="badge bg-[#2563EB]/20 text-[#38BDF8] border border-[#38BDF8]/30 mb-5 py-1 px-3">
              Discover. Compare. Drive.
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]">
              Find the Right Car with{' '}
              <span className="text-[#38BDF8]">Data-Driven Clarity</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#94A3B8] max-w-2xl leading-relaxed">
              Explore vehicles across global and Indian marques, inspect normalized specifications,
              compare up to three models side by side, and uncover matches through our transparent
              rule-based finder.
            </p>

            {/* Search */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col sm:flex-row gap-3 max-w-2xl bg-[#111827]/90 border border-slate-700/80 p-2 rounded-2xl backdrop-blur-md"
            >
              <div className="relative flex-1 flex items-center">
                <Search className="h-5 w-5 text-slate-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by brand, model, SUV, Electric..."
                  aria-label="Search vehicles"
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary py-2.5 px-6 shrink-0">
                Search Cars
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/explore" className="btn-primary">
                Explore Catalog <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/compare" className="btn-secondary bg-slate-800/90 text-white hover:bg-slate-700">
                <GitCompareArrows className="h-4 w-4" /> Compare Vehicles
              </Link>
              <Link
                to="/recommend"
                className="inline-flex items-center gap-2 rounded-xl border border-[#38BDF8]/40 text-[#38BDF8] hover:bg-[#38BDF8]/10 font-medium px-5 py-2.5 transition-colors"
              >
                <Sparkles className="h-4 w-4" /> Take Finder Quiz
              </Link>
            </div>

            {summary && (
              <div className="mt-10 flex flex-wrap gap-8 pt-6 border-t border-slate-800/80 text-sm">
                <div>
                  <span className="font-heading text-2xl font-bold text-white">
                    {summary.totalVehicles}
                  </span>
                  <span className="block text-[#94A3B8]">Catalog Vehicles</span>
                </div>
                <div>
                  <span className="font-heading text-2xl font-bold text-white">
                    {summary.totalBrands}
                  </span>
                  <span className="block text-[#94A3B8]">Automobile Brands</span>
                </div>
                <div>
                  <span className="font-heading text-2xl font-bold text-white">
                    {summary.fuelTypes?.length || 0}
                  </span>
                  <span className="block text-[#94A3B8]">Powertrain Types</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Featured Vehicles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8]">
              Curated Showcase
            </p>
            <h2 className="font-heading text-3xl font-bold mt-1">Featured Vehicles</h2>
          </div>
          <Link
            to="/explore?featured=true"
            className="text-sm font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline flex items-center gap-1"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div>
            {slowLoad && (
              <div className="surface-panel p-3.5 mb-5 text-xs text-slate-600 dark:text-[#94A3B8] flex items-center gap-2">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#38BDF8] shrink-0" />
                Connecting to the AutoVerse backend service (free-tier instances can take up to 50 seconds to wake up on the first request)...
              </div>
            )}
            <GridSkeleton count={6} />
          </div>
        ) : apiError ? (
          <div className="surface-card p-8 border-amber-500/40 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-3" />
            <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
              Could not load vehicles right now
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] max-w-lg mx-auto mt-1.5">
              {apiError}
            </p>
            <button
              type="button"
              onClick={loadHomeData}
              className="btn-primary mt-5"
            >
              <RefreshCw className="h-4 w-4" /> Retry Connection
            </button>
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((car) => (
              <VehicleCard key={car._id} vehicle={car} />
            ))}
          </div>
        ) : (
          <div className="surface-card p-8 text-center text-sm text-slate-500 dark:text-[#94A3B8]">
            Connected to the API, but no featured vehicles were returned from the catalog yet.
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-slate-100/70 dark:bg-[#111827]/50 border-y border-slate-200 dark:border-slate-800/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8]">
              Browse by Segment
            </p>
            <h2 className="font-heading text-3xl font-bold mt-1">Explore Categories</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => {
              const query = cat.param || `bodyType=${encodeURIComponent(cat.name)}`;
              const isEV = cat.name === 'Electric';
              return (
                <Link
                  key={cat.name}
                  to={`/explore?${query}`}
                  className="surface-card p-5 hover:border-[#2563EB] transition-all hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div className="h-10 w-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] dark:text-[#38BDF8] flex items-center justify-center mb-3">
                    {isEV ? <Zap className="h-5 w-5" /> : <CarFront className="h-5 w-5" />}
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base">{cat.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-1">{cat.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Brands */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8]">
              Directory
            </p>
            <h2 className="font-heading text-3xl font-bold mt-1">Popular Brands</h2>
          </div>
          <Link
            to="/brands"
            className="text-sm font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline flex items-center gap-1"
          >
            All brands <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {brands.map((brand) => (
            <Link
              key={brand._id}
              to={`/brands/${brand.slug}`}
              className="surface-card p-5 text-center hover:border-[#2563EB] transition-all hover:-translate-y-0.5"
            >
              <div className="h-11 w-11 mx-auto rounded-xl bg-slate-100 dark:bg-[#0D1320] flex items-center justify-center text-[#2563EB] dark:text-[#38BDF8] mb-3">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="font-heading font-semibold text-sm">{brand.name}</h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-0.5">
                {brand.vehicleCount} {brand.vehicleCount === 1 ? 'model' : 'models'}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Comparison Preview & Quiz CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card p-8 flex flex-col justify-between bg-gradient-to-br from-[#111827] to-[#161E2E] text-[#F8FAFC] border-slate-800">
            <div>
              <div className="h-11 w-11 rounded-xl bg-[#2563EB]/20 text-[#38BDF8] flex items-center justify-center mb-4">
                <GitCompareArrows className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-2xl font-bold">Side-by-Side Comparison Engine</h3>
              <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">
                Evaluate two or three vehicles simultaneously with normalized units, difference
                highlighting, and interactive power/torque charts — without misleading overall scores.
              </p>
            </div>
            <div className="mt-6">
              <Link to="/compare" className="btn-primary">
                Launch Comparator <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="surface-card p-8 flex flex-col justify-between bg-gradient-to-br from-[#0F2447] to-[#161E2E] text-[#F8FAFC] border-blue-900/60">
            <div>
              <div className="h-11 w-11 rounded-xl bg-[#38BDF8]/20 text-[#38BDF8] flex items-center justify-center mb-4">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-2xl font-bold">Smart Rule-Based Finder Quiz</h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Answer six quick questions about budget, seating, fuel preference, and driving
                needs. Our transparent scoring algorithm explains every match and trade-off clearly.
              </p>
            </div>
            <div className="mt-6">
              <Link
                to="/recommend"
                className="inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] hover:bg-sky-400 text-slate-950 font-semibold px-5 py-2.5 transition-colors"
              >
                Start Finder Quiz <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Vehicles */}
      {latest.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8]">
                Recently Added
              </p>
              <h2 className="font-heading text-3xl font-bold mt-1">Latest Arrivals</h2>
            </div>
            <Link
              to="/explore?sort=newest"
              className="text-sm font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline flex items-center gap-1"
            >
              Browse newest <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {latest.map((car) => (
              <VehicleCard key={car._id} vehicle={car} />
            ))}
          </div>
        </section>
      )}

      {/* Platform Benefits */}
      <section className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827]/40 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: CheckCircle2,
                title: 'Normalized Specifications',
                desc: 'Consistent INR pricing, bhp, Nm, km/l, and EV km range units make direct comparisons reliable.',
              },
              {
                icon: ShieldCheck,
                title: 'Verified Access & Reviews',
                desc: 'Role-protected MongoDB persistence keeps your garage, reviews, and comparisons secure.',
              },
              {
                icon: Sparkles,
                title: 'Transparent Recommendations',
                desc: 'Every recommendation lists the exact match percentage, supporting reasons, and trade-offs.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="surface-card p-6">
                <Icon className="h-6 w-6 text-[#22C55E] mb-3" />
                <h3 className="font-heading text-lg font-semibold">{title}</h3>
                <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1.5">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
