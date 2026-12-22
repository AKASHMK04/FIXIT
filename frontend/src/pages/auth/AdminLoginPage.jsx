import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await login({ email, password, loginAs: 'admin' });
      toast.success('Admin session verified');
      navigate('/admin/verification');
    } catch (err) {
      const msg = err.friendlyMessage || 'Admin login failed';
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
          <div className="flex items-center gap-2.5 text-[#0F172A] mb-3">
            <ShieldCheck className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">Admin Console</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] mb-1">Admin Verification Login</h1>
          <p className="text-sm text-[#64748B] mb-6">
            Authorized FixIt administrators only. Review and approve professional onboarding requests.
          </p>

          {errorMsg && (
            <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@fixit.in"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition-colors min-h-[46px] disabled:opacity-60"
            >
              {submitting ? 'Verifying...' : 'Sign In to Admin Console'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center text-xs text-[#64748B]">
            <Link to="/" className="hover:underline">
              Return to FixIt Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLoginPage;
