import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Wrench, ChevronDown, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'professional'
      ? '/professional/dashboard'
      : user?.role === 'admin'
      ? '/admin/verification'
      : '/customer/dashboard';

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
      <a href="#main-content" className="skip-link visually-hidden bg-[#2563EB] text-white px-4 py-2 rounded-md top-2 left-2 z-50">
        Skip to main content
      </a>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 text-[#0F172A] font-bold text-xl tracking-tight">
          <span className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
            <Wrench className="w-5 h-5" aria-hidden="true" />
          </span>
          <span>FixIt</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#64748B]">
          <Link to="/" className="hover:text-[#0F172A] transition-colors">
            Home
          </Link>
          <Link to="/services" className="hover:text-[#0F172A] transition-colors">
            Services
          </Link>
          <a href="/#how-it-works" className="hover:text-[#0F172A] transition-colors">
            How It Works
          </a>
          <Link to="/register/professional" className="hover:text-[#0F172A] transition-colors">
            Become a Professional
          </Link>
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-medium transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A] hover:bg-slate-50"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <div className="relative group">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A] hover:bg-slate-50"
                >
                  Login
                  <ChevronDown className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                </button>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all absolute right-0 mt-1.5 w-52 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-1.5 z-50">
                  <Link
                    to="/login/customer"
                    className="block px-3 py-2 rounded-lg text-sm text-[#0F172A] hover:bg-slate-50 font-medium"
                  >
                    Customer Login
                  </Link>
                  <Link
                    to="/login/professional"
                    className="block px-3 py-2 rounded-lg text-sm text-[#0F172A] hover:bg-slate-50 font-medium"
                  >
                    Professional Login
                  </Link>
                  <Link
                    to="/login/admin"
                    className="block px-3 py-2 rounded-lg text-xs text-[#64748B] hover:bg-slate-50 border-t border-[#E2E8F0] mt-1 pt-2"
                  >
                    Admin Portal Login
                  </Link>
                </div>
              </div>

              <div className="relative group">
                <Link
                  to="/register/customer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-medium transition-colors"
                >
                  Sign Up
                  <ChevronDown className="w-4 h-4 opacity-80" aria-hidden="true" />
                </Link>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all absolute right-0 mt-1.5 w-56 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-1.5 z-50">
                  <Link
                    to="/register/customer"
                    className="block px-3 py-2 rounded-lg text-sm text-[#0F172A] hover:bg-slate-50 font-medium"
                  >
                    Sign Up as Customer
                  </Link>
                  <Link
                    to="/register/professional"
                    className="block px-3 py-2 rounded-lg text-sm text-[#2563EB] hover:bg-blue-50 font-medium"
                  >
                    Join as Professional
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50 min-w-[44px] min-h-[44px] flex items-center justify-center"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-2 shadow-md"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50"
            >
              Home
            </Link>
            <Link
              to="/services"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50"
            >
              Services
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50"
            >
              How It Works
            </a>
            <Link
              to="/register/professional"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50"
            >
              Become a Professional
            </Link>
          </nav>

          <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium"
                >
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-4 py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A]"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login/customer"
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A]"
                  >
                    Customer Login
                  </Link>
                  <Link
                    to="/login/professional"
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A]"
                  >
                    Pro Login
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/register/customer"
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-3 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium"
                  >
                    Customer Sign Up
                  </Link>
                  <Link
                    to="/register/professional"
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-3 py-2.5 rounded-lg bg-[#1E40AF] text-white text-sm font-medium"
                  >
                    Join as Pro
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
