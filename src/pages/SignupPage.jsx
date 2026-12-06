import { useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Home,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const PAKISTANI_CITIES = [
  'Karachi, Sindh',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Hyderabad',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
];

const CUSTOMER_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Background-checked professionals',
    description: 'Book verified electricians, plumbers, AC technicians, and home cleaners.',
  },
  {
    icon: CheckCircle2,
    title: 'Transparent PKR rates',
    description: 'Know upfront service pricing before confirming any visit.',
  },
  {
    icon: Lock,
    title: 'Protected account sessions',
    description: 'Your credentials are hashed with bcrypt and backed by rotating refresh tokens.',
  },
];

const PROVIDER_HIGHLIGHTS = [
  {
    icon: Briefcase,
    title: 'Build your verified profile',
    description: 'Register your trade and city coverage; accounts undergo admin verification.',
  },
  {
    icon: ShieldCheck,
    title: 'Protected verification workflow',
    description: 'Identity documents remain private to authorized verification reviewers.',
  },
  {
    icon: CheckCircle2,
    title: 'Ready for upcoming booking tools',
    description: 'Your provider profile and empty schedule initialize automatically at signup.',
  },
];

export default function SignupPage() {
  const { isAuthenticated, isInitializing, signup } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const initialRole = searchParams.get('role') === 'provider' ? 'provider' : 'customer';
  const redirectTo = location.state?.from || '/account';

  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordChecks = useMemo(
    () => ({
      length: password.length >= 8 && password.length <= 128,
      letter: /[A-Za-z]/.test(password),
      number: /\d/.test(password),
    }),
    [password]
  );

  if (!isInitializing && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const clearFieldError = (name) => {
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedCity = city.trim();

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      errors.fullName = 'Full name must be between 2 and 120 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (
      !/^\S+@\S+\.\S+$/.test(trimmedEmail) ||
      trimmedEmail.length < 5 ||
      trimmedEmail.length > 160
    ) {
      errors.email = 'Please provide a valid email address.';
    }

    if (trimmedPhone.length > 30) {
      errors.phone = 'Phone number cannot exceed 30 characters.';
    } else if (trimmedPhone.length > 0 && !/^[+\d\s()-]{7,30}$/.test(trimmedPhone)) {
      errors.phone = 'Enter a valid Pakistani phone number (e.g. +92 300 1234567).';
    }

    if (!trimmedCity) {
      errors.city = 'Please select your city.';
    } else if (trimmedCity.length < 2 || trimmedCity.length > 60) {
      errors.city = 'Selected city is invalid.';
    }

    if (password.length < 8 || password.length > 128) {
      errors.password = 'Password must be between 8 and 128 characters.';
    } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      errors.password = 'Password must include at least one letter and one number.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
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
      await signup({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        phone: phone.trim(),
        city: city.trim(),
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const apiMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Could not complete registration. Please check your details and try again.';
      setFormError(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      splitLayout
      heroImage="/images/provider-verified-pro.jpg"
      heroImageAlt="Verified Pakistani home service specialist on Sahulat"
      sideEyebrow={role === 'provider' ? 'Provider Registration' : 'Customer Registration'}
      sideTitle={
        role === 'provider'
          ? 'Grow your home-service trade with Sahulat'
          : 'Create your Sahulat Customer account'
      }
      sideDescription={
        role === 'provider'
          ? 'Register as a verified technician or service specialist in your city. Provider accounts start in pending verification until reviewed.'
          : 'Join households across Pakistan booking verified electricians, plumbers, AC technicians, and home care specialists.'
      }
      sideHighlights={role === 'provider' ? PROVIDER_HIGHLIGHTS : CUSTOMER_HIGHLIGHTS}
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-6"
      >
        <div className="lg:hidden overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 relative h-32 sm:h-40">
          <img
            src="/images/provider-verified-pro.jpg"
            alt="Verified Sahulat technician"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
            <div>
              <p className="text-xs font-medium text-emerald-300">
                {role === 'provider' ? 'Service Provider Onboarding' : 'Customer Registration'}
              </p>
              <p className="text-sm font-semibold text-white">Join Sahulat across Pakistan</p>
            </div>
            <span className="hidden sm:inline text-xs font-mono text-slate-300">
              10+ Major Cities
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">
            Get Started on Sahulat
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Create your account
          </h2>
          <p className="text-sm text-slate-600">
            Select how you want to use Sahulat and fill in your details below.
          </p>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-800">Account type</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Account type">
            <button
              type="button"
              onClick={() => setRole('customer')}
              aria-pressed={role === 'customer'}
              className={`group relative flex items-start gap-3 p-4 rounded-2xl border text-left transition-all active:scale-[0.99] cursor-pointer ${
                role === 'customer'
                  ? 'border-emerald-600 bg-emerald-50/60 ring-4 ring-emerald-600/10 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  role === 'customer'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
                }`}
              >
                <Home className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="pr-6 space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-slate-900">Customer</p>
                <p className="text-xs text-slate-600 leading-snug">
                  Book verified home services in your city.
                </p>
              </div>
              <span
                className={`absolute top-3.5 right-3.5 w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                  role === 'customer'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-slate-300 bg-white text-transparent'
                }`}
                aria-hidden="true"
              >
                <Check className="w-3 h-3" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRole('provider')}
              aria-pressed={role === 'provider'}
              className={`group relative flex items-start gap-3 p-4 rounded-2xl border text-left transition-all active:scale-[0.99] cursor-pointer ${
                role === 'provider'
                  ? 'border-emerald-600 bg-emerald-50/60 ring-4 ring-emerald-600/10 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  role === 'provider'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
                }`}
              >
                <Briefcase className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="pr-6 space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-slate-900">Service Provider</p>
                <p className="text-xs text-slate-600 leading-snug">
                  List your services and get verified.
                </p>
              </div>
              <span
                className={`absolute top-3.5 right-3.5 w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                  role === 'provider'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-slate-300 bg-white text-transparent'
                }`}
                aria-hidden="true"
              >
                <Check className="w-3 h-3" />
              </span>
            </button>
          </div>
          <AnimatePresence>
            {role === 'provider' && (
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.18 }}
                className="text-xs text-slate-500"
              >
                Provider accounts start with a <span className="font-medium text-slate-700">pending</span> verification status until approved by an administrator.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          {formError && (
            <motion.div
              key="signup-form-error"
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

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="signup-fullName" className="block text-sm font-medium text-slate-800">
              Full name
            </label>
            <div className="relative">
              <User
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="signup-fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearFieldError('fullName');
                }}
                placeholder="e.g. Ayesha Khan"
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={fieldErrors.fullName ? 'signup-fullName-error' : undefined}
                className={`w-full min-h-[46px] rounded-xl border pl-10 pr-4 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-4 transition-all ${
                  fieldErrors.fullName
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                    : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/10'
                }`}
              />
            </div>
            <AnimatePresence>
              {fieldErrors.fullName && (
                <motion.p
                  id="signup-fullName-error"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-medium text-rose-600"
                >
                  {fieldErrors.fullName}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 min-w-0">
              <label htmlFor="signup-email" className="block text-sm font-medium text-slate-800">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="name@example.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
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
                    id="signup-email-error"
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

            <div className="space-y-1.5 min-w-0">
              <label htmlFor="signup-phone" className="block text-sm font-medium text-slate-800">
                Phone number <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <Phone
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearFieldError('phone');
                  }}
                  placeholder="+92 300 1234567"
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={fieldErrors.phone ? 'signup-phone-error' : undefined}
                  className={`w-full min-h-[46px] rounded-xl border pl-10 pr-4 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-4 transition-all ${
                    fieldErrors.phone
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                      : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/10'
                  }`}
                />
              </div>
              <AnimatePresence>
                {fieldErrors.phone && (
                  <motion.p
                    id="signup-phone-error"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-xs font-medium text-rose-600"
                  >
                    {fieldErrors.phone}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-city" className="block text-sm font-medium text-slate-800">
              City
            </label>
            <div className="relative">
              <MapPin
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="signup-city"
                name="city"
                required
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  clearFieldError('city');
                }}
                aria-invalid={Boolean(fieldErrors.city)}
                aria-describedby={fieldErrors.city ? 'signup-city-error' : undefined}
                className={`w-full min-h-[46px] appearance-none rounded-xl border pl-10 pr-10 py-2.5 text-base sm:text-sm bg-white focus:outline-none focus:ring-4 transition-all cursor-pointer truncate ${
                  city === '' ? 'text-slate-400' : 'text-slate-900'
                } ${
                  fieldErrors.city
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                    : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/10'
                }`}
              >
                <option value="" disabled>
                  Select your city
                </option>
                {PAKISTANI_CITIES.map((cityOption) => (
                  <option key={cityOption} value={cityOption} className="text-slate-900">
                    {cityOption}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
            <AnimatePresence>
              {fieldErrors.city && (
                <motion.p
                  id="signup-city-error"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-medium text-rose-600"
                >
                  {fieldErrors.city}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 min-w-0">
              <label htmlFor="signup-password" className="block text-sm font-medium text-slate-800">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  placeholder="Create password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'signup-password-error' : 'signup-password-rules'
                  }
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
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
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
                    id="signup-password-error"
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

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="signup-confirmPassword"
                className="block text-sm font-medium text-slate-800"
              >
                Confirm password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signup-confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearFieldError('confirmPassword');
                  }}
                  placeholder="Re-enter password"
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={
                    fieldErrors.confirmPassword ? 'signup-confirmPassword-error' : undefined
                  }
                  className={`w-full min-h-[46px] rounded-xl border pl-10 pr-11 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-4 transition-all ${
                    fieldErrors.confirmPassword
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                      : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-600/10'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <AnimatePresence>
                {fieldErrors.confirmPassword && (
                  <motion.p
                    id="signup-confirmPassword-error"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-xs font-medium text-rose-600"
                  >
                    {fieldErrors.confirmPassword}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div
            id="signup-password-rules"
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
          >
            <span
              className={`inline-flex items-center gap-1.5 transition-colors ${
                passwordChecks.length ? 'text-emerald-700 font-semibold' : 'text-slate-500'
              }`}
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>8+ characters</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 transition-colors ${
                passwordChecks.letter ? 'text-emerald-700 font-semibold' : 'text-slate-500'
              }`}
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>One letter</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 transition-colors ${
                passwordChecks.number ? 'text-emerald-700 font-semibold' : 'text-slate-500'
              }`}
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>One number</span>
            </span>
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
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>
                  {role === 'provider' ? 'Create provider account' : 'Create customer account'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-slate-600">
          <span>Already registered with Sahulat?</span>
          <Link
            to="/login"
            className="font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
          >
            Sign in instead
          </Link>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
