import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, GitCompareArrows, Trash2 } from 'lucide-react';
import { comparisonAPI } from '../services/api';
import { PageLoader } from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { formatDate, formatLakhs, getApiErrorMessage } from '../utils/formatters';

export default function ComparisonHistoryPage() {
  const [comparisons, setComparisons] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    comparisonAPI
      .list()
      .then((res) => setComparisons(res.data.data?.comparisons || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    try {
      await comparisonAPI.remove(id);
      toast.success('Comparison deleted.');
      setComparisons((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading) return <PageLoader label="Loading comparison history..." />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold">Comparison History</h1>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
            Reopen or remove previously saved vehicle comparisons.
          </p>
        </div>
        <Link to="/compare" className="btn-primary shrink-0">
          New Comparison
        </Link>
      </div>

      {comparisons.length === 0 ? (
        <EmptyState
          icon={GitCompareArrows}
          title="No saved comparisons"
          description="Select 2 or 3 cars on the Compare page and save them to keep a history."
          action={
            <Link to="/compare" className="btn-primary">
              Go to Comparator
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {comparisons.map((comp) => (
            <div key={comp._id} className="surface-card p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-heading text-lg font-bold">{comp.label}</h2>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    Saved on {formatDate(comp.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/compare?ids=${(comp.vehicles || []).map((v) => v._id).join(',')}`}
                    className="btn-primary text-xs py-2 px-4"
                  >
                    Reload <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(comp._id)}
                    className="btn-secondary text-xs py-2 px-3 text-[#EF4444]"
                    aria-label="Delete comparison"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(comp.vehicles || []).map((car) => (
                  <div
                    key={car._id}
                    className="rounded-xl bg-slate-50 dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 p-3"
                  >
                    <p className="text-[11px] font-semibold uppercase text-[#2563EB] dark:text-[#38BDF8]">
                      {car.brandId?.name}
                    </p>
                    <p className="font-heading font-semibold text-sm">{car.model}</p>
                    <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                      {formatLakhs(car.price)} • {car.fuelType}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
