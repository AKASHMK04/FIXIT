import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserCheck } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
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
    <div className="min-h-dvh flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main id="main-content" className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 text-[#2563EB] mb-3">
            <UserCheck className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">Customer Portal</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] mb-1">Customer Login</h1>
          <p className="text-sm text-[#64748B] mb-6">
            Sign in to book trusted home services and manage your appointments.
          </p>

          {errorMsg && (
            <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cust-login-email" className="block text-sm font-medium text-[#0F172A] mb-1.5">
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
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="cust-login-password" className="block text-sm font-medium text-[#0F172A]">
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
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors min-h-[46px] disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In as Customer'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] space-y-2 text-center text-sm text-[#64748B]">
            <p>
              New to FixIt?{' '}
              <Link to="/register/customer" className="font-semibold text-[#2563EB] hover:underline">
                Create Customer Account
              </Link>
            </p>
            <p className="text-xs">
              Are you a service provider?{' '}
              <Link to="/login/professional" className="font-semibold text-[#0F172A] hover:underline">
                Professional Login
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CustomerLoginPage;
