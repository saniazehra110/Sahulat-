import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Clock3, MapPin, Navigation, ShieldCheck, Sparkles } from 'lucide-react';

const TRACKING_STEPS = [
  { title: 'Booking confirmed', detail: 'Your preferred time is reserved' },
  { title: 'Professional assigned', detail: 'CNIC-verified specialist matched' },
  { title: 'On the way', detail: 'Arrival window · 25–35 minutes' },
  { title: 'Visit complete', detail: 'Review the visit and close out' },
];

export default function HeroTrackingShowcase() {
  const [activeStep, setActiveStep] = useState(2);
  const shouldReduceMotion = useReducedMotion();
  const currentStep = TRACKING_STEPS[activeStep];
  const progress = ((activeStep + 1) / TRACKING_STEPS.length) * 100;

  const advanceDemo = () => {
    setActiveStep((current) => (current + 1) % TRACKING_STEPS.length);
  };

  return (
    <section aria-labelledby="tracking-showcase-title" className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[35rem] w-[48rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/[0.055] blur-[120px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.35 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-3.5 py-2 text-xs font-medium text-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            A calmer way to book
          </div>
          <div className="space-y-4">
            <h2 id="tracking-showcase-title" className="max-w-xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.8rem]">
              From “booked” to <span className="text-emerald-300">at your door.</span>
            </h2>
            <p className="max-w-xl text-base leading-7 text-slate-400">
              Know who is coming, when to expect them and what the visit costs. This local demo
              previews a transparent booking journey—no live booking or tracking is connected.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] px-3.5 py-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" /> Verified details
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] px-3.5 py-2.5">
              <Clock3 className="h-4 w-4 text-emerald-300" aria-hidden="true" /> Clear arrival window
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18, rotate: 1 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-xl"
        >
          <div className="absolute -inset-4 rounded-[2.5rem] bg-emerald-400/[0.07] blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.11] bg-[#0B120F] p-4 shadow-[0_30px_90px_rgba(0,0,0,0.45)] sm:p-5">
            <div className="flex items-center justify-between gap-4 px-1 pb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">Booking preview</p>
                <p className="mt-1 text-sm font-semibold text-white">Split AC master service</p>
              </div>
              <span className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-200">
                Local demo
              </span>
            </div>

            <div className="relative h-48 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#101914] sm:h-56">
              <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] [background-size:35px_35px]" />
              <svg viewBox="0 0 520 230" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <path d="M-20 174 C 52 172, 69 57, 159 84 S 265 193, 340 145 S 425 34, 540 61" fill="none" stroke="rgba(148,163,184,.18)" strokeWidth="18" strokeLinecap="round" />
                <path d="M-20 174 C 52 172, 69 57, 159 84 S 265 193, 340 145 S 425 34, 540 61" fill="none" stroke="rgba(52,211,153,.78)" strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" />
                <path d="M110 -10 C 123 52, 234 58, 252 121 S 214 197, 250 245" fill="none" stroke="rgba(148,163,184,.13)" strokeWidth="12" strokeLinecap="round" />
              </svg>
              <span className="absolute left-[19%] top-[25%] rounded-full border border-white/10 bg-[#0B120F]/90 px-2.5 py-1 text-[10px] text-slate-400">Gulberg</span>
              <span className="absolute right-[13%] top-[20%] rounded-full border border-white/10 bg-[#0B120F]/90 px-2.5 py-1 text-[10px] text-slate-400">Model Town</span>
              <div className="absolute left-[64%] top-[50%] -translate-x-1/2 -translate-y-1/2">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/40" />
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200/50 bg-emerald-400 text-[#052014] shadow-lg shadow-emerald-500/30">
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B120F]/90 px-3 py-2 text-[10px] font-medium text-slate-300">
                <MapPin className="h-3 w-3 text-emerald-300" aria-hidden="true" /> Lahore · illustrative map
              </span>
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B120F]/90 px-3 py-2 text-[10px] font-medium text-emerald-200">
                <Sparkles className="h-3 w-3" aria-hidden="true" /> Demo only
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">Current status</p>
                  <p className="mt-1 text-sm font-semibold text-white">{currentStep.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{currentStep.detail}</p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-300"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.35 }}
                />
              </div>
              <div className="mt-3 flex justify-between gap-1">
                {TRACKING_STEPS.map((step, index) => (
                  <span key={step.title} className={`text-[9px] sm:text-[10px] ${index <= activeStep ? 'text-emerald-200' : 'text-slate-600'}`}>
                    {step.title}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-[11px] leading-5 text-slate-500">Sample visit · PKR 2,500 · No payment is taken</p>
              <button
                type="button"
                onClick={advanceDemo}
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-emerald-400 px-4 text-xs font-bold text-[#04120B] transition hover:bg-emerald-300"
              >
                Advance demo <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
