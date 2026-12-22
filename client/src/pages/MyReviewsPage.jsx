import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MessageSquareText, Pencil, Trash2, X } from 'lucide-react';
import { reviewAPI } from '../services/api';
import StarRating from '../components/StarRating';
import { PageLoader } from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { formatDate, getApiErrorMessage } from '../utils/formatters';

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ rating: 5, title: '', comment: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    reviewAPI
      .mine()
      .then((res) => setReviews(res.data.data?.reviews || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (rev) => {
    setEditing(rev._id);
    setForm({ rating: rev.rating, title: rev.title, comment: rev.comment });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await reviewAPI.update(editing, form);
      toast.success('Review updated!');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await reviewAPI.remove(id);
      toast.success('Review deleted.');
      setReviews((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading) return <PageLoader label="Loading your reviews..." />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">My Reviews</h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
          Edit or remove reviews you have published across AutoVerse.
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No reviews published yet"
          description="Open any vehicle details page to share your driving impressions."
          action={
            <Link to="/explore" className="btn-primary">
              Browse Vehicles
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <article key={rev._id} className="surface-card p-5">
              {editing === rev._id ? (
                <form onSubmit={handleSave} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-semibold text-sm">Editing Review</span>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="text-slate-400 hover:text-slate-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <StarRating
                    value={form.rating}
                    onChange={(r) => setForm((f) => ({ ...f, rating: r }))}
                    size="md"
                  />
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    className="input-field"
                  />
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    value={form.comment}
                    onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                    className="input-field resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="btn-secondary text-xs py-2"
                    >
                      Cancel
                    </button>
                    <button type="submit" disabled={saving} className="btn-primary text-xs py-2">
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <Link
                        to={`/cars/${rev.vehicleId?.slug || rev.vehicleId?._id}`}
                        className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8] hover:underline"
                      >
                        {rev.vehicleId?.brandId?.name} {rev.vehicleId?.model}{' '}
                        {rev.vehicleId?.variant}
                      </Link>
                      <div className="mt-1 flex items-center gap-2">
                        <StarRating value={rev.rating} />
                        <span
                          className={`badge text-[10px] capitalize ${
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
                      <h2 className="font-heading text-lg font-bold mt-1">{rev.title}</h2>
                      <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                        {formatDate(rev.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(rev)}
                        className="btn-ghost p-2"
                        aria-label="Edit review"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(rev._id)}
                        className="btn-ghost p-2 text-[#EF4444]"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rev.comment}
                  </p>
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
