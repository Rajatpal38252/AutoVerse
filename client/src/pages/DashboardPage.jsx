import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  GitCompareArrows,
  Heart,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { comparisonAPI, favouriteAPI, userAPI } from '../services/api';
import VehicleCard from '../components/VehicleCard';
import { PageLoader } from '../components/LoadingState';
import { formatDate } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ favouritesCount: 0, comparisonsCount: 0, reviewsCount: 0 });
  const [recentFavs, setRecentFavs] = useState([]);
  const [recentComparisons, setRecentComparisons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([userAPI.getProfile(), favouriteAPI.list(), comparisonAPI.list()])
      .then(([profileRes, favRes, compRes]) => {
        setStats(profileRes.data.data?.stats || {});
        setRecentFavs((favRes.data.data?.favourites || []).slice(0, 3));
        setRecentComparisons((compRes.data.data?.comparisons || []).slice(0, 4));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading your dashboard..." />;

  return (
    <div className="space-y-8">
      <div className="surface-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8]">
            Welcome back
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold mt-0.5">{user?.name}</h1>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
            Manage your saved vehicles, reviews, comparisons, and preferences.
          </p>
        </div>
        <Link to="/recommend" className="btn-primary shrink-0">
          <Sparkles className="h-4 w-4" /> Find Your Next Car
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/garage"
          className="surface-card p-5 hover:border-[#2563EB] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Saved Vehicles</p>
            <p className="font-heading text-3xl font-bold mt-1">{stats.favouritesCount || 0}</p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[#EF4444]/15 text-[#EF4444] flex items-center justify-center">
            <Heart className="h-5 w-5" />
          </div>
        </Link>
        <Link
          to="/comparisons"
          className="surface-card p-5 hover:border-[#2563EB] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Saved Comparisons</p>
            <p className="font-heading text-3xl font-bold mt-1">{stats.comparisonsCount || 0}</p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[#38BDF8]/15 text-[#38BDF8] flex items-center justify-center">
            <GitCompareArrows className="h-5 w-5" />
          </div>
        </Link>
        <Link
          to="/my-reviews"
          className="surface-card p-5 hover:border-[#2563EB] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Published Reviews</p>
            <p className="font-heading text-3xl font-bold mt-1">{stats.reviewsCount || 0}</p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center">
            <MessageSquareText className="h-5 w-5" />
          </div>
        </Link>
      </div>

      {/* Saved Garage Preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-xl font-bold">My Garage Preview</h2>
          <Link
            to="/garage"
            className="text-sm font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline flex items-center gap-1"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {recentFavs.length === 0 ? (
          <div className="surface-card p-8 text-center text-sm text-slate-500 dark:text-[#94A3B8]">
            Your garage is empty. Browse cars and tap the heart icon to save favourites.
            <div className="mt-4">
              <Link to="/explore" className="btn-primary">
                Explore Cars
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentFavs.map((fav) => (
              <VehicleCard key={fav._id} vehicle={fav.vehicleId} />
            ))}
          </div>
        )}
      </div>

      {/* Recent Comparisons */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-xl font-bold">Recent Comparisons</h2>
          <Link
            to="/comparisons"
            className="text-sm font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline flex items-center gap-1"
          >
            History <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {recentComparisons.length === 0 ? (
          <div className="surface-card p-6 text-sm text-slate-500 dark:text-[#94A3B8]">
            No saved comparisons yet. Head to the{' '}
            <Link to="/compare" className="text-[#2563EB] dark:text-[#38BDF8] underline">
              Compare page
            </Link>{' '}
            to save one.
          </div>
        ) : (
          <div className="space-y-3">
            {recentComparisons.map((comp) => (
              <div
                key={comp._id}
                className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-heading font-semibold text-sm">{comp.label}</p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    {comp.vehicles?.length || 0} vehicles • Saved {formatDate(comp.createdAt)}
                  </p>
                </div>
                <Link
                  to={`/compare?ids=${(comp.vehicles || []).map((v) => v._id).join(',')}`}
                  className="btn-secondary text-xs py-1.5 px-3 shrink-0"
                >
                  Open Comparison
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
