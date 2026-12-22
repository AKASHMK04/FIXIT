import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  BadgeCheck,
  Clock,
  Calendar,
  Award,
  Heart,
  ArrowLeft,
  Star,
  KeyRound,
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
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#4F46E5] mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Professionals
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading professional profile..." />
        ) : error || !professional ? (
          <div className="card-minimal p-8 text-center">
            <h1 className="text-xl font-semibold text-[#0F172A] mb-2">Profile Unavailable</h1>
            <p className="text-sm text-[#475569] mb-4">{error}</p>
            <Link to="/services" className="btn-primary">
              Browse Professionals
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left / Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header Card */}
              <section className="card-minimal p-6 sm:p-7">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {getMediaUrl(professional.userId?.profileImage) ? (
                      <img
                        src={getMediaUrl(professional.userId?.profileImage)}
                        alt={professional.userId?.name}
                        className="w-18 h-18 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                      />
                    ) : (
                      <div className="w-18 h-18 rounded-xl bg-[#EEF2FF] text-[#4F46E5] font-semibold text-xl flex items-center justify-center border border-[#E0E7FF] shrink-0">
                        {getInitials(professional.userId?.name)}
                      </div>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-2xl font-semibold text-[#0F172A]">
                          {professional.userId?.name}
                        </h1>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[#16A34A] text-xs font-medium">
                          <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          Verified Pro
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#4F46E5] mt-0.5">
                        {professional.category}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-[#475569]">
                        <StarRating
                          rating={professional.averageRating}
                          totalReviews={professional.totalReviews}
                        />
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Briefcase className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                          {professional.experience} yrs experience
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                          {professional.city}
                        </span>
                      </div>
                    </div>
                  </div>

                  {user?.role === 'customer' && (
                    <button
                      type="button"
                      onClick={handleToggleSave}
                      className="btn-secondary min-h-[40px] py-2 px-3.5 shrink-0"
                    >
                      <Heart
                        className={`w-4 h-4 ${isSaved ? 'fill-[#DC2626] text-[#DC2626]' : 'text-[#64748B]'}`}
                      />
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  )}
                </div>

                {professional.bio && (
                  <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
                    <h2 className="text-sm font-semibold text-[#0F172A] mb-1.5">About</h2>
                    <p className="text-sm text-[#475569] leading-relaxed">{professional.bio}</p>
                  </div>
                )}

                {professional.skills?.length > 0 && (
                  <div className="mt-5">
                    <h2 className="text-sm font-semibold text-[#0F172A] mb-2">Skills &amp; Specializations</h2>
                    <div className="flex flex-wrap gap-2">
                      {professional.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-md bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]"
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
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-medium text-[#16A34A]"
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
              <section className="card-minimal p-6 sm:p-7">
                <h2 className="text-lg font-semibold text-[#0F172A] mb-4">
                  Services Offered ({services.length})
                </h2>

                {services.length === 0 ? (
                  <p className="text-sm text-[#64748B]">No active services listed yet.</p>
                ) : (
                  <div className="space-y-3">
                    {services.map((svc) => (
                      <div
                        key={svc._id}
                        className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#E0E7FF] hover:bg-[#EEF2FF]/35 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <h3 className="text-base font-semibold text-[#0F172A]">{svc.name}</h3>
                          <p className="text-sm text-[#475569]">{svc.description}</p>
                          <div className="flex items-center gap-3 text-xs text-[#64748B] pt-1">
                            <span className="inline-flex items-center gap-1 font-medium">
                              <Clock className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                              {svc.duration}
                            </span>
                            <span>&middot;</span>
                            <span>{svc.category}</span>
                          </div>
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <div className="sm:text-right">
                            <span className="text-[11px] text-[#64748B] block">Est. Price</span>
                            <span className="text-lg font-semibold text-[#0F172A] tabular-nums">
                              {formatCurrency(svc.price)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleBookClick(svc._id)}
                            disabled={!professional.isAvailable}
                            className="btn-primary min-h-[40px] py-2 px-4"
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
              <section className="card-minimal p-6 sm:p-7">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-[#0F172A]">
                    Customer Reviews ({reviews.length})
                  </h2>
                  <StarRating
                    rating={professional.averageRating}
                    totalReviews={professional.totalReviews}
                  />
                </div>

                {reviews.length === 0 ? (
                  <p className="text-sm text-[#64748B]">
                    No reviews yet. Be the first customer to review after booking.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div key={rev._id} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4F46E5] text-xs font-semibold flex items-center justify-center">
                              {getInitials(rev.customerId?.name)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[#0F172A]">
                                {rev.customerId?.name || 'Customer'}
                              </p>
                              <p className="text-xs text-[#64748B]">{formatDate(rev.createdAt)}</p>
                            </div>
                          </div>
                          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-[#D97706]">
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

            {/* Right Sidebar */}
            <aside className="space-y-6">
              <div className="card-minimal p-6 sticky top-24 space-y-5">
                <div>
                  <span className="text-xs text-[#64748B]">Services starting from</span>
                  <p className="text-2xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
                    {professional.startingPrice
                      ? formatCurrency(professional.startingPrice)
                      : 'Contact for estimate'}
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">
                    Estimated pricing &middot; Pay offline upon completion
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#EEF2FF] border border-[#E0E7FF] flex items-start gap-2.5 text-xs text-[#312E81]">
                  <KeyRound className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    You receive a <strong>6-digit completion OTP</strong> when booking to confirm job completion.
                  </span>
                </div>

                <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
                  <div className="flex items-start gap-2.5 text-sm">
                    <Calendar className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#0F172A]">Working Days</p>
                      <p className="text-xs text-[#64748B]">
                        {professional.availability?.days?.join(', ') || 'Mon - Sat'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm">
                    <Clock className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#0F172A]">Working Hours</p>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {professional.availability?.startTime || '09:00'} –{' '}
                        {professional.availability?.endTime || '18:00'}
                      </p>
                    </div>
                  </div>
                  {professional.serviceAreas?.length > 0 && (
                    <div className="flex items-start gap-2.5 text-sm">
                      <MapPin className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" aria-hidden="true" />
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
                  <p className="text-xs font-semibold text-[#0F172A] mb-2">Available Time Slots</p>
                  <div className="flex flex-wrap gap-1.5">
                    {slots.slice(0, 6).map((slot) => (
                      <span
                        key={slot}
                        className="px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-medium text-[#475569] tabular-nums"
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
                  className="btn-primary w-full min-h-[48px]"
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
