import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  PlayCircle,
  CheckCircle2,
  Search,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import ProfessionalCard from '../../components/common/ProfessionalCard';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CustomerOverviewPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quickSearch, setQuickSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const res = await api.get('/customers/overview');
        setData(res.data);
      } catch (err) {
        toast.error(err.friendlyMessage || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadOverview();
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/customer/services?search=${encodeURIComponent(q)}` : '/customer/services');
  };

  const statCards = [
    {
      label: 'Total Bookings',
      value: data?.stats?.totalBookings ?? 0,
      icon: CalendarCheck,
      color: 'text-[#4F46E5] bg-[#EEF2FF]',
    },
    {
      label: 'Pending Bookings',
      value: data?.stats?.pendingBookings ?? 0,
      icon: Clock,
      color: 'text-[#D97706] bg-amber-50',
    },
    {
      label: 'Active Bookings',
      value: data?.stats?.activeBookings ?? 0,
      icon: PlayCircle,
      color: 'text-[#0284C7] bg-sky-50',
    },
    {
      label: 'Completed Bookings',
      value: data?.stats?.completedBookings ?? 0,
      icon: CheckCircle2,
      color: 'text-[#16A34A] bg-emerald-50',
    },
  ];

  return (
    <DashboardLayout
      title="Customer Overview"
      subtitle="Track your bookings, search services, and connect with trusted professionals."
    >
      {loading ? (
        <LoadingSpinner label="Loading your overview..." />
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="card-minimal p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-[#0F172A]">
                Welcome back, {user?.name?.split(' ')[0] || 'there'}
              </h2>
              <p className="text-sm text-[#475569] mt-0.5">
                Search for a home service or check your upcoming appointments below.
              </p>
            </div>
            <Link to="/customer/services" className="btn-primary shrink-0">
              Find a Service
            </Link>
          </div>

          {/* Quick Service Search */}
          <search>
            <form
              onSubmit={handleQuickSearch}
              className="card-minimal p-3 sm:p-4 flex flex-col sm:flex-row gap-3"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3.5 min-h-[44px] rounded-[10px] border border-[#E2E8F0] bg-white focus-within:border-[#4F46E5] focus-within:ring-3 focus-within:ring-[#EEF2FF] transition-all">
                <Search className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                <label htmlFor="cust-quick-search" className="visually-hidden">
                  Quick service search
                </label>
                <input
                  id="cust-quick-search"
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Quick search: Plumbing, AC service, Electrician..."
                  className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none py-2"
                />
              </div>
              <button type="submit" className="btn-primary shrink-0">
                Search Services
              </button>
            </form>
          </search>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="card-minimal p-5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">{card.label}</p>
                    <p className="text-2xl font-semibold text-[#0F172A] mt-1 tabular-nums">
                      {card.value}
                    </p>
                  </div>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Bookings Table */}
          <section className="card-minimal overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A]">Recent Bookings</h2>
              <Link
                to="/customer/bookings"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                View all
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {!data?.recentBookings?.length ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                You haven&apos;t made any bookings yet.{' '}
                <Link to="/customer/services" className="text-[#4F46E5] font-medium hover:underline">
                  Find a service
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B] uppercase">
                    <tr>
                      <th scope="col" className="py-3.5 px-5 font-medium">Booking ID</th>
                      <th scope="col" className="py-3.5 px-4 font-medium">Service</th>
                      <th scope="col" className="py-3.5 px-4 font-medium">Professional</th>
                      <th scope="col" className="py-3.5 px-4 font-medium">Schedule</th>
                      <th scope="col" className="py-3.5 px-4 font-medium">Est. Price</th>
                      <th scope="col" className="py-3.5 px-4 font-medium">Completion OTP</th>
                      <th scope="col" className="py-3.5 px-5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {data.recentBookings.map((b) => (
                      <tr key={b._id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-3.5 px-5 font-mono text-xs font-medium text-[#0F172A]">
                          {b.bookingCode}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#0F172A]">
                          {b.serviceId?.name || 'Service'}
                        </td>
                        <td className="py-3.5 px-4 text-[#475569]">
                          {b.professionalId?.userId?.name || 'Professional'}
                        </td>
                        <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap tabular-nums">
                          {formatDate(b.bookingDate)} &middot; {b.timeSlot}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#0F172A] tabular-nums">
                          {formatCurrency(b.estimatedPrice)}
                        </td>
                        <td className="py-3.5 px-4">
                          {b.completionOtp && ['Pending', 'Accepted', 'In Progress'].includes(b.status) ? (
                            <span className="font-mono text-xs font-semibold px-2 py-1 rounded-md bg-[#EEF2FF] border border-[#E0E7FF] text-[#4F46E5]">
                              {b.completionOtp}
                            </span>
                          ) : (
                            <span className="text-xs text-[#64748B]">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-5">
                          <StatusBadge status={b.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Recommended Professionals */}
          <section className="card-minimal p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-semibold text-[#0F172A]">Recommended Professionals</h2>
                <p className="text-xs text-[#64748B] mt-0.5">Verified specialists ready for your next home service</p>
              </div>
              <Link
                to="/customer/services"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                Explore all
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {(data?.recommendedProfessionals || []).map((pro) => (
                <ProfessionalCard key={pro._id} professional={pro} />
              ))}
            </div>
          </section>

          {/* Popular Services */}
          {data?.popularServices?.length > 0 && (
            <section className="card-minimal p-6">
              <h2 className="text-lg font-semibold text-[#0F172A] mb-4">Popular Services</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.popularServices.map((svc) => (
                  <Link
                    key={svc._id}
                    to={`/professionals/${svc.professionalId?._id}`}
                    className="p-4 rounded-xl border border-[#E2E8F0] hover:border-[#4F46E5] hover:bg-[#EEF2FF]/30 transition-colors flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <span className="inline-block text-[11px] font-medium text-[#4F46E5] bg-[#EEF2FF] px-2 py-0.5 rounded">
                        {svc.category}
                      </span>
                      <h3 className="text-sm font-semibold text-[#0F172A] mt-2">{svc.name}</h3>
                      <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{svc.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0] text-xs">
                      <span className="text-[#475569]">
                        By {svc.professionalId?.userId?.name}
                      </span>
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {formatCurrency(svc.price)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default CustomerOverviewPage;
