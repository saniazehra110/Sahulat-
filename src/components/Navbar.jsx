import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import BrandMark from './BrandMark.jsx';

const SECTION_LINKS = [
  { label: 'How it works', sectionId: 'how-it-works' },
  { label: 'About', sectionId: 'why-sahulat' },
  { label: 'Contact', sectionId: 'footer-contact' },
];

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const navRef = useRef(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    setMobileMenuOpen(false);
    setServicesOpen(false);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setServicesOpen(false);
      }
    };
    const handlePointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setServicesOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setServicesOpen(false);
  };

  const handleSectionNav = (sectionId) => {
    closeMenus();
    if (isHomePage) {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      return;
    }
    navigate(`/#${sectionId}`);
  };

  const handleHomeClick = () => {
    closeMenus();
    if (isHomePage) {
      window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  };

  const handleBrowseServices = () => {
    closeMenus();
    navigate('/services');
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      closeMenus();
      navigate('/', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const navLinkClass =
    'whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400';

  const servicesMenu = (compact = false, menuId) => (
    <div
      id={menuId}
      className={`grid gap-1 ${compact ? 'mt-2 grid-cols-2' : 'absolute left-1/2 top-full z-50 mt-4 w-[23rem] -translate-x-1/2 rounded-3xl border border-white/10 bg-[#0B120F]/95 p-3 shadow-2xl shadow-black/50 backdrop-blur-2xl'}`}
    >
      {!compact && (
        <button
          type="button"
          onClick={handleBrowseServices}
          className="col-span-2 flex items-center justify-between rounded-2xl bg-emerald-400/[0.08] px-4 py-3 text-left text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/[0.14]"
        >
          Browse available services <span aria-hidden="true">→</span>
        </button>
      )}
      {compact && (
        <Link
          to="/services"
          onClick={closeMenus}
          className="col-span-2 rounded-2xl border border-white/[0.08] px-3 py-3 text-sm font-medium text-slate-300"
        >
          Browse available services
        </Link>
      )}
    </div>
  );

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4">
      <div ref={navRef} className="mx-auto max-w-6xl">
        <div className="pointer-events-auto flex min-h-[62px] items-center justify-between gap-3 rounded-full border border-white/[0.11] bg-[#0B120F]/85 px-3 shadow-[0_12px_50px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:px-5">
          <Link
            to="/"
            onClick={handleHomeClick}
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <BrandMark size="sm" />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 xl:flex">
            <Link to="/" onClick={handleHomeClick} className={`${navLinkClass} ${isHomePage ? 'bg-white/[0.06] text-white' : ''}`}>
              Home
            </Link>
            <div className="relative">
              <button
                type="button"
                aria-expanded={servicesOpen}
                aria-controls="desktop-services-menu"
                onClick={() => setServicesOpen((open) => !open)}
                className={`${navLinkClass} inline-flex items-center gap-1`}
              >
                Services
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              <AnimatePresence>
                {servicesOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 7 }}
                    transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
                  >
                    {servicesMenu(false, 'desktop-services-menu')}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {SECTION_LINKS.map((item) => (
              <button key={item.sectionId} type="button" onClick={() => handleSectionNav(item.sectionId)} className={navLinkClass}>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            {isAuthenticated ? (
              <>
                <Link to="/account" className="inline-flex max-w-40 items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.06]">
                  <User className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  <span className="truncate">{user?.fullName || 'Account'}</span>
                </Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className={navLinkClass}>
                    Admin dashboard
                  </Link>
                )}
                {user?.role === 'admin' && (
                  <Link to="/admin/categories" className={navLinkClass}>
                    Service categories
                  </Link>
                )}
                {user?.role === 'provider' && (
                  <Link to="/provider/verification" className={navLinkClass}>
                    CNIC verification
                  </Link>
                )}
                {user?.role === 'provider' && (
                  <Link to="/provider/services" className={navLinkClass}>
                    Your services
                  </Link>
                )}
                {['customer', 'provider'].includes(user?.role) && (
                  <Link to="/bookings" className={navLinkClass}>
                    {user.role === 'provider' ? 'Booking requests' : 'My bookings'}
                  </Link>
                )}
                {user?.role === 'provider' && (
                  <Link to="/provider/availability" className={navLinkClass}>
                    Availability (PKT)
                  </Link>
                )}
                <button type="button" onClick={handleLogout} disabled={loggingOut} className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-300/30 hover:text-white disabled:opacity-60">
                  {loggingOut ? 'Signing out…' : 'Log out'}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-full px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:text-white">
                  Login
                </Link>
                <Link to="/signup" className="rounded-full bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#04120B] shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400">
                  Get started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="sahulat-mobile-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-200 transition hover:bg-white/[0.07] xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              id="sahulat-mobile-drawer"
              initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.18 }}
              className="pointer-events-auto mt-3 rounded-3xl border border-white/10 bg-[#0B120F]/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-2xl xl:hidden"
            >
              <nav aria-label="Mobile navigation" className="space-y-1">
                <Link to="/" onClick={handleHomeClick} className="block rounded-2xl px-3 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/[0.06]">
                  Home
                </Link>
                <button
                  type="button"
                  aria-expanded={servicesOpen}
                  onClick={() => setServicesOpen((open) => !open)}
                  className="flex w-full items-center justify-between rounded-2xl px-3 py-3 text-left text-sm font-medium text-slate-200 transition hover:bg-white/[0.06]"
                >
                  Services <ChevronDown className={`h-4 w-4 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <AnimatePresence initial={false}>
                  {servicesOpen && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      {servicesMenu(true)}
                    </motion.div>
                  )}
                </AnimatePresence>
                {SECTION_LINKS.map((item) => (
                  <button key={item.sectionId} type="button" onClick={() => handleSectionNav(item.sectionId)} className="block w-full rounded-2xl px-3 py-3 text-left text-sm font-medium text-slate-200 transition hover:bg-white/[0.06]">
                    {item.label}
                  </button>
                ))}
              </nav>
              <div className="mt-3 border-t border-white/10 pt-3">
                {isAuthenticated ? (
                  <div className="grid gap-2">
                    <Link to="/account" onClick={closeMenus} className="flex min-h-11 items-center gap-2 rounded-2xl bg-white/[0.05] px-3 text-sm font-medium text-slate-100">
                      <User className="h-4 w-4 text-emerald-300" aria-hidden="true" /> {user?.fullName || 'Account'}
                    </Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin" onClick={closeMenus} className="flex min-h-11 items-center rounded-2xl px-3 text-sm font-semibold text-emerald-200 transition hover:bg-white/[0.06]">
                        Admin dashboard
                      </Link>
                    )}
                    {user?.role === 'admin' && (
                      <Link to="/admin/categories" onClick={closeMenus} className="flex min-h-11 items-center rounded-2xl px-3 text-sm font-semibold text-emerald-200 transition hover:bg-white/[0.06]">
                        Service categories
                      </Link>
                    )}
                    {user?.role === 'provider' && (
                      <Link to="/provider/verification" onClick={closeMenus} className="flex min-h-11 items-center rounded-2xl px-3 text-sm font-semibold text-emerald-200 transition hover:bg-white/[0.06]">
                        CNIC verification
                      </Link>
                    )}
                    {user?.role === 'provider' && (
                      <Link to="/provider/services" onClick={closeMenus} className="flex min-h-11 items-center rounded-2xl px-3 text-sm font-semibold text-emerald-200 transition hover:bg-white/[0.06]">
                        Your services
                      </Link>
                    )}
                    {['customer', 'provider'].includes(user?.role) && (
                      <Link to="/bookings" onClick={closeMenus} className="flex min-h-11 items-center rounded-2xl px-3 text-sm font-semibold text-emerald-200 transition hover:bg-white/[0.06]">
                        {user.role === 'provider' ? 'Booking requests' : 'My bookings'}
                      </Link>
                    )}
                    {user?.role === 'provider' && (
                      <Link to="/provider/availability" onClick={closeMenus} className="flex min-h-11 items-center rounded-2xl px-3 text-sm font-semibold text-emerald-200 transition hover:bg-white/[0.06]">
                        Availability (PKT)
                      </Link>
                    )}
                    <button type="button" onClick={handleLogout} disabled={loggingOut} className="flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 text-sm font-semibold text-slate-200 disabled:opacity-60">
                      <LogOut className="h-4 w-4" aria-hidden="true" /> {loggingOut ? 'Signing out…' : 'Log out'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/login" onClick={closeMenus} className="flex min-h-11 items-center justify-center rounded-2xl border border-white/10 text-sm font-semibold text-slate-200">
                      Login
                    </Link>
                    <Link to="/signup" onClick={closeMenus} className="flex min-h-11 items-center justify-center rounded-2xl bg-emerald-500 text-sm font-bold text-[#04120B]">
                      Signup
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
