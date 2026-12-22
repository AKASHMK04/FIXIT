import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ProfessionalCard from '../../components/common/ProfessionalCard';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CustomerSavedProfessionalsPage = () => {
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/customers/saved-professionals');
      setProfessionals(data.professionals || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load saved professionals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleRemove = async (professionalId) => {
    try {
      await api.delete(`/customers/saved-professionals/${professionalId}`);
      setProfessionals((prev) => prev.filter((p) => p._id !== professionalId));
      toast.success('Removed from favourites');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not remove professional');
    }
  };

  return (
    <DashboardLayout
      title="Saved Professionals"
      subtitle="Quickly re-book your favourite trusted specialists."
    >
      {loading ? (
        <LoadingSpinner label="Loading saved professionals..." />
      ) : professionals.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved professionals yet"
          description="Tap the heart icon on any professional card while browsing services to save them here."
          action={
            <Link
              to="/customer/services"
              className="px-4 py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-semibold"
            >
              Browse Professionals
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {professionals.map((pro) => (
            <ProfessionalCard
              key={pro._id}
              professional={pro}
              showSaveButton
              isSaved
              onToggleSave={handleRemove}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default CustomerSavedProfessionalsPage;
