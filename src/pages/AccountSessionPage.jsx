import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Clock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';

const ROLE_LABELS = {
  customer: 'Customer',
  provider: 'Service Provider',
  admin: 'Administrator',
};

function getInitials(name) {
  if (!name) return 'S';
  const parts = String(name).trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'S';
}

export default function AccountSessionPage() {
  const { user, logout, logoutAll } = useAuth();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [meData, setMeData] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [actionBusy, setActionBusy] = useState('');

  const fetchMe = useCallback(async () => {
    setLoadingProfile(true);
    setProfileError('');
    try {
      const response = await api.get('/auth/me');
      setMeData(response.data || null);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Could not load live profile from /api/auth/me.';
      setProfileError(msg);
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const activeUser = meData?.user || user;
  const providerProfile = meData?.providerProfile || null;
  const roleLabel = ROLE_LABELS[activeUser?.role] || activeUser?.role || 'Member';
  const verificationStatus = providerProfile?.verificationStatus || 'pending';

  const handleLogout = async () => {
    setActionBusy('logout');
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setActionBusy('');
    }
  };

  const handleLogoutAll = async () => {
    setActionBusy('logoutAll');
    try {
      await logoutAll();
      navigate('/login', { replace: true });
    } finally {
      setActionBusy('');
    }
  };

  const detailItems = [
    {
      icon: Mail,
      label: 'Email address',
      value: activeUser?.email || '—',
      valueClass: 'font-semibold text-slate-900 break-all',
    },
    {
      icon: UserCheck,
      label: 'Account role',
      value: roleLabel,
      valueClass: 'font-semibold text-slate-900',
    },
    {
      icon: MapPin,
      label: 'Registered city',
      value: activeUser?.city || '—',
      valueClass: 'font-semibold text-slate-900',
    },
    {
      icon: Phone,
      label: 'Phone number',
      value: activeUser?.phone ? activeUser.phone : 'Not provided',
      valueClass: 'font-semibold text-slate-900 font-mono tabular-nums break-all',
    },
  ];

  return (
    <AuthLayout>
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-4xl mx-auto space-y-6"
      >
        <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl shadow-slate-900/5">
          <div className="bg-slate-900 text-white px-5 py-6 sm:px-8 sm:py-8 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl"
            />
            <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-600 text-white font-bold text-lg sm:text-xl flex items-center justify-center shadow-md shadow-emerald-600/30 shrink-0">
                  {getInitials(activeUser?.fullName)}
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-xs font-semibold text-emerald-300">
                      <BadgeCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{roleLabel}</span>
                    </span>
                    <span className="text-xs text-slate-300">Active Session</span>
                  </div>
                  <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-white break-words">
                    {activeUser?.fullName || 'Sahulat Member'}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 break-all">{activeUser?.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={fetchMe}
                disabled={loadingProfile}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 active:scale-[0.98] text-sm font-medium text-white transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-4 h-4 ${
                    loadingProfile && !shouldReduceMotion ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>{loadingProfile ? 'Verifying...' : 'Verify /auth/me'}</span>
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-8 space-y-6">
            <AnimatePresence mode="wait">
              {profileError && (
                <motion.div
                  key="account-profile-error"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" aria-hidden="true" />
                  <span className="min-w-0 break-words">{profileError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {detailItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0.01 : 0.25,
                      delay: shouldReduceMotion ? 0 : idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-emerald-200 transition-colors min-w-0"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-600 shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
                      <dd className={item.valueClass}>{item.value}</dd>
                    </div>
                  </motion.div>
                );
              })}
            </dl>

            {activeUser?.role === 'provider' && (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.25,
                  delay: shouldReduceMotion ? 0 : 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="rounded-2xl border border-slate-200 bg-emerald-50/40 p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>Provider Verification Status</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold capitalize border ${
                      verificationStatus === 'verified'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : verificationStatus === 'rejected'
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{verificationStatus}</span>
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Submit CNIC front and back documents for private administrator review.
                </p>
                <Link
                  to="/provider/verification"
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white"
                >
                  Manage CNIC documents
                </Link>
              </motion.div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900">Session Security Controls</p>
                <p className="text-xs text-slate-600">
                  Access tokens stay in memory (15m) with rotating HttpOnly refresh cookies.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleLogoutAll}
                  disabled={Boolean(actionBusy)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-100 active:scale-[0.98] text-sm font-semibold text-slate-800 transition-all whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <ShieldAlert className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                  <span>
                    {actionBusy === 'logoutAll' ? 'Revoking...' : 'Log out all devices'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={Boolean(actionBusy)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{actionBusy === 'logout' ? 'Signing out...' : 'Log out'}</span>
                </button>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Sahulat home</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
