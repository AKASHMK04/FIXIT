import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserCheck } from 'lucide-react';
import AuthShell from '../../components/common/AuthShell';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const CustomerLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await login({ email, password, loginAs: 'customer' });
      toast.success('Welcome back!');
      navigate('/customer/dashboard');
    } catch (err) {
      const msg = err.friendlyMessage || 'Login failed';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      badge="Customer Portal"
      title="Home services booked with clarity."
      subtitle="Browse admin-verified professionals, view transparent estimated prices, and track every visit."
      highlights={[
        'Verified plumbers, electricians, cleaners & AC pros',
        'Zero online payment required to book',
        '6-digit completion OTP for every service visit',
      ]}
    >
      <div className="max-w-md w-full mx-auto">
        <div className="flex items-center gap-2 text-[#4F46E5] mb-2">
          <UserCheck className="w-5 h-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider">Customer Sign In</span>
        </div>
        <h1 className="text-2xl font-semibold text-[#0F172A] mb-1">Welcome back</h1>
        <p className="text-sm text-[#475569] mb-6">
          Log in to manage your bookings and saved professionals.
        </p>

        {errorMsg && (
          <div role="alert" className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cust-login-email" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              Email Address
            </label>
            <input
              id="cust-login-email"
              type="email"
              autoComplete="email"
              autocorrect="off"
              autocapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="cust-login-password" className="block text-[13px] font-medium text-[#0F172A]">
                Password
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="cust-login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full min-h-[46px]">
            {submitting ? 'Signing in...' : 'Sign In as Customer'}
          </button>
        </form>

        <div className="mt-5 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
          <span className="text-[#475569]">
            Demo: <strong className="text-[#0F172A]">ananya@fixit.in</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setEmail('ananya@fixit.in');
              setPassword('Password123!');
            }}
            className="font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline shrink-0"
          >
            Use Demo Account
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] space-y-2 text-center text-sm text-[#475569]">
          <p>
            New to FixIt?{' '}
            <Link to="/register/customer" className="font-medium text-[#4F46E5] hover:underline">
              Create Customer Account
            </Link>
          </p>
          <p className="text-xs">
            Are you a service provider?{' '}
            <Link to="/login/professional" className="font-medium text-[#0F172A] hover:underline">
              Professional Login
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
};

export default CustomerLoginPage;
