import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';
import { PAKISTANI_CITIES } from '../data/mockMarketplace.js';
import BrandMark from './BrandMark.jsx';

const EXPLORE_LINKS = [
  { label: 'Popular categories', href: '#categories' },
  { label: 'Featured services', href: '#featured-services' },
  { label: 'Verified professionals', href: '#verified-providers' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Why Sahulat', href: '#why-sahulat' },
  { label: 'FAQs', href: '#faq' },
];

export default function Footer() {
  const { showToast } = useToast();

  const handleAnchorJump = (event, href) => {
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSupportNote = () => {
    showToast({
      title: 'Sahulat Support · Demo preview',
      description: 'Email support@sahulat.pk or call +92 21 111 724 852, 8 AM–10 PM PKT.',
      variant: 'info',
    });
  };

  return (
    <footer id="footer-contact" className="border-t border-white/[0.08] bg-[#080D0A]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-4">
            <Link to="/" className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              <BrandMark />
            </Link>
            <p className="max-w-sm text-sm leading-7 text-slate-400">
              A more considered way to care for your home. Meet CNIC-verified local
              professionals, compare upfront PKR rates and book with confidence.
            </p>
            <p className="max-w-sm rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-xs leading-6 text-slate-500">
              Sahulat homepage services, profiles and statistics are sample data for this local
              frontend preview.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-3">
            <h2 className="text-sm font-semibold text-white">Explore Sahulat</h2>
            <ul className="space-y-3">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(event) => handleAnchorJump(event, link.href)}
                    className="text-sm text-slate-400 transition hover:text-emerald-300"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <h2 className="text-sm font-semibold text-white">Cities</h2>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-1">
              {PAKISTANI_CITIES.map((city) => (
                <li key={city} className="flex items-center gap-2 text-sm text-slate-400">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  {city}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 lg:col-span-3">
            <h2 className="text-sm font-semibold text-white">A little help goes a long way</h2>
            <div className="space-y-3 text-sm text-slate-400">
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                Mon–Sun · 8 AM–10 PM PKT
              </p>
              <button type="button" onClick={handleSupportNote} className="flex items-center gap-2.5 text-left transition hover:text-emerald-300">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                support@sahulat.pk
              </button>
              <button type="button" onClick={handleSupportNote} className="flex items-center gap-2.5 text-left transition hover:text-emerald-300">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                +92 21 111 724 852
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link to="/login" className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.06]">
                Sign in
              </Link>
              <Link to="/signup?role=provider" className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-[#04120B] transition hover:bg-emerald-400">
                Join as a pro
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.08] pt-6 text-center text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p>© {new Date().getFullYear()} Sahulat Home Services · Pakistan</p>
          <p>Local demo preview · Sample marketplace content</p>
        </div>
      </div>
    </footer>
  );
}
