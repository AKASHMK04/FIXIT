import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import AuthShell from '../../components/common/AuthShell';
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
    <AuthShell
      badge="Customer Onboarding"
      title="Your home service workspace."
      subtitle="Create a free customer account to discover verified local professionals and book appointments effortlessly."
      highlights={[
        'Save favourite professionals for repeat visits',
        'Live booking status from Pending to Completed',
        'Submit verified reviews after completion',
      ]}
    >
      <div className="max-w-md w-full mx-auto">
        <div className="flex items-center gap-2 text-[#4F46E5] mb-2">
          <UserPlus className="w-5 h-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider">Customer Sign Up</span>
        </div>
        <h1 className="text-2xl font-semibold text-[#0F172A] mb-1">Create Customer Account</h1>
        <p className="text-sm text-[#475569] mb-6">
          Book verified home professionals in minutes.
        </p>

        {errorMsg && (
          <div role="alert" className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cust-reg-name" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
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
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="cust-reg-email" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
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
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="cust-reg-phone" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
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
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="cust-reg-password" className="block text-[13px] font-medium text-[#0F172A]">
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
                placeholder="Min 6 characters"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="cust-reg-confirm" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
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
                placeholder="Re-enter password"
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full min-h-[46px]">
            {submitting ? 'Creating Account...' : 'Create Customer Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] space-y-2 text-center text-sm text-[#475569]">
          <p>
            Already have an account?{' '}
            <Link to="/login/customer" className="font-medium text-[#4F46E5] hover:underline">
              Customer Login
            </Link>
          </p>
          <p className="text-xs">
            Want to offer your services?{' '}
            <Link to="/register/professional" className="font-medium text-[#0F172A] hover:underline">
              Register as a Professional
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
};

export default CustomerRegisterPage;
