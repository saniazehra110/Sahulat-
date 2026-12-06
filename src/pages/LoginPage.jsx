import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const LOGIN_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Identity-verified professionals',
    description: 'Every technician on Sahulat completes administrator CNIC review.',
  },
  {
    icon: Lock,
    title: 'In-memory token security',
    description: '15-minute access tokens stored in React memory with HttpOnly cookie rotation.',
  },
  {
    icon: CheckCircle2,
    title: 'Seamless multi-city access',
    description: 'Manage your customer or service provider profile across Pakistan.',
  },
];

export default function LoginPage() {
  const { isAuthenticated, isInitializing, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const redirectTo = location.state?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isInitializing && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const apiMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Unable to sign in. Please verify your email and password.';
      setFormError(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      splitLayout
      heroImage="/images/hero-home-technician.jpg"
      heroImageAlt="Sahulat verified home technician arriving for service"
      sideEyebrow="Sahulat Member Sign In"
      sideTitle="Welcome back to trusted home care"
      sideDescription="Sign in to access your Sahulat customer or service provider account with protected session security."
      sideHighlights={LOGIN_HIGHLIGHTS}
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-6"
      >
        <div className="lg:hidden overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 relative h-36 sm:h-44">
          <img
            src="/images/hero-home-technician.jpg"
            alt="Sahulat verified technician"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
            <div>
              <p className="text-xs font-medium text-emerald-300">Sahulat · Pakistan</p>
              <p className="text-sm font-semibold text-white">Verified home &amp; local services</p>
            </div>
            <span className="hidden sm:inline text-xs font-mono text-slate-300">
              CNIC-Verified Pros
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">Account Sign In</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Sign in to your account
          </h2>
          <p className="text-sm text-slate-600">
            Enter your registered email and password to continue.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {formError && (
            <motion.div
              key="login-form-error"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" aria-hidden="true" />
              <span className="min-w-0 break-words">{formError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-800">
              Email address
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="name@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                className={`w-full min-h-[46px] rounded-xl border pl-10 pr-4 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-4 transition-all ${
                  fieldErrors.email
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                    : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/10'
                }`}
              />
            </div>
            <AnimatePresence>
              {fieldErrors.email && (
                <motion.p
                  id="login-email-error"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-medium text-rose-600"
                >
                  {fieldErrors.email}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-800">
              Password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
                }}
                placeholder="Enter your password"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                className={`w-full min-h-[46px] rounded-xl border pl-10 pr-11 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-4 transition-all ${
                  fieldErrors.password
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                    : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/10'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <AnimatePresence>
              {fieldErrors.password && (
                <motion.p
                  id="login-password-error"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-medium text-rose-600"
                >
                  {fieldErrors.password}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isInitializing}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-sm font-semibold px-5 py-3 shadow-sm shadow-emerald-600/25 transition-all disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className={`w-4 h-4 ${shouldReduceMotion ? '' : 'animate-spin'}`}
                  aria-hidden="true"
                />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="pt-5 border-t border-slate-200 space-y-3 text-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 text-slate-600">
            <span>New to Sahulat?</span>
            <Link
              to="/signup"
              className="font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              Create a customer account
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 text-xs text-slate-500">
            <span>Offering electrical, plumbing, or AC services?</span>
            <Link
              to="/signup?role=provider"
              className="font-semibold text-slate-800 hover:text-emerald-700 transition-colors"
            >
              Register as a Service Provider
            </Link>
          </div>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
