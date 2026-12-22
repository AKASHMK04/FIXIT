import { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, Check, X, MapPin, Briefcase, Users, Clock, CheckCircle2, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminVerificationPage = () => {
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [professionals, setProfessionals] = useState([]);
  const [allCounts, setAllCounts] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');

  const fetchProfessionals = useCallback(async () => {
    setLoading(true);
    try {
      const [filteredRes, allRes] = await Promise.all([
        api.get(`/admin/professionals/pending?status=${encodeURIComponent(statusFilter)}`),
        api.get('/admin/professionals/pending?status=All'),
      ]);
      setProfessionals(filteredRes.data.professionals || []);
      const all = allRes.data.professionals || [];
      setAllCounts({
        total: all.length,
        pending: all.filter((p) => p.verificationStatus === 'Pending').length,
        approved: all.filter((p) => p.verificationStatus === 'Approved').length,
        rejected: all.filter((p) => p.verificationStatus === 'Rejected').length,
      });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load verification queue');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchProfessionals();
  }, [fetchProfessionals]);

  const handleVerify = async (id, verificationStatus) => {
    setProcessingId(id);
    try {
      const { data } = await api.patch(`/admin/professionals/${id}/verification`, {
        verificationStatus,
      });
      toast.success(data.message || `Professional marked ${verificationStatus}`);
      fetchProfessionals();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to update verification status');
    } finally {
      setProcessingId('');
    }
  };

  const statCards = [
    { label: 'Total Professionals', value: allCounts.total, icon: Users, color: 'text-[#4F46E5] bg-[#EEF2FF]' },
    { label: 'Pending Review', value: allCounts.pending, icon: Clock, color: 'text-[#D97706] bg-amber-50' },
    { label: 'Approved Pros', value: allCounts.approved, icon: CheckCircle2, color: 'text-[#16A34A] bg-emerald-50' },
    { label: 'Rejected', value: allCounts.rejected, icon: XCircle, color: 'text-[#DC2626] bg-red-50' },
  ];

  return (
    <DashboardLayout
      title="Admin Verification Console"
      subtitle="Review newly registered professionals and control public marketplace eligibility."
    >
      <div className="space-y-6">
        {/* Analytics Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="card-minimal p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">{card.label}</p>
                  <p className="text-2xl font-semibold text-[#0F172A] mt-1 tabular-nums">{card.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {['Pending', 'Approved', 'Rejected', 'All'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors min-h-[38px] ${
                statusFilter === st
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading verification queue..." />
        ) : professionals.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title={`No ${statusFilter.toLowerCase()} professionals`}
            description="All professional verification requests in this filter have been processed."
          />
        ) : (
          <div className="card-minimal overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B] uppercase">
                  <tr>
                    <th scope="col" className="py-3.5 px-5 font-medium">Professional</th>
                    <th scope="col" className="py-3.5 px-4 font-medium">Category &amp; Location</th>
                    <th scope="col" className="py-3.5 px-4 font-medium">Experience</th>
                    <th scope="col" className="py-3.5 px-4 font-medium">Registered</th>
                    <th scope="col" className="py-3.5 px-4 font-medium">Status</th>
                    <th scope="col" className="py-3.5 px-5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {professionals.map((pro) => (
                    <tr key={pro._id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#0F172A]">{pro.userId?.name}</p>
                        <p className="text-xs text-[#64748B]">
                          {pro.userId?.email} &middot; {pro.userId?.phone}
                        </p>
                        {pro.bio && (
                          <p className="text-xs text-[#475569] mt-1 max-w-md line-clamp-1">{pro.bio}</p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-block text-xs font-medium text-[#4F46E5] bg-[#EEF2FF] px-2 py-0.5 rounded mb-1">
                          {pro.category}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-[#475569]">
                          <MapPin className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                          {pro.city}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-[#475569] tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                          {pro.experience} yrs
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                        {formatDate(pro.createdAt)}
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={pro.verificationStatus} />
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {pro.verificationStatus !== 'Approved' && (
                            <button
                              type="button"
                              disabled={processingId === pro._id}
                              onClick={() => handleVerify(pro._id, 'Approved')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-medium min-h-[36px] disabled:opacity-60"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Approve
                            </button>
                          )}
                          {pro.verificationStatus !== 'Rejected' && (
                            <button
                              type="button"
                              disabled={processingId === pro._id}
                              onClick={() => handleVerify(pro._id, 'Rejected')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs font-medium min-h-[36px] disabled:opacity-60"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminVerificationPage;
