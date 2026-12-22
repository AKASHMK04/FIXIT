import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Star, XCircle, CalendarCheck } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ReviewModal from '../../components/customer/ReviewModal';
import { BOOKING_STATUSES } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CustomerBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [reviewTarget, setReviewTarget] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const query = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const { data } = await api.get(`/customers/bookings${query}`);
      setBookings(data.bookings || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await api.patch(`/bookings/${cancelTarget._id}/cancel`, {
        reason: 'Cancelled by customer',
      });
      toast.success(data.message || 'Booking cancelled');
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardLayout
      title="My Bookings"
      subtitle="Track appointment statuses, cancel eligible requests, and review completed jobs."
    >
      <div className="space-y-6">
        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {BOOKING_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors min-h-[38px] ${
                statusFilter === status
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your bookings..." />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title={`No ${statusFilter !== 'All' ? statusFilter.toLowerCase() : ''} bookings found`}
            description="Browse trusted professionals and schedule your first home service."
            action={
              <Link
                to="/customer/services"
                className="px-4 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
              >
                Find Services
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => {
              const canCancel = ['Pending', 'Accepted'].includes(b.status);
              const canReview = b.status === 'Completed' && !b.hasReview;

              return (
                <article
                  key={b._id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-[#0F172A]">
                        {b.bookingCode}
                      </span>
                      <StatusBadge status={b.status} />
                      <span className="text-xs text-[#64748B]">
                        {b.serviceId?.category}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-[#0F172A]">
                        {b.serviceId?.name || 'Home Service'}
                      </h2>
                      <p className="text-sm text-[#64748B]">
                        Professional:{' '}
                        <Link
                          to={`/professionals/${b.professionalId?._id}`}
                          className="font-semibold text-[#2563EB] hover:underline"
                        >
                          {b.professionalId?.userId?.name || 'Professional'}
                        </Link>
                        {b.professionalId?.userId?.phone && ` · ${b.professionalId.userId.phone}`}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#64748B]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400" aria-hidden="true" />
                        {formatDate(b.bookingDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
                        {b.timeSlot}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" aria-hidden="true" />
                        {b.address}
                      </span>
                    </div>

                    <p className="text-xs text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3">
                      <strong className="text-[#0F172A]">Problem note:</strong> {b.problemDescription}
                    </p>
                  </div>

                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] lg:pl-6 shrink-0">
                    <div className="lg:text-right">
                      <span className="text-xs text-[#64748B] block">Estimated Price</span>
                      <span className="text-lg font-bold text-[#0F172A]">
                        {formatCurrency(b.estimatedPrice)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs sm:text-sm font-semibold min-h-[40px]"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          Cancel Booking
                        </button>
                      )}

                      {canReview && (
                        <button
                          type="button"
                          onClick={() => setReviewTarget(b)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold min-h-[40px]"
                        >
                          <Star className="w-4 h-4" aria-hidden="true" />
                          Leave Review
                        </button>
                      )}

                      {b.status === 'Completed' && b.hasReview && (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-[#16A34A] text-xs font-semibold">
                          Reviewed
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booking Request?"
        message={`Are you sure you want to cancel booking ${cancelTarget?.bookingCode} for "${cancelTarget?.serviceId?.name}"?`}
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Booking"
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelTarget(null)}
        loading={cancelling}
      />

      {reviewTarget && (
        <ReviewModal
          open={Boolean(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          booking={reviewTarget}
          onSuccess={() => {
            setReviewTarget(null);
            fetchBookings();
          }}
        />
      )}
    </DashboardLayout>
  );
};

export default CustomerBookingsPage;
