import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Globe, Search } from 'lucide-react';
import { brandAPI } from '../services/api';
import { PageLoader } from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    brandAPI
      .list()
      .then((res) => setBrands(res.data.data?.brands || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const countries = [...new Set(brands.map((b) => b.country))].sort();

  const filtered = brands.filter((b) => {
    const matchesSearch =
      !search ||
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.description.toLowerCase().includes(search.toLowerCase());
    const matchesCountry = !country || b.country === country;
    return matchesSearch && matchesCountry;
  });

  if (loading) return <PageLoader label="Loading automobile brands..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold">Brands Directory</h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
          Explore manufacturers represented in the AutoVerse catalog.
        </p>
      </div>

      <div className="surface-card p-4 mb-8 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="input-field sm:w-52"
          aria-label="Filter by country"
        >
          <option value="">All Countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No brands match your filter"
          description="Try clearing the search query or selecting another country."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((brand) => (
            <Link
              key={brand._id}
              to={`/brands/${brand.slug}`}
              className="surface-card p-6 hover:border-[#2563EB] transition-all hover:-translate-y-0.5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-[#2563EB]/10 text-[#2563EB] dark:text-[#38BDF8] flex items-center justify-center">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <span className="badge bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {brand.vehicleCount} {brand.vehicleCount === 1 ? 'model' : 'models'}
                  </span>
                </div>
                <h2 className="font-heading text-xl font-bold">{brand.name}</h2>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-[#94A3B8] mt-1">
                  <span className="flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5" /> {brand.country}
                  </span>
                  {brand.foundedYear && <span>Est. {brand.foundedYear}</span>}
                </div>
                <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-3 line-clamp-3">
                  {brand.description}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1 text-sm font-medium text-[#2563EB] dark:text-[#38BDF8]">
                View lineup <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
