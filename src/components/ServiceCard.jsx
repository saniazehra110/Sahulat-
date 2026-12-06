import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Clock, MapPin, ShieldCheck, Star } from 'lucide-react';

export default function ServiceCard({ service, index = 0, onSelect }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: shouldReduceMotion ? 0.01 : 0.32,
        delay: shouldReduceMotion ? 0 : Math.min(index, 5) * 0.05,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group flex min-w-0 flex-col overflow-hidden rounded-[1.65rem] border border-white/[0.09] bg-[#0B120F] shadow-[0_16px_50px_rgba(0,0,0,0.2)] transition duration-300 hover:-translate-y-1 hover:border-emerald-300/25 hover:shadow-emerald-950/40"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#101A14]">
        <img
          src={service.image}
          alt={service.title}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060A08]/80 via-transparent to-transparent" />
        <span className="absolute bottom-4 left-4 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
          {service.categoryName}
        </span>
        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/35 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
          <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" aria-hidden="true" />
          {service.rating.toFixed(1)}
          <span className="text-slate-300">({service.reviewCount})</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <div className="space-y-3">
          <h3 className="text-lg font-semibold leading-snug text-white transition group-hover:text-emerald-200">
            {service.title}
          </h3>
          <p className="line-clamp-2 text-sm leading-6 text-slate-400">{service.summary}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              {service.cities.join(' · ')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              {service.durationLabel}
            </span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-white/[0.08] pt-4">
          <div className="min-w-0">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span className="truncate">{service.warrantyLabel}</span>
            </p>
            <p className="text-lg font-bold tabular-nums text-white">
              PKR {service.pricePKR.toLocaleString('en-PK')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelect?.(service)}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 text-xs font-semibold text-white transition hover:border-emerald-300/30 hover:bg-emerald-400/10 hover:text-emerald-200"
          >
            View rate <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
