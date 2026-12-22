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
  Star,
  KeyRound,
  BadgeCheck,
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
    description: 'Select from 8 essential household service categories with transparent estimated rates.',
    icon: ClipboardCheck,
  },
  {
    step: '02',
    title: 'Find a trusted professional',
    description: 'Compare admin-verified specialists by experience, city, ratings, and reviews.',
    icon: UserCheck,
  },
  {
    step: '03',
    title: 'Book an appointment',
    description: 'Pick an available date and time slot, and receive your 6-digit completion OTP.',
    icon: CalendarClock,
  },
  {
    step: '04',
    title: 'Get your service completed',
    description: 'Verify completion with your OTP once the job finishes and share a rating.',
    icon: ShieldCheck,
  },
];

const TESTIMONIALS = [
  {
    name: 'Meera Krishnan',
    city: 'Bengaluru',
    service: 'Plumbing',
    quote:
      'Booked a plumber for a concealed kitchen leak in two minutes. Upfront estimate matched the work, and the completion OTP gave great peace of mind.',
  },
  {
    name: 'Siddharth Joshi',
    city: 'Mumbai',
    service: 'Appliance Repair',
    quote:
      'Transparent, uncluttered booking experience. Seeing verified experience and real reviews before confirming made choosing a technician effortless.',
  },
  {
    name: 'Kavita Rao',
    city: 'Pune',
    service: 'AC Repair',
    quote:
      'Our split AC servicing was completed right on schedule. Being able to track status updates from Accepted to Completed is super convenient.',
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 lg:py-22">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#EEF2FF] border border-[#E0E7FF] text-[#4F46E5] text-xs font-medium">
                  <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                  Verified Home Service Marketplace
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-semibold text-[#0F172A] tracking-tight leading-[1.12]">
                  Your Home Deserves the Best. Find Trusted Professionals with FixIt.
                </h1>

                <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl">
                  From plumbing and electrical repairs to cleaning and maintenance, find reliable professionals for every home service.
                </p>

                {/* Minimal Search Component */}
                <search>
                  <form
                    onSubmit={handleHeroSearch}
                    className="bg-white border border-[#E2E8F0] rounded-xl p-2 shadow-xs flex flex-col sm:flex-row gap-2"
                  >
                    <div className="flex-1 flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-transparent focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
                      <Search className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                      <label htmlFor="hero-service-search" className="visually-hidden">
                        Search service or professional
                      </label>
                      <input
                        id="hero-service-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="What service do you need?"
                        className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none min-h-[38px]"
                      />
                    </div>
                    <div className="sm:w-44 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-transparent focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
                      <MapPin className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                      <label htmlFor="hero-location-search" className="visually-hidden">
                        Location or city
                      </label>
                      <input
                        id="hero-location-search"
                        type="text"
                        value={locationQuery}
                        onChange={(e) => setLocationQuery(e.target.value)}
                        placeholder="City"
                        className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none min-h-[38px]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn-primary shrink-0 px-6"
                    >
                      Search
                    </button>
                  </form>
                </search>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to="/services" className="btn-secondary">
                    Explore Services
                    <ArrowRight className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                  </Link>
                  <Link to="/register/professional" className="btn-outline-indigo">
                    Become a Professional
                  </Link>
                </div>

                {/* Trust Indicators */}
                <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-[13px] text-[#475569]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                    <span>Admin-verified professionals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                    <span>Transparent estimated pricing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                    <span>6-digit OTP completion check</span>
                  </div>
                </div>
              </div>

              {/* Hero Photography */}
              <div className="lg:col-span-5">
                <div className="card-minimal overflow-hidden">
                  <img
                    src="/hero-service.jpg"
                    alt="Verified FixIt technician inspecting a modern kitchen sink fixture"
                    className="w-full aspect-[4/3] object-cover block"
                  />
                  <div className="p-4 bg-white border-t border-[#E2E8F0] flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">8 Core Home Categories</p>
                      <p className="text-xs text-[#64748B]">No online payment required to book</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-[#EEF2FF] text-[#4F46E5] text-xs font-medium shrink-0">
                      Est. from ₹300
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Service Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F172A]">
                Service Categories
              </h2>
              <p className="text-sm sm:text-base text-[#475569] mt-1">
                Browse essential home maintenance and repair services by specialty.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F46E5] hover:text-[#4338CA]"
            >
              View all services
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICE_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/services?category=${encodeURIComponent(cat.name)}`}
                className="group card-minimal card-minimal-hover p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-4">
                    <CategoryIcon category={cat.name} className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A] mb-1.5">{cat.name}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{cat.shortDesc}</p>
                </div>
                <div className="pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <span className="text-[#64748B] tabular-nums">
                    From <strong className="text-[#0F172A] font-semibold">{formatCurrency(cat.startingPrice)}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#4F46E5] group-hover:text-[#4338CA]">
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular Professionals */}
        <section className="bg-white border-y border-[#E2E8F0] py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F172A]">
                  Popular Professionals
                </h2>
                <p className="text-sm sm:text-base text-[#475569] mt-1">
                  Top-rated, verified specialists available for booking.
                </p>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                Browse all professionals
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {loadingPros ? (
              <LoadingSpinner label="Loading professionals..." />
            ) : professionals.length === 0 ? (
              <p className="text-sm text-[#64748B] py-8 text-center">
                No approved professionals available yet. Check back soon.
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
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F172A]">How It Works</h2>
            <p className="text-sm sm:text-base text-[#475569] mt-1.5">
              A structured four-step booking flow from discovery to verified completion.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="card-minimal p-6 flex flex-col gap-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-lg bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-[#64748B] px-2 py-0.5 rounded bg-[#F1F5F9]">
                      Step {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A]">{item.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-[#F1F5F9] border-y border-[#E2E8F0] py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F172A]">
                Trusted by Homeowners
              </h2>
              <p className="text-sm sm:text-base text-[#475569] mt-1">
                Consistent service standards, verified specialists, and clear communication.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {TESTIMONIALS.map((t) => (
                <blockquote key={t.name} className="card-minimal p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-amber-500" aria-label="5 out of 5 stars">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                      ))}
                    </div>
                    <p className="text-sm text-[#0F172A] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <footer className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{t.name}</span>
                    <span className="text-[#64748B]">
                      {t.service} &middot; {t.city}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* Become a Professional CTA */}
        <section id="about-fixit" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="bg-[#312E81] text-white rounded-xl p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-md bg-white/10 text-[#E0E7FF]">
                For Service Professionals
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold">
                Grow your service business with FixIt
              </h2>
              <p className="text-[#E0E7FF] text-sm sm:text-base leading-relaxed">
                Create a verified profile, list your services with transparent estimated pricing, manage booking requests, and track completed jobs and estimated earnings in one workspace.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/register/professional"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[10px] bg-[#4F46E5] hover:bg-[#4338CA] border border-[#E0E7FF]/30 text-white text-sm font-medium min-h-[44px] transition-colors"
              >
                Join as Professional
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login/professional"
                className="inline-flex items-center justify-center px-5 py-3 rounded-[10px] bg-white text-[#0F172A] hover:bg-[#F8FAFC] text-sm font-medium min-h-[44px] transition-colors"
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
