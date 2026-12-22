import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Phone, PlayCircle, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProActiveJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');

  const fetchActiveJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/professionals/bookings?status=Active');
      setJobs(data.bookings || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load active jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveJobs();
  }, []);

  const handleAdvanceStatus = async (bookingId, nextStatus) => {
    setUpdatingId(bookingId);
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, { status: nextStatus });
      toast.success(data.message || `Job marked as ${nextStatus}`);
      fetchActiveJobs();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update job status');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <DashboardLayout
      title="Active Jobs"
      subtitle="Manage accepted appointments, start work, and mark jobs completed."
    >
      {loading ? (
        <LoadingSpinner label="Loading active jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={PlayCircle}
          title="No active jobs right now"
          description="Accepted booking requests will move here so you can update them to In Progress and Completed."
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((b) => (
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
                  <span className="text-xs text-[#64748B] block">Estimated Amount</span>
                  <span className="text-lg font-bold text-[#0F172A]">
                    {formatCurrency(b.estimatedPrice)}
                  </span>
                </div>

                {b.status === 'Accepted' && (
                  <button
                    type="button"
                    disabled={updatingId === b._id}
                    onClick={() => handleAdvanceStatus(b._id, 'In Progress')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold min-h-[42px] disabled:opacity-60"
                  >
                    <PlayCircle className="w-4 h-4" aria-hidden="true" />
                    Mark In Progress
                  </button>
                )}

                {b.status === 'In Progress' && (
                  <button
                    type="button"
                    disabled={updatingId === b._id}
                    onClick={() => handleAdvanceStatus(b._id, 'Completed')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold min-h-[42px] disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Mark Completed
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default ProActiveJobsPage;
