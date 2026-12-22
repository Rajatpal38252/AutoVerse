import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Building2, CarFront, MessageSquareText, Star, Users } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { PageLoader } from '../../components/LoadingState';
import { formatDate } from '../../utils/formatters';

const PIE_COLORS = ['#2563EB', '#38BDF8', '#22C55E', '#F59E0B', '#A855F7', '#EF4444'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminAPI
      .stats()
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load admin analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading platform analytics..." />;

  if (error || !stats) {
    return (
      <div className="surface-card p-6 border-[#EF4444]/40 text-sm text-[#EF4444]">
        {error || 'Analytics data unavailable.'}
      </div>
    );
  }

  const { counts, charts, recentUsers, recentReviews } = stats;

  const cards = [
    { label: 'Registered Users', value: counts.totalUsers, icon: Users, color: 'text-[#38BDF8]', to: '/admin/users' },
    { label: 'Total Vehicles', value: counts.totalVehicles, icon: CarFront, color: 'text-[#2563EB]', to: '/admin/vehicles' },
    { label: 'Brands', value: counts.totalBrands, icon: Building2, color: 'text-[#22C55E]', to: '/admin/brands' },
    { label: 'Total Reviews', value: counts.totalReviews, icon: MessageSquareText, color: 'text-amber-400', to: '/admin/reviews' },
    { label: 'Featured Vehicles', value: counts.featuredVehicles, icon: Star, color: 'text-purple-400', to: '/admin/vehicles' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">Platform Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
          Live database metrics aggregated directly from MongoDB collections.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map(({ label, value, icon: Icon, color, to }) => (
          <Link
            key={label}
            to={to}
            className="surface-card p-5 hover:border-[#2563EB] transition-colors"
          >
            <Icon className={`h-5 w-5 ${color} mb-2`} />
            <p className="font-heading text-3xl font-bold">{value}</p>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-0.5">{label}</p>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6">
          <h2 className="font-heading text-lg font-bold mb-1">Vehicles by Brand</h2>
          <p className="text-xs text-slate-500 dark:text-[#94A3B8] mb-4">
            Distribution of catalog models across manufacturers
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.brandDistribution || []}
                margin={{ top: 10, right: 10, left: -15, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis
                  dataKey="name"
                  angle={-30}
                  textAnchor="end"
                  height={56}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="count" name="Vehicles" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-6">
          <h2 className="font-heading text-lg font-bold mb-1">Vehicles by Fuel Type</h2>
          <p className="text-xs text-slate-500 dark:text-[#94A3B8] mb-4">
            Powertrain mix across active inventory
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.fuelDistribution || []}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={90}
                  paddingAngle={3}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {(charts.fuelDistribution || []).map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Registrations & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6">
          <h2 className="font-heading text-lg font-bold mb-4">Recent Registrations</h2>
          {recentUsers.length === 0 ? (
            <p className="text-sm text-slate-500">No users registered yet.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentUsers.map((u) => (
                <div key={u._id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{u.name}</p>
                    <p className="text-xs text-slate-500 truncate">{u.email}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`badge capitalize ${
                        u.role === 'admin'
                          ? 'bg-[#2563EB]/15 text-[#38BDF8]'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">{formatDate(u.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card p-6">
          <h2 className="font-heading text-lg font-bold mb-4">Recent Reviews</h2>
          {recentReviews.length === 0 ? (
            <p className="text-sm text-slate-500">No reviews submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentReviews.map((r) => (
                <div key={r._id} className="py-3 flex items-start justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{r.title}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {r.userId?.name} • {r.vehicleId?.model} • {r.rating}/5
                    </p>
                  </div>
                  <span
                    className={`badge capitalize shrink-0 ${
                      r.moderationStatus === 'approved'
                        ? 'bg-[#22C55E]/15 text-[#22C55E]'
                        : r.moderationStatus === 'pending'
                          ? 'bg-amber-500/15 text-amber-500'
                          : 'bg-[#EF4444]/15 text-[#EF4444]'
                    }`}
                  >
                    {r.moderationStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
