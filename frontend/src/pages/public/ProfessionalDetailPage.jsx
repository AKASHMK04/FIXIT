import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  CheckCircle2,
  Clock,
  Calendar,
  Award,
  Heart,
  ArrowLeft,
  Star,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import BookingModal from '../../components/customer/BookingModal';
import { formatCurrency, formatDate, getInitials } from '../../utils/formatters';
import { generateTimeSlots } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import api, { getMediaUrl } from '../../services/api';
import toast from 'react-hot-toast';

const ProfessionalDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [professional, setProfessional] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState('');

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/professionals/${id}`);
        setProfessional(data.professional);
        setServices(data.services || []);
        setReviews(data.reviews || []);
        setBookedSlots(data.bookedSlots || []);
        if (data.services?.length) {
          setSelectedServiceId(data.services[0]._id);
        }
      } catch (err) {
        setError(err.friendlyMessage || 'Could not load professional details');
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id]);

  useEffect(() => {
    if (user?.role === 'customer' && id) {
      api
        .get('/customers/saved-professionals')
        .then(({ data }) => {
          setIsSaved((data.professionals || []).some((p) => p._id === id));
        })
        .catch(() => {});
    }
  }, [user, id]);

  const handleBookClick = (serviceId = '') => {
    if (!user) {
      toast('Please log in as a customer to book this service');
      navigate('/login/customer');
      return;
    }
    if (user.role !== 'customer') {
      toast.error('Only customer accounts can book services');
      return;
    }
    if (serviceId) setSelectedServiceId(serviceId);
    setBookingModalOpen(true);
  };

  const handleToggleSave = async () => {
    if (!user || user.role !== 'customer') {
      toast.error('Please log in as a customer to save professionals');
      return;
    }
    try {
      if (isSaved) {
        await api.delete(`/customers/saved-professionals/${id}`);
        setIsSaved(false);
        toast.success('Removed from favourites');
      } else {
        await api.post(`/customers/saved-professionals/${id}`);
        setIsSaved(true);
        toast.success('Saved to favourites');
      }
    } catch (err) {
      toast.error(err.friendlyMessage || 'Action failed');
    }
  };

  const slots = generateTimeSlots(
    professional?.availability?.startTime || '09:00',
    professional?.availability?.endTime || '18:00'
  );

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A] mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Services
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading professional profile..." />
        ) : error || !professional ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
            <h1 className="text-xl font-bold text-[#0F172A] mb-2">Profile Unavailable</h1>
            <p className="text-sm text-[#64748B] mb-4">{error}</p>
            <Link
              to="/services"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-medium"
            >
              Browse Professionals
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left / Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header Card */}
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {getMediaUrl(professional.userId?.profileImage) ? (
                      <img
                        src={getMediaUrl(professional.userId?.profileImage)}
                        alt={professional.userId?.name}
                        className="w-20 h-20 rounded-2xl object-cover border border-[#E2E8F0] shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-2xl bg-blue-50 text-[#2563EB] font-bold text-2xl flex items-center justify-center border border-blue-100 shrink-0">
                        {getInitials(professional.userId?.name)}
                      </div>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-2xl font-bold text-[#0F172A]">
                          {professional.userId?.name}
                        </h1>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Verified Pro
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#2563EB] mt-0.5">
                        {professional.category}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-[#64748B]">
                        <StarRating
                          rating={professional.averageRating}
                          totalReviews={professional.totalReviews}
                        />
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="w-4 h-4 text-slate-400" aria-hidden="true" />
                          {professional.experience} yrs experience
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-4 h-4 text-slate-400" aria-hidden="true" />
                          {professional.city}
                        </span>
                      </div>
                    </div>
                  </div>

                  {user?.role === 'customer' && (
                    <button
                      type="button"
                      onClick={handleToggleSave}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A] hover:bg-slate-50 shrink-0"
                    >
                      <Heart
                        className={`w-4 h-4 ${isSaved ? 'fill-[#DC2626] text-[#DC2626]' : 'text-[#64748B]'}`}
                      />
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  )}
                </div>

                {professional.bio && (
                  <div className="mt-5 pt-5 border-t border-[#E2E8F0]">
                    <h2 className="text-sm font-semibold text-[#0F172A] mb-1.5">About</h2>
                    <p className="text-sm text-[#64748B] leading-relaxed">{professional.bio}</p>
                  </div>
                )}

                {professional.skills?.length > 0 && (
                  <div className="mt-5">
                    <h2 className="text-sm font-semibold text-[#0F172A] mb-2">Skills &amp; Specializations</h2>
                    <div className="flex flex-wrap gap-2">
                      {professional.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {professional.certifications?.length > 0 && (
                  <div className="mt-5">
                    <h2 className="text-sm font-semibold text-[#0F172A] mb-2">Certifications</h2>
                    <div className="flex flex-wrap gap-2">
                      {professional.certifications.map((cert) => (
                        <span
                          key={cert}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-[#16A34A]"
                        >
                          <Award className="w-3.5 h-3.5" aria-hidden="true" />
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Services Offered */}
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs">
                <h2 className="text-lg font-bold text-[#0F172A] mb-4">
                  Services Offered ({services.length})
                </h2>

                {services.length === 0 ? (
                  <p className="text-sm text-[#64748B]">No active services listed yet.</p>
                ) : (
                  <div className="divide-y divide-[#E2E8F0]">
                    {services.map((svc) => (
                      <div
                        key={svc._id}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <h3 className="text-base font-semibold text-[#0F172A]">{svc.name}</h3>
                          <p className="text-sm text-[#64748B]">{svc.description}</p>
                          <div className="flex items-center gap-3 text-xs text-[#64748B] pt-1">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              {svc.duration}
                            </span>
                            <span>&middot;</span>
                            <span>{svc.category}</span>
                          </div>
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <div className="text-right">
                            <span className="text-[11px] text-[#64748B] block">Est. Price</span>
                            <span className="text-lg font-bold text-[#0F172A]">
                              {formatCurrency(svc.price)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleBookClick(svc._id)}
                            disabled={!professional.isAvailable}
                            className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors min-h-[40px] disabled:opacity-50"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Customer Reviews */}
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Customer Reviews ({reviews.length})
                  </h2>
                  <StarRating
                    rating={professional.averageRating}
                    totalReviews={professional.totalReviews}
                  />
                </div>

                {reviews.length === 0 ? (
                  <p className="text-sm text-[#64748B]">
                    No reviews yet. Be the first customer to review after booking!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((rev) => (
                      <div key={rev._id} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-blue-100 text-[#2563EB] text-xs font-bold flex items-center justify-center">
                              {getInitials(rev.customerId?.name)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[#0F172A]">
                                {rev.customerId?.name || 'Customer'}
                              </p>
                              <p className="text-xs text-[#64748B]">{formatDate(rev.createdAt)}</p>
                            </div>
                          </div>
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-700">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                            {rev.rating}
                          </div>
                        </div>
                        <p className="text-sm text-[#0F172A] leading-relaxed">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right Sidebar: Availability & Quick Book */}
            <aside className="space-y-6">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs sticky top-24 space-y-5">
                <div>
                  <span className="text-xs text-[#64748B]">Services starting from</span>
                  <p className="text-2xl font-bold text-[#0F172A]">
                    {professional.startingPrice
                      ? formatCurrency(professional.startingPrice)
                      : 'Contact for estimate'}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Estimated pricing &middot; Pay offline upon completion
                  </p>
                </div>

                <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
                  <div className="flex items-start gap-2.5 text-sm">
                    <Calendar className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#0F172A]">Working Days</p>
                      <p className="text-xs text-[#64748B]">
                        {professional.availability?.days?.join(', ') || 'Mon - Sat'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm">
                    <Clock className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#0F172A]">Working Hours</p>
                      <p className="text-xs text-[#64748B]">
                        {professional.availability?.startTime || '09:00'} –{' '}
                        {professional.availability?.endTime || '18:00'}
                      </p>
                    </div>
                  </div>
                  {professional.serviceAreas?.length > 0 && (
                    <div className="flex items-start gap-2.5 text-sm">
                      <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-medium text-[#0F172A]">Service Areas</p>
                        <p className="text-xs text-[#64748B]">
                          {professional.serviceAreas.join(', ')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-[#E2E8F0] pt-4">
                  <p className="text-xs font-semibold text-[#0F172A] mb-2">Available Booking Slots</p>
                  <div className="flex flex-wrap gap-1.5">
                    {slots.slice(0, 6).map((slot) => (
                      <span
                        key={slot}
                        className="px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-medium text-[#64748B]"
                      >
                        {slot}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookClick(services[0]?._id)}
                  disabled={!professional.isAvailable || services.length === 0}
                  className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white font-semibold text-sm transition-colors min-h-[48px] disabled:opacity-50"
                >
                  {professional.isAvailable ? 'Book Now' : 'Currently Unavailable'}
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />

      {bookingModalOpen && professional && (
        <BookingModal
          open={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          professional={professional}
          services={services}
          initialServiceId={selectedServiceId}
          bookedSlots={bookedSlots}
          onSuccess={() => {
            setBookingModalOpen(false);
            navigate('/customer/bookings');
          }}
        />
      )}
    </div>
  );
};

export default ProfessionalDetailPage;
