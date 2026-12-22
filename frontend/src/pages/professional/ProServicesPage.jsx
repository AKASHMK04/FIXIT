import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Clock, Briefcase, Power } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ServiceFormModal from '../../components/professional/ServiceFormModal';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import api, { getMediaUrl } from '../../services/api';
import toast from 'react-hot-toast';

const ProServicesPage = () => {
  const { professionalProfile } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/services/my-services');
      setServices(data.services || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleToggleActive = async (svc) => {
    try {
      const { data } = await api.put(`/services/${svc._id}`, {
        isActive: !svc.isActive,
      });
      setServices((prev) => prev.map((s) => (s._id === svc._id ? data.service : s)));
      toast.success(data.service.isActive ? 'Service enabled' : 'Service disabled');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update service status');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/services/${deleteTarget._id}`);
      setServices((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      toast.success('Service deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete service');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Services"
      subtitle="Create, price, enable, or update the household services you offer."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#475569]">
            Showing <strong className="text-[#0F172A] font-semibold">{services.length}</strong> listed services
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingService(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Service
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your services..." />
        ) : services.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="You haven't added any services yet"
            description="Create your first service listing with estimated pricing so customers can book you once approved."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingService(null);
                  setModalOpen(true);
                }}
                className="btn-primary"
              >
                Add First Service
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((svc) => (
              <article
                key={svc._id}
                className={`card-minimal p-5 flex flex-col justify-between gap-4 ${
                  svc.isActive ? '' : 'opacity-75'
                }`}
              >
                <div>
                  {svc.image && (
                    <img
                      src={getMediaUrl(svc.image)}
                      alt={svc.name}
                      className="w-full h-36 object-cover rounded-lg mb-3 border border-[#E2E8F0]"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-[#4F46E5] bg-[#EEF2FF] px-2.5 py-0.5 rounded-md">
                      {svc.category}
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        svc.isActive
                          ? 'bg-emerald-50 text-[#16A34A]'
                          : 'bg-[#F1F5F9] text-[#64748B]'
                      }`}
                    >
                      {svc.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-[#0F172A] mb-1">{svc.name}</h2>
                  <p className="text-sm text-[#475569] line-clamp-3">{svc.description}</p>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {svc.duration}
                    </span>
                    <span className="text-lg font-semibold text-[#0F172A] tabular-nums">
                      {formatCurrency(svc.price)}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(svc)}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                    >
                      <Power className="w-3.5 h-3.5" aria-hidden="true" />
                      {svc.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingService(svc);
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#4F46E5] hover:bg-[#EEF2FF]"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(svc)}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-red-200 text-xs font-medium text-[#DC2626] hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <ServiceFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialService={editingService}
        defaultCategory={professionalProfile?.category || 'Plumbing'}
        onSuccess={() => {
          setModalOpen(false);
          fetchServices();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete Service"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </DashboardLayout>
  );
};

export default ProServicesPage;
