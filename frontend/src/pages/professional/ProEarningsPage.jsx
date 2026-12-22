import { useEffect, useState } from 'react';
import { IndianRupee, CheckCircle2, Info } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProEarningsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEarnings = async () => {
      try {
        const res = await api.get('/professionals/overview');
        setData(res.data);
      } catch (err) {
        toast.error(err.friendlyMessage || 'Failed to load earnings');
      } finally {
        setLoading(false);
      }
    };
    loadEarnings();
  }, []);

  return (
    <DashboardLayout
      title="Estimated Earnings"
      subtitle="Summary of estimated earnings calculated from completed bookings."
    >
      {loading ? (
        <LoadingSpinner label="Calculating estimated earnings..." />
      ) : (
        <div className="space-y-6">
          <div
            role="note"
            className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3 text-sm text-[#1E40AF]"
          >
            <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Estimated Earnings Notice:</strong> Figures below are estimated totals based on service prices of completed bookings. FixIt does not process online payments; settlements happen directly with customers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Total Estimated Earnings</p>
                <p className="text-3xl font-bold text-[#0F172A] mt-1">
                  {formatCurrency(data?.stats?.estimatedEarnings ?? 0)}
                </p>
                <p className="text-xs text-[#64748B] mt-1">Not actual received online payments</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center">
                <IndianRupee className="w-6 h-6" aria-hidden="true" />
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Completed Jobs</p>
                <p className="text-3xl font-bold text-[#0F172A] mt-1">
                  {data?.stats?.completedJobs ?? 0}
                </p>
                <p className="text-xs text-[#64748B] mt-1">Verified completed bookings</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Monthly Estimated Earnings Chart */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0F172A] mb-4">
              Monthly Estimated Earnings (Last 6 Months)
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.monthlyEarnings || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    formatter={(val) => [formatCurrency(val), 'Estimated Earnings']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                    }}
                  />
                  <Bar dataKey="earnings" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Recent Completed Bookings */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-base font-bold text-[#0F172A]">Recent Completed Bookings</h2>
            </div>
            {!data?.completedBookings?.length ? (
              <p className="p-6 text-sm text-[#64748B]">No completed bookings yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B] uppercase">
                    <tr>
                      <th scope="col" className="py-3 px-4 font-semibold">Booking ID</th>
                      <th scope="col" className="py-3 px-4 font-semibold">Customer</th>
                      <th scope="col" className="py-3 px-4 font-semibold">Service</th>
                      <th scope="col" className="py-3 px-4 font-semibold">Completed On</th>
                      <th scope="col" className="py-3 px-4 font-semibold">Est. Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {data.completedBookings.map((b) => (
                      <tr key={b._id}>
                        <td className="py-3 px-4 font-mono text-xs font-semibold">{b.bookingCode}</td>
                        <td className="py-3 px-4">{b.customerId?.name}</td>
                        <td className="py-3 px-4">{b.serviceId?.name}</td>
                        <td className="py-3 px-4 text-[#64748B]">
                          {formatDate(b.completedAt || b.updatedAt)}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#16A34A]">
                          {formatCurrency(b.estimatedPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ProEarningsPage;
