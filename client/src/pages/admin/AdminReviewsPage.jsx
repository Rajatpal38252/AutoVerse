import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Clock, Trash2, X } from 'lucide-react';
import { adminAPI, reviewAPI } from '../../services/api';
import StarRating from '../../components/StarRating';
import { PageLoader } from '../../components/LoadingState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = (status = statusFilter) => {
    setLoading(true);
    adminAPI
      .reviews({ status: status || undefined, limit: 30 })
      .then((res) => setReviews(res.data.data?.reviews || []))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleModerate = async (id, nextStatus) => {
    try {
      await adminAPI.moderateReview(id, nextStatus);
      toast.success(`Review marked ${nextStatus}.`);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await reviewAPI.remove(deleteTarget._id);
      toast.success('Review deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold">Review Moderation</h1>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
            Approve, hold, reject, or delete community reviews. Vehicle averages update
            automatically.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-44"
        >
          <option value="">All Statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading reviews..." />
      ) : reviews.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-slate-500">
          No reviews found for this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div key={rev._id} className="surface-card p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <StarRating value={rev.rating} />
                    <span
                      className={`badge capitalize ${
                        rev.moderationStatus === 'approved'
                          ? 'bg-[#22C55E]/15 text-[#22C55E]'
                          : rev.moderationStatus === 'pending'
                            ? 'bg-amber-500/15 text-amber-500'
                            : 'bg-[#EF4444]/15 text-[#EF4444]'
                      }`}
                    >
                      {rev.moderationStatus}
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-base mt-1.5">{rev.title}</h2>
                  <p className="text-xs text-slate-500">
                    By {rev.userId?.name} ({rev.userId?.email}) •{' '}
                    {rev.vehicleId?.brandId?.name} {rev.vehicleId?.model} •{' '}
                    {formatDate(rev.createdAt)}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{rev.comment}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleModerate(rev._id, 'approved')}
                    className="btn-ghost text-xs py-1.5 px-2.5 text-[#22C55E]"
                    title="Approve"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerate(rev._id, 'pending')}
                    className="btn-ghost text-xs py-1.5 px-2.5 text-amber-500"
                    title="Mark Pending"
                  >
                    <Clock className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerate(rev._id, 'rejected')}
                    className="btn-ghost text-xs py-1.5 px-2.5 text-orange-500"
                    title="Reject"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(rev)}
                    className="btn-ghost text-xs py-1.5 px-2.5 text-[#EF4444]"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Review"
        message="Permanently delete this user review?"
        confirmLabel="Delete Review"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
