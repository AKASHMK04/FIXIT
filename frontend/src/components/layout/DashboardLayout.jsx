import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Wrench,
  LayoutDashboard,
  Search,
  CalendarCheck,
  Heart,
  Star,
  User,
  LogOut,
  Briefcase,
  ClipboardList,
  PlayCircle,
  CheckCircle2,
  Clock,
  IndianRupee,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';
import { getMediaUrl } from '../../services/api';
import toast from 'react-hot-toast';

const CUSTOMER_NAV = [
  { to: '/customer/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/customer/services', label: 'Find Services', icon: Search },
  { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck },
  { to: '/customer/saved', label: 'Saved Professionals', icon: Heart },
  { to: '/customer/reviews', label: 'My Reviews', icon: Star },
  { to: '/customer/profile', label: 'My Profile', icon: User },
];

const PROFESSIONAL_NAV = [
  { to: '/professional/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/professional/services', label: 'My Services', icon: Briefcase },
  { to: '/professional/requests', label: 'Booking Requests', icon: ClipboardList },
  { to: '/professional/active-jobs', label: 'Active Jobs', icon: PlayCircle },
  { to: '/professional/completed-jobs', label: 'Completed Jobs', icon: CheckCircle2 },
  { to: '/professional/availability', label: 'Availability', icon: Clock },
  { to: '/professional/earnings', label: 'Earnings', icon: IndianRupee },
  { to: '/professional/reviews', label: 'Customer Reviews', icon: Star },
  { to: '/professional/profile', label: 'My Profile', icon: User },
];

const ADMIN_NAV = [
  { to: '/admin/verification', label: 'Pro Verification', icon: ShieldCheck },
];

const DashboardLayout = ({ title, subtitle, children }) => {
  const { user, professionalProfile, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const navItems =
    user?.role === 'professional'
      ? PROFESSIONAL_NAV
      : user?.role === 'admin'
      ? ADMIN_NAV
      : CUSTOMER_NAV;

  const portalLabel =
    user?.role === 'professional'
      ? 'Professional Portal'
      : user?.role === 'admin'
      ? 'Admin Console'
      : 'Customer Portal';

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const avatarUrl = getMediaUrl(user?.profileImage);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2E8F0]">
        <Link to="/" className="flex items-center gap-2.5 text-[#0F172A] font-bold text-lg">
          <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
            <Wrench className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>FixIt</span>
        </Link>
        <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-[#2563EB]">
          {user?.role}
        </span>
      </div>

      {/* User Info Summary */}
      <div className="p-4 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-3">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user?.name}
              className="w-10 h-10 rounded-full object-cover border border-[#E2E8F0] shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-50 text-[#2563EB] font-bold text-sm flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#0F172A] truncate">{user?.name}</p>
            <p className="text-xs text-[#64748B] truncate">{portalLabel}</p>
          </div>
        </div>
        {user?.role === 'professional' && professionalProfile && (
          <div className="mt-3 flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[#64748B]">Verification</span>
            <span
              className={`font-semibold ${
                professionalProfile.verificationStatus === 'Approved'
                  ? 'text-[#16A34A]'
                  : professionalProfile.verificationStatus === 'Rejected'
                  ? 'text-[#DC2626]'
                  : 'text-[#F59E0B]'
              }`}
            >
              {professionalProfile.verificationStatus}
            </span>
          </div>
        )}
      </div>

      <nav aria-label={`${portalLabel} navigation`} className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E2E8F0]">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#DC2626] hover:bg-red-50 transition-colors min-h-[44px]"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-dvh">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3.5 right-3.5 p-2 rounded-lg text-[#64748B] hover:bg-slate-100 z-20"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50 min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-[#0F172A] truncate">{title}</h1>
              {subtitle && <p className="text-xs text-[#64748B] truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              className="text-xs sm:text-sm font-medium text-[#64748B] hover:text-[#2563EB] px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white"
            >
              Public Site
            </Link>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
