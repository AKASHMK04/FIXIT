import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Wrench } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import { CATEGORY_NAMES } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProfessionalRegisterPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    category: CATEGORY_NAMES[0],
    city: '',
    experience: '2',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.password !== form.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        ...form,
        experience: Number(form.experience),
        role: 'professional',
      });
      toast.success('Registered! Complete your profile from your dashboard.');
      navigate('/professional/dashboard');
    } catch (err) {
      const msg = err.friendlyMessage || 'Registration failed';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main id="main-content" className="flex-1 flex items-center justify-center p-4 sm:p-6 py-10">
        <div className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 text-[#1E40AF] mb-3">
            <Wrench className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">Partner Onboarding</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] mb-1">Join FixIt as a Professional</h1>
          <p className="text-sm text-[#64748B] mb-6">
            Register your trade details, then complete your full profile and services from your dashboard.
          </p>

          {errorMsg && (
            <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="pro-reg-name" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="pro-reg-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Rajesh Kumar"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pro-reg-email" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  Email Address <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pro-reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autocorrect="off"
                  autocapitalize="none"
                  spellCheck={false}
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="rajesh@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
                />
              </div>

              <div>
                <label htmlFor="pro-reg-phone" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  Phone Number <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pro-reg-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98451 11222"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label htmlFor="pro-reg-cat" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  Primary Category <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="pro-reg-cat"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] min-h-[44px]"
                >
                  {CATEGORY_NAMES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-1">
                <label htmlFor="pro-reg-city" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  City / Location <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pro-reg-city"
                  name="city"
                  type="text"
                  required
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Bengaluru"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
                />
              </div>

              <div className="sm:col-span-1">
                <label htmlFor="pro-reg-exp" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  Experience (Yrs) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pro-reg-exp"
                  name="experience"
                  type="number"
                  min={0}
                  max={60}
                  required
                  value={form.experience}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="pro-reg-password" className="block text-sm font-medium text-[#0F172A]">
                    Password <span className="text-[#DC2626]">*</span>
                  </label>
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword(!showPassword)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="pro-reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={6}
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
                />
              </div>

              <div>
                <label htmlFor="pro-reg-confirm" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  Confirm Password <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pro-reg-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={6}
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#1E40AF] hover:bg-blue-900 text-white text-sm font-semibold transition-colors min-h-[46px] disabled:opacity-60"
            >
              {submitting ? 'Creating Professional Account...' : 'Create Professional Account'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] space-y-2 text-center text-sm text-[#64748B]">
            <p>
              Already registered as a professional?{' '}
              <Link to="/login/professional" className="font-semibold text-[#2563EB] hover:underline">
                Professional Login
              </Link>
            </p>
            <p className="text-xs">
              Want to book a service instead?{' '}
              <Link to="/register/customer" className="font-semibold text-[#0F172A] hover:underline">
                Customer Sign Up
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfessionalRegisterPage;
