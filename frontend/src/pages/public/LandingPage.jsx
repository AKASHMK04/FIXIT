import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  UserCheck,
  CalendarClock,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import CategoryIcon from '../../components/common/CategoryIcon';
import ProfessionalCard from '../../components/common/ProfessionalCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import api from '../../services/api';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Choose a service',
    description: 'Browse 8+ household service categories and view transparent estimated pricing.',
    icon: ClipboardCheck,
  },
  {
    step: '02',
    title: 'Find a trusted professional',
    description: 'Compare verified professionals by experience, city, ratings, and customer reviews.',
    icon: UserCheck,
  },
  {
    step: '03',
    title: 'Book an appointment',
    description: 'Pick an available date and time slot, add your address, and confirm with zero upfront payment.',
    icon: CalendarClock,
  },
  {
    step: '04',
    title: 'Get your service completed',
    description: 'Track your booking status live from Pending to Completed and leave a verified review.',
    icon: ShieldCheck,
  },
];

const LandingPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [professionals, setProfessionals] = useState([]);
  const [loadingPros, setLoadingPros] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const { data } = await api.get('/professionals?limit=4&sort=rating');
        setProfessionals(data.professionals || []);
      } catch {
        setProfessionals([]);
      } finally {
        setLoadingPros(false);
      }
    };
    fetchPopular();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (locationQuery.trim()) params.set('location', locationQuery.trim());
    navigate(`/services?${params.toString()}`);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section className="bg-white border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#2563EB] text-xs font-semibold mb-5">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Verified Home Service Specialists Across India
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight mb-5">
                Your Home Deserves the Best. Find Trusted Professionals with FixIt.
              </h1>
              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed mb-8">
                From plumbing and electrical repairs to cleaning and maintenance, find reliable professionals for every home service.
              </p>

              {/* Search Bar */}
              <search>
                <form
                  onSubmit={handleHeroSearch}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-2 shadow-sm flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto"
                >
                  <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-transparent focus-within:border-[#2563EB] focus-within:bg-white">
                    <Search className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    <label htmlFor="hero-service-search" className="visually-hidden">
                      Search service or professional
                    </label>
                    <input
                      id="hero-service-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="What service do you need? (e.g. Plumbing, AC)"
                      className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none min-h-[36px]"
                    />
                  </div>
                  <div className="sm:w-48 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-transparent focus-within:border-[#2563EB] focus-within:bg-white">
                    <MapPin className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    <label htmlFor="hero-location-search" className="visually-hidden">
                      Location or city
                    </label>
                    <input
                      id="hero-location-search"
                      type="text"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder="City (e.g. Bengaluru)"
                      className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none min-h-[36px]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors min-h-[44px] shrink-0"
                  >
                    Search
                  </button>
                </form>
              </search>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors min-h-[44px]"
                >
                  Explore Services
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/register/professional"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold transition-colors min-h-[44px]"
                >
                  Join as Professional
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Service Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">Service Categories</h2>
              <p className="text-sm sm:text-base text-[#64748B] mt-1">
                Pick a category to discover verified specialists near you.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1E40AF]"
            >
              View all services
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICE_CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4">
                    <CategoryIcon category={cat.name} className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A] mb-1.5">{cat.name}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">{cat.shortDesc}</p>
                </div>
                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">
                    From <strong className="text-[#0F172A]">{formatCurrency(cat.startingPrice)}</strong>
                  </span>
                  <Link
                    to={`/services?category=${encodeURIComponent(cat.name)}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:text-[#1E40AF]"
                  >
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Professionals */}
        <section className="bg-white border-y border-[#E2E8F0] py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">Popular Professionals</h2>
                <p className="text-sm sm:text-base text-[#64748B] mt-1">
                  Top-rated, verified specialists ready for your next home project.
                </p>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1E40AF]"
              >
                Browse all professionals
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {loadingPros ? (
              <LoadingSpinner label="Loading top professionals..." />
            ) : professionals.length === 0 ? (
              <p className="text-sm text-[#64748B] py-8 text-center">
                No approved professionals available yet. Check back soon!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {professionals.map((pro) => (
                  <ProfessionalCard key={pro._id} professional={pro} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">How It Works</h2>
            <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
              Book trusted household services in four simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold text-[#64748B] tracking-wider">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A]">{item.title}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Become a Professional CTA */}
        <section id="about-fixit" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="bg-[#1E40AF] rounded-2xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 text-blue-100 mb-4">
                For Skilled Tradespeople
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3">
                Grow Your Service Business with FixIt
              </h2>
              <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                Create your verified professional profile, list your services with your own pricing, manage incoming booking requests, and track completed jobs and estimated earnings from one clean dashboard.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/register/professional"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#1E40AF] hover:bg-blue-50 font-semibold text-sm transition-colors min-h-[48px]"
              >
                Join as Professional
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login/professional"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/30 text-white hover:bg-white/10 font-semibold text-sm transition-colors min-h-[48px]"
              >
                Professional Login
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
