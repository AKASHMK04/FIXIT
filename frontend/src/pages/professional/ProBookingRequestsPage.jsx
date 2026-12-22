import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Phone, Check, X, ClipboardList } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProBookingRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/professionals/bookings?status=Pending');
      setRequests(data.bookings || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load booking requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleStatusUpdate = async (bookingId, status) => {
    setProcessingId(bookingId);
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, { status });
      toast.success(data.message || `Booking ${status}`);
      setRequests((prev) => prev.filter((b) => b._id !== bookingId));
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update booking');
    } finally {
      setProcessingId('');
    }
  };

  return (
    <DashboardLayout
      title="Booking Requests"
      subtitle="Review incoming customer requests and accept or reject appointments."
    >
      {loading ? (
        <LoadingSpinner label="Loading booking requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No pending booking requests"
          description="New customer service requests will appear here for you to accept or reject."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((b) => (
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
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">{b.serviceId?.name}</h2>
                  <p className="text-sm text-[#0F172A] font-medium mt-0.5">
                    Customer: {b.customerId?.name}
                  </p>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    {b.customerId?.phone}
                  </span>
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
                  <strong className="text-[#0F172A]">Problem description:</strong> {b.problemDescription}
                </p>
              </div>

              <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] lg:pl-6 shrink-0">
                <div className="lg:text-right">
                  <span className="text-xs text-[#64748B] block">Estimated Price</span>
                  <span className="text-lg font-bold text-[#0F172A]">
                    {formatCurrency(b.estimatedPrice)}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={processingId === b._id}
                    onClick={() => handleStatusUpdate(b._id, 'Accepted')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold min-h-[42px] disabled:opacity-60"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={processingId === b._id}
                    onClick={() => handleStatusUpdate(b._id, 'Rejected')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs sm:text-sm font-semibold min-h-[42px] disabled:opacity-60"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    Reject
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default ProBookingRequestsPage;
