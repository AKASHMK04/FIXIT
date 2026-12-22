import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import AuthShell from '../../components/common/AuthShell';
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
    <AuthShell
      badge="Admin Console"
      title="Marketplace trust & verification."
      subtitle="Review newly registered professionals and manage who appears in public search results."
      highlights={[
        'Protected admin-only verification queue',
        'Approve or reject pending partner profiles',
      ]}
    >
      <div className="max-w-md w-full mx-auto">
        <div className="flex items-center gap-2 text-[#4F46E5] mb-2">
          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider">Admin Verification</span>
        </div>
        <h1 className="text-2xl font-semibold text-[#0F172A] mb-1">Admin Sign In</h1>
        <p className="text-sm text-[#475569] mb-6">
          Authorized FixIt administrators only.
        </p>

        {errorMsg && (
          <div role="alert" className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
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
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full min-h-[46px]">
            {submitting ? 'Verifying...' : 'Sign In to Admin Console'}
          </button>
        </form>

        <div className="mt-5 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
          <span className="text-[#475569]">
            Demo: <strong className="text-[#0F172A]">admin@fixit.in</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@fixit.in');
              setPassword('Password123!');
            }}
            className="font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline shrink-0"
          >
            Use Demo Admin
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center text-xs text-[#64748B]">
          <Link to="/" className="hover:underline font-medium">
            Return to FixIt Home
          </Link>
        </div>
      </div>
    </AuthShell>
  );
};

export default AdminLoginPage;
