import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Phone, PlayCircle, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import CompleteJobModal from '../../components/professional/CompleteJobModal';
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProActiveJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [otpTargetJob, setOtpTargetJob] = useState(null);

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
      subtitle="Start accepted jobs and verify completion with the customer's 6-digit OTP."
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
              className="card-minimal p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2.5 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-medium px-2.5 py-0.5 rounded-md bg-[#F1F5F9] text-[#0F172A]">
                    {b.bookingCode}
                  </span>
                  <StatusBadge status={b.status} />
                </div>

                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-[#0F172A]">{b.serviceId?.name}</h2>
                  <p className="text-sm text-[#475569] mt-0.5">
                    Customer: <strong className="text-[#0F172A] font-medium">{b.customerId?.name}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-[#475569]">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                    {b.customerId?.phone}
                  </span>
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
                  <strong className="text-[#0F172A] font-medium">Problem description:</strong> {b.problemDescription}
                </p>
              </div>

              <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] lg:pl-6 shrink-0">
                <div className="lg:text-right">
                  <span className="text-xs text-[#64748B] block">Estimated Amount</span>
                  <span className="text-xl font-semibold text-[#0F172A] tabular-nums">
                    {formatCurrency(b.estimatedPrice)}
                  </span>
                </div>

                {b.status === 'Accepted' && (
                  <button
                    type="button"
                    disabled={updatingId === b._id}
                    onClick={() => handleAdvanceStatus(b._id, 'In Progress')}
                    className="btn-primary text-xs sm:text-sm"
                  >
                    <PlayCircle className="w-4 h-4" aria-hidden="true" />
                    Mark In Progress
                  </button>
                )}

                {b.status === 'In Progress' && (
                  <button
                    type="button"
                    disabled={updatingId === b._id}
                    onClick={() => setOtpTargetJob(b)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-[#16A34A] hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium min-h-[44px] disabled:opacity-60"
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

      {otpTargetJob && (
        <CompleteJobModal
          open={Boolean(otpTargetJob)}
          onClose={() => setOtpTargetJob(null)}
          booking={otpTargetJob}
          onSuccess={() => {
            setOtpTargetJob(null);
            fetchActiveJobs();
          }}
        />
      )}
    </DashboardLayout>
  );
};

export default ProActiveJobsPage;
