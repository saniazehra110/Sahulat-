import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Lock, LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const DEFAULT_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'CNIC-verified specialists',
    description: 'Every service provider undergoes administrator identity verification.',
  },
  {
    icon: Lock,
    title: 'Rotating HttpOnly sessions',
    description: 'Short-lived in-memory access tokens paired with CSRF-guarded refresh cookies.',
  },
  {
    icon: CheckCircle2,
    title: 'Dedicated role onboarding',
    description: 'Separate customer and service provider flows tailored to Pakistani cities.',
  },
];

function SahulatLogoMark() {
  return (
    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 shrink-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        className="w-5 h-5"
        aria-hidden="true"
      >
        <path
          d="M4.5 10.5L12 4.5L19.5 10.5V18.5C19.5 19.3284 18.8284 20 18 20H6C5.17157 20 4.5 19.3284 4.5 18.5V10.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M9 13.2L11.2 15.4L15.5 11"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function AuthLayout({
  children,
  splitLayout = false,
  heroImage = '/images/hero-home-technician.jpg',
  heroImageAlt = 'Verified Sahulat home services technician in Pakistan',
  sideEyebrow = 'Sahulat Marketplace · Pakistan',
  sideTitle = 'Trusted home services across Pakistan',
  sideDescription = 'Sign in or create your Sahulat account to connect with verified electricians, plumbers, AC technicians, and home specialists.',
  sideHighlights = DEFAULT_HIGHLIGHTS,
}) {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isHomePage = location.pathname === '/';
  const isLoginPage = location.pathname === '/login';
  const isSignupPage = location.pathname === '/signup';
  const isAccountPage = location.pathname === '/account';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      setMobileMenuOpen(false);
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg"
          >
            <SahulatLogoMark />
            <span>Sahulat</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <Link
              to="/"
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                isHomePage ? 'text-emerald-700 font-semibold' : ''
              }`}
            >
              Home
            </Link>
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                    isLoginPage ? 'text-emerald-700 font-semibold' : ''
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                    isSignupPage ? 'text-emerald-700 font-semibold' : ''
                  }`}
                >
                  Create account
                </Link>
              </>
            ) : (
              <Link
                to="/account"
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                  isAccountPage ? 'text-emerald-700 font-semibold' : ''
                }`}
              >
                Account
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 active:scale-[0.98] border border-slate-200 rounded-xl transition-all whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <LogOut className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>{loggingOut ? 'Signing out...' : 'Log out'}</span>
              </button>
            ) : isSignupPage ? (
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] rounded-xl shadow-sm shadow-emerald-600/20 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                Sign in
              </Link>
            ) : (
              <Link
                to="/signup"
                className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] rounded-xl shadow-sm shadow-emerald-600/20 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                Create account
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg"
            >
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`block min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isHomePage
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                Home
              </Link>
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isLoginPage
                        ? 'bg-emerald-50 text-emerald-800 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 text-center transition-colors"
                  >
                    Create account
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isAccountPage
                        ? 'bg-emerald-50 text-emerald-800 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <User className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span className="truncate">Account ({user?.fullName})</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{loggingOut ? 'Signing out...' : 'Log out'}</span>
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 bg-[radial-gradient(ellipse_at_top_right,rgba(5,150,105,0.07),transparent_55%)]">
        {splitLayout ? (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-stretch">
              <motion.aside
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 hidden lg:flex flex-col justify-between bg-slate-900 text-white rounded-3xl p-8 relative overflow-hidden shadow-xl shadow-slate-900/15"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl"
                />

                <div className="relative space-y-6">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold tracking-wide text-emerald-300">
                      {sideEyebrow}
                    </p>
                    <h1 className="text-3xl font-bold tracking-tight text-white leading-tight text-balance">
                      {sideTitle}
                    </h1>
                    <p className="text-sm text-slate-300 leading-relaxed">{sideDescription}</p>
                  </div>

                  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-800 aspect-[16/10] group">
                    <motion.img
                      initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: shouldReduceMotion ? 0.01 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                      src={heroImage}
                      alt={heroImageAlt}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="font-medium">Verified Specialists</span>
                      <span className="font-mono text-emerald-300">PKR Transparent</span>
                    </div>
                  </div>
                </div>

                <div className="relative space-y-4 pt-6 mt-6 border-t border-white/10">
                  {sideHighlights.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.title}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: shouldReduceMotion ? 0.01 : 0.28,
                          delay: shouldReduceMotion ? 0 : 0.08 + idx * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="flex items-start gap-3.5"
                      >
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/25 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-sm font-semibold text-white">{item.title}</p>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}

                  <p className="pt-2 text-xs text-slate-400">
                    Serving Karachi · Lahore · Islamabad · Rawalpindi · Faisalabad
                  </p>
                </div>
              </motion.aside>

              <section className="lg:col-span-7 flex items-center justify-center min-w-0">
                <div className="w-full max-w-xl bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 shadow-xl shadow-slate-900/5 min-w-0">
                  {children}
                </div>
              </section>
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
            {children}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-800">Sahulat</span>
            <span aria-hidden="true">·</span>
            <span>Trusted Home &amp; Local Services Marketplace across Pakistan</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 font-medium">
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Home
            </Link>
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="hover:text-slate-900 transition-colors">
                  Sign in
                </Link>
                <Link to="/signup" className="hover:text-slate-900 transition-colors">
                  Create account
                </Link>
              </>
            ) : (
              <Link to="/account" className="hover:text-slate-900 transition-colors">
                Account
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
