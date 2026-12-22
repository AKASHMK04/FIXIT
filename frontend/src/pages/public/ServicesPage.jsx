import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, RotateCcw } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import ProfessionalCard from '../../components/common/ProfessionalCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import BookingModal from '../../components/customer/BookingModal';
import { CATEGORY_NAMES } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const ServiceDiscoveryView = ({ embedded = false }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');

  const [professionals, setProfessionals] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [bookingPro, setBookingPro] = useState(null);

  const fetchProfessionals = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.set('category', category);
      if (search.trim()) params.set('search', search.trim());
      if (location.trim()) params.set('location', location.trim());
      if (minRating) params.set('minRating', minRating);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);

      const { data } = await api.get(`/professionals?${params.toString()}`);
      setProfessionals(data.professionals || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load professionals');
    } finally {
      setLoading(false);
    }
  }, [category, search, location, minRating, maxPrice, sort]);

  useEffect(() => {
    fetchProfessionals();
  }, [fetchProfessionals]);

  useEffect(() => {
    const urlCat = searchParams.get('category');
    if (urlCat && urlCat !== category) {
      setCategory(urlCat);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user?.role === 'customer') {
      api
        .get('/customers/saved-professionals')
        .then(({ data }) => {
          setSavedIds(new Set((data.professionals || []).map((p) => p._id)));
        })
        .catch(() => {});
    }
  }, [user]);

  const handleToggleSave = async (professionalId) => {
    if (!user || user.role !== 'customer') {
      toast.error('Please log in as a customer to save professionals');
      return;
    }
    try {
      if (savedIds.has(professionalId)) {
        await api.delete(`/customers/saved-professionals/${professionalId}`);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(professionalId);
          return next;
        });
        toast.success('Removed from saved professionals');
      } else {
        await api.post(`/customers/saved-professionals/${professionalId}`);
        setSavedIds((prev) => new Set(prev).add(professionalId));
        toast.success('Saved to your favourites');
      }
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update saved professionals');
    }
  };

  const handleBookNow = (pro) => {
    if (!user) {
      toast('Please log in as a customer to book this professional');
      navigate('/login/customer');
      return;
    }
    if (user.role !== 'customer') {
      toast.error('Only customer accounts can create bookings');
      return;
    }
    setBookingPro(pro);
  };

  const handleReset = () => {
    setCategory('All');
    setSearch('');
    setLocation('');
    setMinRating('');
    setMaxPrice('');
    setSort('rating');
    if (!embedded) setSearchParams({});
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <search>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <label htmlFor="discover-search" className="visually-hidden">
                Search services or professionals
              </label>
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="discover-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search service, skill, or professional name..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div className="md:col-span-3 relative">
              <label htmlFor="discover-location" className="visually-hidden">
                Filter by city or locality
              </label>
              <MapPin
                className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="discover-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or area..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="discover-rating" className="visually-hidden">
                Minimum rating
              </label>
              <select
                id="discover-rating"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] min-h-[44px]"
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4">4.0+ Stars</option>
                <option value="3">3.0+ Stars</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="discover-sort" className="visually-hidden">
                Sort professionals
              </label>
              <select
                id="discover-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] min-h-[44px]"
              >
                <option value="rating">Top Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCategory('All')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  category === 'All'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-[#64748B] hover:bg-slate-200'
                }`}
              >
                All Categories
              </button>
              {CATEGORY_NAMES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    category === cat
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 text-[#64748B] hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="max-price" className="text-xs text-[#64748B] whitespace-nowrap">
                  Max ₹:
                </label>
                <input
                  id="max-price"
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Any"
                  className="w-24 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs text-[#0F172A]"
                />
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </search>

      {/* Results */}
      <div className="flex items-center justify-between text-sm text-[#64748B]">
        <span>
          Showing <strong className="text-[#0F172A]">{professionals.length}</strong> approved{' '}
          {professionals.length === 1 ? 'professional' : 'professionals'}
        </span>
      </div>

      {loading ? (
        <LoadingSpinner label="Searching verified professionals..." />
      ) : professionals.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="No matching professionals found"
          description="Try broadening your location, category, or price filters."
          action={
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-medium"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {professionals.map((pro) => (
            <ProfessionalCard
              key={pro._id}
              professional={pro}
              onBookNow={handleBookNow}
              showSaveButton={user?.role === 'customer'}
              isSaved={savedIds.has(pro._id)}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}

      {bookingPro && (
        <BookingModal
          open={Boolean(bookingPro)}
          onClose={() => setBookingPro(null)}
          professional={bookingPro}
          services={bookingPro.services || []}
          onSuccess={() => {
            setBookingPro(null);
            navigate('/customer/bookings');
          }}
        />
      )}
    </div>
  );
};

const ServicesPage = () => {
  return (
    <div className="min-h-dvh flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Explore Trusted Home Services
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-1">
            Compare verified professionals, view estimated prices, and book your slot online.
          </p>
        </div>
        <ServiceDiscoveryView />
      </main>
      <Footer />
    </div>
  );
};

export default ServicesPage;
