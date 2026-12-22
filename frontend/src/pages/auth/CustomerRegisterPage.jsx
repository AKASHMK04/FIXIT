import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const CustomerRegisterPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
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
        role: 'customer',
      });
      toast.success('Account created! Welcome to FixIt.');
      navigate('/customer/dashboard');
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
      <main id="main-content" className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 text-[#2563EB] mb-3">
            <UserPlus className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">Customer Registration</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] mb-1">Create Customer Account</h1>
          <p className="text-sm text-[#64748B] mb-6">
            Book verified home professionals in minutes.
          </p>

          {errorMsg && (
            <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cust-reg-name" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="cust-reg-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Ananya Sharma"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="cust-reg-email" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Email Address <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="cust-reg-email"
                name="email"
                type="email"
                autoComplete="email"
                autocorrect="off"
                autocapitalize="none"
                spellCheck={false}
                required
                value={form.email}
                onChange={handleChange}
                placeholder="ananya@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="cust-reg-phone" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Phone Number <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="cust-reg-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 98450 12345"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="cust-reg-password" className="block text-sm font-medium text-[#0F172A]">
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
                id="cust-reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={6}
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="cust-reg-confirm" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Confirm Password <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="cust-reg-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={6}
                required
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors min-h-[46px] disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Create Customer Account'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] space-y-2 text-center text-sm text-[#64748B]">
            <p>
              Already have an account?{' '}
              <Link to="/login/customer" className="font-semibold text-[#2563EB] hover:underline">
                Customer Login
              </Link>
            </p>
            <p className="text-xs">
              Want to offer your services?{' '}
              <Link to="/register/professional" className="font-semibold text-[#0F172A] hover:underline">
                Register as a Professional
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CustomerRegisterPage;
