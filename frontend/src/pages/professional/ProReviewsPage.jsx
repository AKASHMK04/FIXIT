import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, getInitials } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const { data } = await api.get('/reviews/my-reviews');
        setReviews(data.reviews || []);
      } catch (err) {
        toast.error(err.friendlyMessage || 'Failed to load customer reviews');
      } finally {
        setLoading(false);
      }
    };
    loadReviews();
  }, []);

  return (
    <DashboardLayout
      title="Customer Reviews"
      subtitle="See ratings and feedback submitted by customers after completed jobs."
    >
      {loading ? (
        <LoadingSpinner label="Loading customer reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No customer reviews yet"
          description="Reviews submitted by customers for your completed bookings will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <article
              key={rev._id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold flex items-center justify-center">
                    {getInitials(rev.customerId?.name)}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      {rev.customerId?.name || 'Customer'}
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {rev.bookingId?.serviceId?.name} &middot; {formatDate(rev.createdAt)}
                    </p>
                  </div>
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
    </DashboardLayout>
  );
};

export default ProReviewsPage;
