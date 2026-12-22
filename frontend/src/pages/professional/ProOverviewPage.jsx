import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  IndianRupee,
  Star,
  Briefcase,
  AlertTriangle,
  Plus,
  User,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProOverviewPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');

  const loadOverview = async () => {
    try {
      const res = await api.get('/professionals/overview');
      setData(res.data);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load professional overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleQuickAction = async (bookingId, status) => {
    setUpdatingId(bookingId);
    try {
      const res = await api.patch(`/bookings/${bookingId}/status`, { status });
      toast.success(res.data.message || `Booking ${status}`);
      loadOverview();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Action failed');
    } finally {
      setUpdatingId('');
    }
  };

  const stats = data?.stats || {};
  const profile = data?.profile;

  const statCards = [
    { label: 'Total Bookings', value: stats.totalBookings ?? 0, icon: CalendarCheck, color: 'text-[#2563EB] bg-blue-50' },
    { label: 'Pending Requests', value: stats.pendingRequests ?? 0, icon: Clock, color: 'text-[#F59E0B] bg-amber-50' },
    { label: 'Accepted / Active', value: stats.acceptedBookings ?? 0, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Completed Jobs', value: stats.completedJobs ?? 0, icon: CheckCircle2, color: 'text-[#16A34A] bg-emerald-50' },
    {
      label: 'Estimated Earnings',
      value: formatCurrency(stats.estimatedEarnings ?? 0),
      icon: IndianRupee,
      color: 'text-[#16A34A] bg-emerald-50',
      note: 'Estimated only',
    },
    {
      label: 'Average Rating',
      value: stats.averageRating ? `${stats.averageRating} (${stats.totalReviews})` : 'New',
      icon: Star,
      color: 'text-amber-500 bg-amber-50',
    },
  ];

  return (
    <DashboardLayout
      title="Professional Overview"
      subtitle="Manage incoming requests, active jobs, services, and estimated earnings."
    >
      {loading ? (
        <LoadingSpinner label="Loading your professional dashboard..." />
      ) : (
        <div className="space-y-6">
          {/* Verification Alert */}
          {profile?.verificationStatus !== 'Approved' && (
            <div
              role="status"
              className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                profile?.verificationStatus === 'Rejected'
                  ? 'bg-red-50 border-red-200 text-[#DC2626]'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold">
                    Verification Status: {profile?.verificationStatus}
                  </p>
                  <p className="text-xs mt-0.5">
                    {profile?.verificationStatus === 'Rejected'
                      ? `Your profile was not approved${profile.verificationNotes ? `: ${profile.verificationNotes}` : '.'}`
                      : 'Complete your profile and add services while an admin reviews your account. Only approved professionals appear in customer search.'}
                  </p>
                </div>
              </div>
              <Link
                to="/professional/profile"
                className="px-3.5 py-2 rounded-lg bg-white border border-current text-xs font-semibold shrink-0 text-center"
              >
                Complete Profile
              </Link>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3">
            <Link
              to="/professional/services"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Manage Services ({stats.servicesCount ?? 0})
            </Link>
            <Link
              to="/professional/availability"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold"
            >
              <Clock className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Update Availability
            </Link>
            <Link
              to="/professional/profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold"
            >
              <User className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Edit Profile
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">{card.label}</p>
                    <p className="text-2xl font-bold text-[#0F172A] mt-1">{card.value}</p>
                    {card.note && <p className="text-[11px] text-[#64748B] mt-0.5">{card.note}</p>}
                  </div>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Booking Requests & Upcoming Appointments */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#0F172A]">Recent Booking Requests</h2>
                <Link to="/professional/requests" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  View all
                </Link>
              </div>
              {!data?.recentRequests?.length ? (
                <p className="text-sm text-[#64748B] py-4">No pending booking requests right now.</p>
              ) : (
                <div className="space-y-3">
                  {data.recentRequests.map((req) => (
                    <div key={req._id} className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[#0F172A]">{req.serviceId?.name}</p>
                          <p className="text-xs text-[#64748B]">
                            {req.customerId?.name} &middot; {formatDate(req.bookingDate)} ({req.timeSlot})
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[#0F172A]">
                          {formatCurrency(req.estimatedPrice)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={updatingId === req._id}
                          onClick={() => handleQuickAction(req._id, 'Accepted')}
                          className="flex-1 py-2 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === req._id}
                          onClick={() => handleQuickAction(req._id, 'Rejected')}
                          className="flex-1 py-2 rounded-lg border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#0F172A]">Upcoming Appointments</h2>
                <Link to="/professional/active-jobs" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  Manage jobs
                </Link>
              </div>
              {!data?.upcomingAppointments?.length ? (
                <p className="text-sm text-[#64748B] py-4">No active appointments scheduled.</p>
              ) : (
                <div className="space-y-3">
                  {data.upcomingAppointments.map((job) => (
                    <div key={job._id} className="p-4 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-semibold text-[#64748B]">{job.bookingCode}</span>
                          <StatusBadge status={job.status} />
                        </div>
                        <p className="text-sm font-bold text-[#0F172A]">{job.serviceId?.name}</p>
                        <p className="text-xs text-[#64748B]">
                          {job.customerId?.name} &middot; {formatDate(job.bookingDate)} &middot; {job.timeSlot}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#0F172A] shrink-0">
                        {formatCurrency(job.estimatedPrice)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ProOverviewPage;
