import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, ExternalLink, Globe } from 'lucide-react';
import { brandAPI } from '../services/api';
import VehicleCard from '../components/VehicleCard';
import { PageLoader } from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function BrandDetailsPage() {
  const { id } = useParams();
  const [brand, setBrand] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    brandAPI
      .getById(id)
      .then((res) => {
        setBrand(res.data.data?.brand || null);
        setVehicles(res.data.data?.vehicles || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Brand not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader label="Loading brand profile..." />;

  if (error || !brand) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold mb-2">Brand Not Found</h1>
        <p className="text-slate-500 dark:text-[#94A3B8] mb-6">{error}</p>
        <Link to="/brands" className="btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Brands
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/brands"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-[#94A3B8] hover:text-[#2563EB] mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Brands Directory
      </Link>

      <div className="surface-card p-6 sm:p-8 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
            <Building2 className="h-8 w-8" />
          </div>
          <div>
            <h1 className="font-heading text-3xl font-bold">{brand.name}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
              <span className="flex items-center gap-1">
                <Globe className="h-4 w-4" /> {brand.country}
              </span>
              {brand.foundedYear && <span>Founded {brand.foundedYear}</span>}
              <span>{vehicles.length} listed vehicles</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 max-w-2xl leading-relaxed">
              {brand.description}
            </p>
          </div>
        </div>
        {brand.website && (
          <a
            href={brand.website}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary shrink-0"
          >
            Official Site <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>

      <h2 className="font-heading text-2xl font-bold mb-6">{brand.name} Lineup</h2>
      {vehicles.length === 0 ? (
        <EmptyState
          title="No vehicles listed yet"
          description={`We have not added any ${brand.name} models to the catalog yet.`}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((car) => (
            <VehicleCard key={car._id} vehicle={car} />
          ))}
        </div>
      )}
    </div>
  );
}
