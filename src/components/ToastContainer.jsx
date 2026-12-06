import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';

const VARIANT_STYLES = {
  success: {
    container: 'border-emerald-400/20 bg-[#0B120F] text-white',
    iconWrap: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-rose-400/20 bg-[#0B120F] text-white',
    iconWrap: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
    Icon: AlertCircle,
  },
  info: {
    container: 'border-white/10 bg-[#0B120F] text-white',
    iconWrap: 'border-white/10 bg-white/[0.06] text-emerald-300',
    Icon: Info,
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-[60] flex flex-col gap-2.5 sm:left-auto sm:w-full sm:max-w-sm"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.info;
          const Icon = style.Icon;
          return (
            <motion.div
              key={toast.id}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-2xl shadow-black/30 backdrop-blur-xl ${style.container}`}
            >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${style.iconWrap}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                <p className="text-sm font-semibold leading-snug">{toast.title}</p>
                {toast.description && <p className="text-xs leading-relaxed text-slate-400">{toast.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
