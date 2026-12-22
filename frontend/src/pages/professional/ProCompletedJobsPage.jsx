import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProCompletedJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCompleted = async () => {
      try {
        const { data } = await api.get('/professionals/bookings?status=Completed');
        setJobs(data.bookings || []);
      } catch (err) {
        toast.error(err.friendlyMessage || 'Failed to load completed jobs');
      } finally {
        setLoading(false);
      }
    };
    loadCompleted();
  }, []);

  return (
    <DashboardLayout
      title="Completed Jobs"
      subtitle="History of all successfully finished customer bookings."
    >
      {loading ? (
        <LoadingSpinner label="Loading completed jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No completed jobs yet"
          description="Jobs marked as Completed will appear in this archive."
        />
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B] uppercase">
                <tr>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Booking ID</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Customer</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Service</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Completion Date</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Est. Amount</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {jobs.map((job) => (
                  <tr key={job._id}>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0F172A]">
                      {job.bookingCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#0F172A]">{job.customerId?.name}</p>
                      <p className="text-xs text-[#64748B]">{job.customerId?.phone}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#0F172A]">{job.serviceId?.name}</td>
                    <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap">
                      {formatDate(job.completedAt || job.updatedAt)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#0F172A]">
                      {formatCurrency(job.estimatedPrice)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={job.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ProCompletedJobsPage;
