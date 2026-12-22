import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Star, XCircle, CalendarCheck, KeyRound, Copy } from 'lucide-react';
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
      subtitle="Track appointment statuses, share your completion OTP, and review completed jobs."
    >
      <div className="space-y-6">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {BOOKING_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors min-h-[38px] ${
                statusFilter === status
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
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
              <Link to="/customer/services" className="btn-primary">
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
                  className="card-minimal p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-medium px-2.5 py-0.5 rounded-md bg-[#F1F5F9] text-[#0F172A]">
                        {b.bookingCode}
                      </span>
                      <StatusBadge status={b.status} />
                      <span className="text-xs font-medium text-[#4F46E5] bg-[#EEF2FF] px-2 py-0.5 rounded-md">
                        {b.serviceId?.category}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base sm:text-lg font-semibold text-[#0F172A]">
                        {b.serviceId?.name || 'Home Service'}
                      </h2>
                      <p className="text-sm text-[#475569] mt-0.5">
                        Professional:{' '}
                        <Link
                          to={`/professionals/${b.professionalId?._id}`}
                          className="font-medium text-[#4F46E5] hover:underline"
                        >
                          {b.professionalId?.userId?.name || 'Professional'}
                        </Link>
                        {b.professionalId?.userId?.phone && ` · ${b.professionalId.userId.phone}`}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-[#475569]">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                        {formatDate(b.bookingDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                        {b.timeSlot}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                        {b.address}
                      </span>
                    </div>

                    <p className="text-xs text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3">
                      <strong className="text-[#0F172A] font-medium">Problem note:</strong> {b.problemDescription}
                    </p>

                    {b.completionOtp && ['Pending', 'Accepted', 'In Progress'].includes(b.status) && (
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EEF2FF] border border-[#E0E7FF] rounded-lg px-4 py-3">
                        <div className="flex items-center gap-2.5 text-xs text-[#312E81]">
                          <KeyRound className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                          <span>
                            <strong>Completion OTP:</strong> Share this 6-digit code with the professional only after the work is done.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-base font-semibold tracking-widest px-3 py-1 rounded-md bg-white border border-[#E0E7FF] text-[#0F172A]">
                            {b.completionOtp}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(b.completionOtp);
                              toast.success('OTP copied');
                            }}
                            aria-label="Copy completion OTP"
                            className="p-2 rounded-md bg-white border border-[#E0E7FF] text-[#4F46E5] hover:bg-[#F8FAFC]"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] lg:pl-6 shrink-0">
                    <div className="lg:text-right">
                      <span className="text-xs text-[#64748B] block">Estimated Price</span>
                      <span className="text-xl font-semibold text-[#0F172A] tabular-nums">
                        {formatCurrency(b.estimatedPrice)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="btn-danger min-h-[40px] py-2 px-3.5 text-xs sm:text-sm"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          Cancel Booking
                        </button>
                      )}

                      {canReview && (
                        <button
                          type="button"
                          onClick={() => setReviewTarget(b)}
                          className="btn-primary min-h-[40px] py-2 px-3.5 text-xs sm:text-sm"
                        >
                          <Star className="w-4 h-4" aria-hidden="true" />
                          Leave Review
                        </button>
                      )}

                      {b.status === 'Completed' && b.hasReview && (
                        <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[#16A34A] text-xs font-medium">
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
