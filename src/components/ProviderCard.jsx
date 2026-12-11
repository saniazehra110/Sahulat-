import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MapPin, Star, UserRound } from 'lucide-react';

export default function ProviderCard({ provider, index = 0 }) {
  const shouldReduceMotion = useReducedMotion();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileId = `demo-profile-${provider.id}`;

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: shouldReduceMotion ? 0.01 : 0.3,
        delay: shouldReduceMotion ? 0 : Math.min(index, 3) * 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex min-w-0 flex-col justify-between rounded-[1.65rem] border border-white/[0.09] bg-[#0B120F] p-5 shadow-[0_16px_50px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-emerald-300/25 sm:p-6"
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#111A14]">
            <img
              src={provider.image}
              alt={`${provider.name} — ${provider.specialty}`}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-base font-semibold text-white">{provider.name}</h3>
              <UserRound className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            </div>
            <p className="text-xs leading-5 text-slate-400">{provider.specialty}</p>
            <p className="text-[11px] font-medium text-emerald-300">Demo badge · {provider.verificationBadge}</p>
          </div>
        </div>

        <div className="space-y-1.5 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            {provider.city}
          </p>
          <p className="pl-5 leading-5 text-slate-500">{provider.areas}</p>
        </div>
      </div>

      <div className="mt-5 space-y-4 border-t border-white/[0.08] pt-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-white/[0.035] px-2 py-2.5">
            <p className="text-[10px] text-slate-500">Sample rating</p>
            <p className="mt-1 inline-flex items-center justify-center gap-1 text-xs font-semibold text-white">
              <Star className="h-3 w-3 fill-amber-300 text-amber-300" aria-hidden="true" />
              {provider.rating.toFixed(1)}
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.035] px-2 py-2.5">
            <p className="text-[10px] text-slate-500">Sample jobs</p>
            <p className="mt-1 text-xs font-semibold tabular-nums text-white">{provider.completedJobsDemo}+</p>
          </div>
          <div className="rounded-xl bg-white/[0.035] px-2 py-2.5">
            <p className="text-[10px] text-slate-500">Sample price</p>
            <p className="mt-1 text-xs font-semibold tabular-nums text-emerald-300">
              PKR {provider.startingPricePKR.toLocaleString('en-PK')}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={profileOpen}
          aria-controls={profileId}
          onClick={() => setProfileOpen((open) => !open)}
          className="min-h-10 w-full rounded-full border border-white/10 text-xs font-semibold text-slate-200 transition hover:border-emerald-300/30 hover:bg-emerald-400/[0.07] hover:text-emerald-200"
        >
          {profileOpen ? 'Hide demo profile' : 'View demo profile'}
        </button>
        {profileOpen && (
          <div
            id={profileId}
            role="region"
            aria-label={`${provider.name} demo profile`}
            className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-3 text-xs leading-5"
          >
            <p className="font-semibold text-emerald-200">Demo profile · Not a real provider</p>
            <p className="mt-1 text-slate-400">
              This example is not a real or verified Sahulat account. Experience shown: {provider.experienceYears} years (sample).
            </p>
          </div>
        )}
      </div>
    </motion.article>
  );
}
