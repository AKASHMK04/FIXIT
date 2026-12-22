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
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CustomerOverviewPage = () => {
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
      color: 'text-[#2563EB] bg-blue-50',
    },
    {
      label: 'Pending Bookings',
      value: data?.stats?.pendingBookings ?? 0,
      icon: Clock,
      color: 'text-[#F59E0B] bg-amber-50',
    },
    {
      label: 'Active Bookings',
      value: data?.stats?.activeBookings ?? 0,
      icon: PlayCircle,
      color: 'text-indigo-600 bg-indigo-50',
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
        <div className="space-y-8">
          {/* Quick Service Search */}
          <search>
            <form
              onSubmit={handleQuickSearch}
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row gap-3"
            >
              <div className="flex-1 relative">
                <label htmlFor="cust-quick-search" className="visually-hidden">
                  Quick service search
                </label>
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="cust-quick-search"
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Quick search: Plumbing, AC service, Electrician..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold min-h-[44px]"
              >
                Find Services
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
                  className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">{card.label}</p>
                    <p className="text-2xl font-bold text-[#0F172A] mt-1">{card.value}</p>
                  </div>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Bookings */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">Recent Bookings</h2>
              <Link
                to="/customer/bookings"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:underline"
              >
                View all
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {!data?.recentBookings?.length ? (
              <div className="py-6 text-center text-sm text-[#64748B]">
                You haven&apos;t made any bookings yet.{' '}
                <Link to="/customer/services" className="text-[#2563EB] font-semibold hover:underline">
                  Find a service
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs text-[#64748B] uppercase">
                      <th scope="col" className="py-3 pr-4 font-semibold">Booking ID</th>
                      <th scope="col" className="py-3 pr-4 font-semibold">Service</th>
                      <th scope="col" className="py-3 pr-4 font-semibold">Professional</th>
                      <th scope="col" className="py-3 pr-4 font-semibold">Schedule</th>
                      <th scope="col" className="py-3 pr-4 font-semibold">Est. Price</th>
                      <th scope="col" className="py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {data.recentBookings.map((b) => (
                      <tr key={b._id}>
                        <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#0F172A]">
                          {b.bookingCode}
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-[#0F172A]">
                          {b.serviceId?.name || 'Service'}
                        </td>
                        <td className="py-3.5 pr-4 text-[#64748B]">
                          {b.professionalId?.userId?.name || 'Professional'}
                        </td>
                        <td className="py-3.5 pr-4 text-[#64748B] whitespace-nowrap">
                          {formatDate(b.bookingDate)} &middot; {b.timeSlot}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold text-[#0F172A]">
                          {formatCurrency(b.estimatedPrice)}
                        </td>
                        <td className="py-3.5">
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
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">Recommended Professionals</h2>
              <Link
                to="/customer/services"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:underline"
              >
                Explore all
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(data?.recommendedProfessionals || []).map((pro) => (
                <ProfessionalCard key={pro._id} professional={pro} />
              ))}
            </div>
          </section>

          {/* Popular Services */}
          {data?.popularServices?.length > 0 && (
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
              <h2 className="text-lg font-bold text-[#0F172A] mb-4">Popular Services</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.popularServices.map((svc) => (
                  <Link
                    key={svc._id}
                    to={`/professionals/${svc.professionalId?._id}`}
                    className="p-4 rounded-xl border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-blue-50/30 transition-colors flex flex-col justify-between gap-2"
                  >
                    <div>
                      <span className="text-[11px] font-semibold text-[#2563EB] uppercase">
                        {svc.category}
                      </span>
                      <h3 className="text-sm font-bold text-[#0F172A] mt-0.5">{svc.name}</h3>
                      <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{svc.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
                      <span className="text-[#64748B]">
                        By {svc.professionalId?.userId?.name}
                      </span>
                      <span className="font-bold text-[#0F172A]">{formatCurrency(svc.price)}</span>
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
