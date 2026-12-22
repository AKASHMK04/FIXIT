import { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, Check, X, MapPin, Briefcase } from 'lucide-react';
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
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');

  const fetchProfessionals = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/admin/professionals/pending?status=${encodeURIComponent(statusFilter)}`
      );
      setProfessionals(data.professionals || []);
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

  return (
    <DashboardLayout
      title="Professional Verification Queue"
      subtitle="Approve or reject newly registered professionals before they appear in public search."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {['Pending', 'Approved', 'Rejected', 'All'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                statusFilter === st
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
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
          <div className="space-y-4">
            {professionals.map((pro) => (
              <article
                key={pro._id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-bold text-[#0F172A]">
                      {pro.userId?.name}
                    </h2>
                    <StatusBadge status={pro.verificationStatus} />
                    <span className="text-xs font-semibold text-[#2563EB]">
                      {pro.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {pro.userId?.email} &middot; {pro.userId?.phone} &middot; Registered{' '}
                    {formatDate(pro.createdAt)}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-[#64748B] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {pro.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                      {pro.experience} yrs experience
                    </span>
                  </div>
                  {pro.bio && (
                    <p className="text-xs text-[#0F172A] pt-1 max-w-2xl">{pro.bio}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {pro.verificationStatus !== 'Approved' && (
                    <button
                      type="button"
                      disabled={processingId === pro._id}
                      onClick={() => handleVerify(pro._id, 'Approved')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-semibold min-h-[40px]"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Approve
                    </button>
                  )}
                  {pro.verificationStatus !== 'Rejected' && (
                    <button
                      type="button"
                      disabled={processingId === pro._id}
                      onClick={() => handleVerify(pro._id, 'Rejected')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs font-semibold min-h-[40px]"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                      Reject
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminVerificationPage;
