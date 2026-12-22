import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Wrench, ChevronDown, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const navRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'professional'
      ? '/professional/dashboard'
      : user?.role === 'admin'
      ? '/admin/verification'
      : '/customer/dashboard';

  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    setMobileOpen(false);
    setOpenMenu(null);
    navigate('/');
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0]"
    >
      <a
        href="#main-content"
        className="skip-link visually-hidden bg-[#4F46E5] text-white px-4 py-2 rounded-md top-2 left-2 z-50"
      >
        Skip to main content
      </a>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#0F172A] font-semibold text-lg tracking-tight"
        >
          <span className="w-8 h-8 rounded-lg bg-[#4F46E5] text-white flex items-center justify-center">
            <Wrench className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>FixIt</span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-1 text-sm font-medium text-[#475569]"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'text-[#4F46E5] bg-[#EEF2FF]'
                  : 'hover:text-[#0F172A] hover:bg-[#F1F5F9]'
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/services"
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'text-[#4F46E5] bg-[#EEF2FF]'
                  : 'hover:text-[#0F172A] hover:bg-[#F1F5F9]'
              }`
            }
          >
            Services
          </NavLink>
          <a
            href="/#how-it-works"
            className="px-3.5 py-2 rounded-lg hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
          >
            How It Works
          </a>
          <NavLink
            to="/register/professional"
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'text-[#4F46E5] bg-[#EEF2FF]'
                  : 'hover:text-[#0F172A] hover:bg-[#F1F5F9]'
              }`
            }
          >
            Become a Professional
          </NavLink>
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="btn-primary"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'login'}
                  onClick={() => setOpenMenu(openMenu === 'login' ? null : 'login')}
                  className="btn-secondary"
                >
                  Login
                  <ChevronDown
                    className={`w-4 h-4 text-[#64748B] transition-transform ${
                      openMenu === 'login' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {openMenu === 'login' && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E2E8F0] rounded-xl shadow-md p-1.5 z-50">
                    <Link
                      to="/login/customer"
                      onClick={() => setOpenMenu(null)}
                      className="block px-3 py-2.5 rounded-lg text-sm text-[#0F172A] hover:bg-[#EEF2FF] hover:text-[#4F46E5] font-medium"
                    >
                      Customer Login
                      <span className="block text-xs font-normal text-[#64748B]">Book &amp; track services</span>
                    </Link>
                    <Link
                      to="/login/professional"
                      onClick={() => setOpenMenu(null)}
                      className="block px-3 py-2.5 rounded-lg text-sm text-[#0F172A] hover:bg-[#EEF2FF] hover:text-[#4F46E5] font-medium"
                    >
                      Professional Login
                      <span className="block text-xs font-normal text-[#64748B]">Manage jobs &amp; schedule</span>
                    </Link>
                    <Link
                      to="/login/admin"
                      onClick={() => setOpenMenu(null)}
                      className="block px-3 py-2 rounded-lg text-xs text-[#64748B] hover:bg-[#F1F5F9] border-t border-[#E2E8F0] mt-1 pt-2.5"
                    >
                      Admin Portal Login
                    </Link>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'signup'}
                  onClick={() => setOpenMenu(openMenu === 'signup' ? null : 'signup')}
                  className="btn-primary"
                >
                  Sign Up
                  <ChevronDown
                    className={`w-4 h-4 opacity-90 transition-transform ${
                      openMenu === 'signup' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {openMenu === 'signup' && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E2E8F0] rounded-xl shadow-md p-1.5 z-50">
                    <Link
                      to="/register/customer"
                      onClick={() => setOpenMenu(null)}
                      className="block px-3 py-2.5 rounded-lg text-sm text-[#0F172A] hover:bg-[#EEF2FF] font-medium"
                    >
                      Sign Up as Customer
                      <span className="block text-xs font-normal text-[#64748B]">Find trusted pros fast</span>
                    </Link>
                    <Link
                      to="/register/professional"
                      onClick={() => setOpenMenu(null)}
                      className="block px-3 py-2.5 rounded-lg text-sm text-[#4F46E5] hover:bg-[#EEF2FF] font-medium"
                    >
                      Join as Professional
                      <span className="block text-xs font-normal text-[#64748B]">List your services &amp; earn</span>
                    </Link>
                  </div>
                )}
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
          className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] min-w-[44px] min-h-[44px] flex items-center justify-center"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-2 shadow-sm"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9]"
            >
              Home
            </Link>
            <Link
              to="/services"
              onClick={() => setMobileOpen(false)}
              className="px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9]"
            >
              Services
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9]"
            >
              How It Works
            </a>
            <Link
              to="/register/professional"
              onClick={() => setMobileOpen(false)}
              className="px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#4F46E5] hover:bg-[#EEF2FF]"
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
                  className="btn-primary w-full"
                >
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary w-full"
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
                    className="btn-secondary"
                  >
                    Customer Login
                  </Link>
                  <Link
                    to="/login/professional"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary"
                  >
                    Pro Login
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/register/customer"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary"
                  >
                    Customer Sign Up
                  </Link>
                  <Link
                    to="/register/professional"
                    onClick={() => setMobileOpen(false)}
                    className="btn-outline-indigo"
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
