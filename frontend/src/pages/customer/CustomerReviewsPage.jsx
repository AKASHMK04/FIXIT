import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ReviewModal from '../../components/customer/ReviewModal';
import { formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CustomerReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [revRes, bookRes] = await Promise.all([
        api.get('/reviews/my-reviews'),
        api.get('/customers/bookings?status=Completed'),
      ]);
      setReviews(revRes.data.reviews || []);
      setPendingBookings(
        (bookRes.data.bookings || []).filter((b) => b.status === 'Completed' && !b.hasReview)
      );
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <DashboardLayout
      title="My Reviews"
      subtitle="View your submitted ratings and review completed bookings."
    >
      {loading ? (
        <LoadingSpinner label="Loading your reviews..." />
      ) : (
        <div className="space-y-8">
          {pendingBookings.length > 0 && (
            <section className="bg-blue-50/70 border border-blue-200 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#1E40AF]">
                Completed Services Awaiting Your Review ({pendingBookings.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pendingBookings.map((b) => (
                  <div
                    key={b._id}
                    className="bg-white border border-blue-100 rounded-lg p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">{b.serviceId?.name}</p>
                      <p className="text-xs text-[#64748B]">
                        {b.professionalId?.userId?.name} &middot; {formatDate(b.bookingDate)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReviewTarget(b)}
                      className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold shrink-0"
                    >
                      Write Review
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No reviews submitted yet"
              description="After a service booking is marked Completed, you can rate and review the professional here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {rev.bookingId?.serviceId?.name || 'Service Review'}
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        For {rev.professionalId?.userId?.name || 'Professional'} &middot;{' '}
                        {formatDate(rev.createdAt)}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      {rev.rating}/5
                    </div>
                  </div>
                  <p className="text-sm text-[#0F172A] leading-relaxed">{rev.comment}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {reviewTarget && (
        <ReviewModal
          open={Boolean(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          booking={reviewTarget}
          onSuccess={() => {
            setReviewTarget(null);
            loadData();
          }}
        />
      )}
    </DashboardLayout>
  );
};

export default CustomerReviewsPage;
