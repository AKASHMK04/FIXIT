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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Filter Sidebar */}
      <aside className="lg:col-span-3 card-minimal p-5 space-y-5 lg:sticky lg:top-20">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <h2 className="text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
            Filters
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        <search className="space-y-4">
          <div>
            <label htmlFor="discover-search" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              Keyword or Service
            </label>
            <div className="flex items-center gap-2.5 px-3 min-h-[44px] rounded-[10px] border border-[#E2E8F0] bg-white focus-within:border-[#4F46E5] focus-within:ring-3 focus-within:ring-[#EEF2FF] transition-all">
              <Search className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <input
                id="discover-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Plumbing, AC, fan..."
                className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none py-2"
              />
            </div>
          </div>

          <div>
            <label htmlFor="discover-location" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              City / Area
            </label>
            <div className="flex items-center gap-2.5 px-3 min-h-[44px] rounded-[10px] border border-[#E2E8F0] bg-white focus-within:border-[#4F46E5] focus-within:ring-3 focus-within:ring-[#EEF2FF] transition-all">
              <MapPin className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <input
                id="discover-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru, Mumbai..."
                className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none py-2"
              />
            </div>
          </div>

          <div>
            <span className="block text-[13px] font-medium text-[#0F172A] mb-2">Category</span>
            <div className="flex flex-wrap lg:flex-col gap-1">
              <button
                type="button"
                onClick={() => setCategory('All')}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  category === 'All'
                    ? 'bg-[#EEF2FF] text-[#4F46E5] font-semibold'
                    : 'text-[#475569] hover:bg-[#F1F5F9]'
                }`}
              >
                All Categories
              </button>
              {CATEGORY_NAMES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    category === cat
                      ? 'bg-[#EEF2FF] text-[#4F46E5] font-semibold'
                      : 'text-[#475569] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 pt-2 border-t border-[#E2E8F0]">
            <div>
              <label htmlFor="discover-rating" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
                Minimum Rating
              </label>
              <select
                id="discover-rating"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="input-field"
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4">4.0+ Stars</option>
                <option value="3">3.0+ Stars</option>
              </select>
            </div>

            <div>
              <label htmlFor="max-price" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
                Max Price (₹)
              </label>
              <input
                id="max-price"
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Any budget"
                className="input-field tabular-nums"
              />
            </div>
          </div>
        </search>
      </aside>

      {/* Results Column */}
      <div className="lg:col-span-9 space-y-4">
        <div className="card-minimal px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-[#475569]">
            Showing <strong className="text-[#0F172A] font-semibold tabular-nums">{professionals.length}</strong>{' '}
            verified {professionals.length === 1 ? 'professional' : 'professionals'}
          </span>

          <div className="flex items-center gap-2">
            <label htmlFor="discover-sort" className="text-xs font-medium text-[#64748B]">
              Sort by:
            </label>
            <select
              id="discover-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-xs sm:text-sm font-medium text-[#0F172A]"
            >
              <option value="rating">Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="experience">Most Experienced</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Finding verified professionals..." />
        ) : professionals.length === 0 ? (
          <EmptyState
            icon={SlidersHorizontal}
            title="No matching professionals found"
            description="Try broadening your location, category, or price filters."
            action={
              <button type="button" onClick={handleReset} className="btn-primary">
                Clear All Filters
              </button>
            }
          />
        ) : (
          <div className="space-y-4">
            {professionals.map((pro) => (
              <ProfessionalCard
                key={pro._id}
                layout="horizontal"
                professional={pro}
                onBookNow={handleBookNow}
                showSaveButton={user?.role === 'customer'}
                isSaved={savedIds.has(pro._id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </div>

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
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0F172A]">
            Browse Trusted Professionals
          </h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            Filter by category, city, rating, or budget and select a specialist to book.
          </p>
        </div>
        <ServiceDiscoveryView />
      </main>
      <Footer />
    </div>
  );
};

export default ServicesPage;
