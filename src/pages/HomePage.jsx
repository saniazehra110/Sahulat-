import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowRight,
  Award,
  Banknote,
  Check,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Wrench,
  Zap,
} from 'lucide-react';
import FaqAccordion from '../components/FaqAccordion.jsx';
import HeroTrackingShowcase from '../components/HeroTrackingShowcase.jsx';
import MainLayout from '../components/MainLayout.jsx';
import ProviderCard from '../components/ProviderCard.jsx';
import CatalogServiceCard from '../components/CatalogServiceCard.jsx';
import { api } from '../lib/api.js';
import {
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  PLATFORM_STATS,
  TESTIMONIALS,
  VERIFIED_PROVIDERS,
  WHY_CHOOSE_PILLARS,
} from '../data/mockMarketplace.js';

const PILLAR_ICONS = { ShieldCheck, Banknote, Award, MapPin };
const EYEBROW = 'text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300';
const SECTION_TITLE = 'text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl';
const SECTION_COPY = 'text-sm leading-7 text-slate-400 sm:text-base';
const CONTAINER = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [verifiedProviderCount, setVerifiedProviderCount] = useState(null);
  const [catalogCategories, setCatalogCategories] = useState([]);
  const [catalogServices, setCatalogServices] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  useEffect(() => {
    let mounted = true;
    api
      .get('/providers/verified-summary')
      .then((response) => {
        if (!mounted) return;
        const count = response.data?.verifiedProviderCount;
        setVerifiedProviderCount(
          Number.isInteger(count) && count >= 0 ? count : null
        );
      })
      .catch(() => {
        if (mounted) setVerifiedProviderCount(null);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.all([api.get('/categories'), api.get('/services')])
      .then(([categoryResponse, serviceResponse]) => {
        if (!mounted) return;
        setCatalogCategories(
          Array.isArray(categoryResponse.data?.categories) ? categoryResponse.data.categories : []
        );
        setCatalogServices(
          Array.isArray(serviceResponse.data?.services) ? serviceResponse.data.services : []
        );
      })
      .catch(() => {
        if (mounted) setCatalogError('Live service listings are temporarily unavailable.');
      })
      .finally(() => {
        if (mounted) setCatalogLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [location.hash, shouldReduceMotion]);

  useEffect(() => {
    const categoryFromUrl = new URLSearchParams(location.search).get('category');
    const isValidCategory = catalogCategories.some(
      (category) => category.categoryId === categoryFromUrl
    );
    setActiveCategory(isValidCategory ? categoryFromUrl : 'all');
  }, [catalogCategories, location.search]);

  const filteredServices = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return catalogServices.filter((service) => {
      const matchesCategory = activeCategory === 'all' || service.categoryId === activeCategory;
      const matchesCity = !selectedCity || service.city === selectedCity;
      const matchesQuery =
        !query ||
        service.title.toLowerCase().includes(query) ||
        service.categoryName.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.city.toLowerCase().includes(query);
      return matchesCategory && matchesCity && matchesQuery;
    });
  }, [activeCategory, catalogServices, searchTerm, selectedCity]);

  const catalogCities = useMemo(
    () => [...new Set(catalogServices.map((service) => service.city).filter(Boolean))].sort(),
    [catalogServices]
  );

  const hasActiveFilter = Boolean(searchTerm.trim() || selectedCity || activeCategory !== 'all');

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    scrollToSection('featured-services');
  };

  const handleCategorySelect = (categoryId) => {
    setActiveCategory((current) => (current === categoryId ? 'all' : categoryId));
    scrollToSection('featured-services');
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCity('');
    setActiveCategory('all');
  };

  return (
    <MainLayout>
      <section className="relative isolate overflow-hidden pb-16 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_68%_30%,rgba(5,150,105,0.17),transparent_38%),radial-gradient(ellipse_at_10%_70%,rgba(16,185,129,0.08),transparent_30%)]" />
        <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10`}>
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 space-y-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-3.5 py-2 text-xs font-medium text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
              Home care, made more reassuring
            </div>
            <div className="space-y-5">
              <p className={EYEBROW}>Your home. In good hands.</p>
              <h1 className="max-w-3xl text-[2.75rem] font-semibold leading-[1.04] tracking-[-0.045em] text-white sm:text-6xl lg:text-[4.35rem]">
                Good people for the <span className="text-emerald-300">work that matters.</span>
              </h1>
              <p className="max-w-xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
                Find CNIC-verified home professionals, see clear PKR rates and book reliable help
                for the moments your home needs it.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => scrollToSection('service-search')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 text-sm font-bold text-[#04120B] shadow-lg shadow-emerald-500/15 transition hover:-translate-y-0.5 hover:bg-emerald-300"
              >
                Find a service <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/signup?role=provider"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-6 text-sm font-semibold text-slate-100 transition hover:border-white/20 hover:bg-white/[0.07]"
              >
                Join as a professional <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-3 pt-1 text-xs text-slate-400 sm:text-sm">
              {['CNIC-verified pros', 'Upfront PKR rates', 'Same-day availability'].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.55, delay: shouldReduceMotion ? 0 : 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto w-full max-w-[36rem] lg:mr-0"
          >
            <div className="absolute -inset-8 rounded-full bg-emerald-400/[0.08] blur-3xl" />
            <div className="relative aspect-[0.96] overflow-hidden rounded-[2rem] border border-white/10 bg-[#0B120F] shadow-[0_35px_100px_rgba(0,0,0,0.48)] sm:rounded-[2.5rem]">
              <img
                src="/images/hero-home-technician.jpg"
                alt="Home service professional preparing for a visit"
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060A08]/90 via-[#060A08]/10 to-[#060A08]/10" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#060A08]/25 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7">
                <p className="text-xs font-medium text-emerald-200">A better kind of home service</p>
                <p className="mt-1 text-xl font-semibold text-white sm:text-2xl">Local expertise. More peace of mind.</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:absolute sm:-left-10 sm:top-10 sm:mt-0 sm:block sm:w-52 sm:space-y-3">
              {[
                {
                  icon: ShieldCheck,
                  title: 'CNIC verification',
                  detail:
                    verifiedProviderCount === null
                      ? 'Verification status unavailable'
                      : verifiedProviderCount > 0
                        ? `${verifiedProviderCount} provider${verifiedProviderCount === 1 ? '' : 's'} verified`
                        : 'No confirmed providers',
                },
                { icon: Banknote, title: 'Upfront rates', detail: 'Know the PKR price' },
                { icon: Zap, title: 'Same-day slots', detail: 'When available' },
              ].map(({ icon: Icon, title, detail }, index) => (
                <motion.div
                  key={title}
                  initial={shouldReduceMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.3, delay: shouldReduceMotion ? 0 : 0.25 + index * 0.08 }}
                  className="rounded-2xl border border-white/10 bg-[#0B120F]/90 p-3 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-3.5"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300 sm:mb-2.5">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="mt-2 text-[10px] font-semibold text-white sm:mt-0 sm:text-xs">{title}</p>
                  <p className="mt-0.5 hidden text-[10px] text-slate-400 sm:block">{detail}</p>
                </motion.div>
              ))}
            </div>

            <div className="absolute -bottom-5 right-3 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#0B120F]/90 p-3.5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:flex lg:-right-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Star className="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-white">Thoughtful home care</span>
                <span className="block text-xs text-slate-400">Made for local neighborhoods</span>
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <section aria-label="Cities served" className="border-y border-white/[0.07] bg-white/[0.02] py-6">
        <div className={`${CONTAINER} flex flex-col gap-4 lg:flex-row lg:items-center`}>
          <p className="shrink-0 text-xs font-medium text-slate-500">Service locations currently listed</p>
          <div className="flex flex-wrap gap-2">
            {catalogCities.length > 0 ? catalogCities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setSelectedCity(city);
                  scrollToSection('service-search');
                }}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  selectedCity === city
                    ? 'border-emerald-300/25 bg-emerald-300/10 text-emerald-200'
                    : 'border-white/[0.07] text-slate-400 hover:border-white/20 hover:text-white'
                }`}
              >
                {city}
              </button>
            )) : <span className="text-xs text-slate-500">No service locations listed yet.</span>}
          </div>
        </div>
      </section>

      <section id="service-search" className="scroll-mt-24 py-16 sm:py-20">
        <div className={`${CONTAINER} space-y-8`}>
          <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
            <div className="max-w-2xl space-y-3">
              <p className={EYEBROW}>A good place to start</p>
              <h2 className={SECTION_TITLE}>What does your home need today?</h2>
              <p className={SECTION_COPY}>Search live services and active categories from verified providers.</p>
            </div>
            <p className="text-xs text-slate-500" aria-live="polite">
              {filteredServices.length} {filteredServices.length === 1 ? 'service' : 'services'} match
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="grid gap-2 rounded-[1.75rem] border border-white/[0.1] bg-[#0B120F] p-2.5 shadow-[0_20px_70px_rgba(0,0,0,0.22)] sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_auto]"
          >
            <label className="relative flex min-w-0 items-center">
              <Search className="absolute left-4 h-4 w-4 text-slate-500" aria-hidden="true" />
              <span className="sr-only">Search home services</span>
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Try AC repair, plumbing, cleaning…"
                className="min-h-12 w-full rounded-2xl bg-transparent pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:bg-white/[0.035]"
              />
            </label>
            <label className="relative flex min-w-0 items-center border-t border-white/[0.07] sm:border-t-0 sm:border-l sm:pl-2">
              <MapPin className="absolute left-4 h-4 w-4 text-emerald-300 sm:left-5" aria-hidden="true" />
              <span className="sr-only">Filter by city</span>
              <select
                value={selectedCity}
                onChange={(event) => setSelectedCity(event.target.value)}
                className="min-h-12 w-full appearance-none rounded-2xl bg-transparent pl-11 pr-3 text-sm text-slate-200 outline-none focus:bg-white/[0.035]"
              >
                <option className="bg-[#0B120F]" value="">All cities</option>
                {catalogCities.map((city) => <option className="bg-[#0B120F]" key={city} value={city}>{city}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 items-center border-t border-white/[0.07] sm:border-t-0 lg:border-l lg:pl-2">
              <span className="sr-only">Filter by service category</span>
              <select
                value={activeCategory}
                onChange={(event) => setActiveCategory(event.target.value)}
                className="min-h-12 w-full rounded-2xl bg-transparent px-3 text-sm text-slate-200 outline-none focus:bg-white/[0.035]"
              >
                <option className="bg-[#0B120F]" value="all">All services</option>
                {catalogCategories.map((category) => <option className="bg-[#0B120F]" key={category.categoryId} value={category.categoryId}>{category.name}</option>)}
              </select>
            </label>
            <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 text-sm font-bold text-[#04120B] transition hover:bg-emerald-300">
              Search <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="mr-1 text-slate-500">Popular:</span>
            {catalogCategories.slice(0, 4).map((category) => (
                <button
                  key={category.categoryId}
                  type="button"
                  onClick={() => setActiveCategory(category.categoryId)}
                  className={`rounded-full border px-3 py-1.5 transition ${
                    activeCategory === category.categoryId
                      ? 'border-emerald-300/25 bg-emerald-300/10 text-emerald-200'
                      : 'border-white/[0.08] text-slate-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {category.name}
                </button>
            ))}
            {hasActiveFilter && (
              <button type="button" onClick={resetFilters} className="ml-auto inline-flex items-center gap-1.5 text-slate-400 transition hover:text-white">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      <HeroTrackingShowcase />

      <section id="categories" className="scroll-mt-24 border-y border-white/[0.06] bg-[#080D0A] py-16 sm:py-20">
        <div className={`${CONTAINER} space-y-8`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className={EYEBROW}>Home services, thoughtfully arranged</p>
              <h2 className={SECTION_TITLE}>The right kind of help, for every corner of home.</h2>
            </div>
            <Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 transition hover:text-emerald-200">
              Explore services <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {catalogCategories.length > 0 ? catalogCategories.map((category, index) => {
              const isSelected = activeCategory === category.categoryId;
              return (
                <motion.button
                  key={category.categoryId}
                  type="button"
                  onClick={() => handleCategorySelect(category.categoryId)}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.25, delay: shouldReduceMotion ? 0 : index * 0.035 }}
                  className={`group rounded-[1.5rem] border p-5 text-left transition duration-200 hover:-translate-y-0.5 ${
                    isSelected ? 'border-emerald-300/30 bg-emerald-300/[0.07]' : 'border-white/[0.08] bg-[#0B120F] hover:border-white/15 hover:bg-white/[0.035]'
                  }`}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-300 transition group-hover:bg-emerald-300 group-hover:text-[#04120B]">
                      {category.imageUrl
                        ? <img src={category.imageUrl} alt="" className="h-11 w-11 rounded-2xl object-cover" />
                        : <Wrench className="h-5 w-5" aria-hidden="true" />}
                    </span>
                    <span className="text-[10px] text-slate-500">Active</span>
                  </div>
                  <h3 className="text-base font-semibold text-white">{category.name}</h3>
                  <p className="mt-2 text-xs leading-5 text-slate-400">{category.description || 'Browse services in this category.'}</p>
                </motion.button>
              );
            }) : (
              <p className="rounded-2xl border border-dashed border-white/10 p-6 text-sm text-slate-400 sm:col-span-2 lg:col-span-4">
                No active service categories are available yet.
              </p>
            )}
          </div>
        </div>
      </section>

      <section id="featured-services" className="scroll-mt-24 py-16 sm:py-20">
        <div className={`${CONTAINER} space-y-8`}>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className={EYEBROW}>Available services · Live PKR rates</p>
              <h2 className={SECTION_TITLE}>Clear pricing feels like a better start.</h2>
              <p className={SECTION_COPY}>Browse active listings from verified providers. Pricing details are provided by each service professional.</p>
            </div>
            <Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 transition hover:text-emerald-200">
              Browse all services <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {hasActiveFilter && (
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>Showing {filteredServices.length} of {catalogServices.length}</span>
                <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-2 font-semibold text-slate-200 transition hover:bg-white/[0.06]">
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
                </button>
              </div>
            )}
          </div>

          {catalogError ? (
            <div role="alert" className="rounded-[1.65rem] border border-rose-300/20 bg-rose-300/[0.05] p-8 text-center text-sm text-rose-200">{catalogError}</div>
          ) : catalogLoading ? (
            <p className="py-12 text-center text-sm text-slate-400">Loading available services…</p>
          ) : filteredServices.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => (
                <CatalogServiceCard key={service.serviceId} service={service} />
              ))}
            </div>
          ) : (
            <div className="rounded-[1.65rem] border border-white/[0.09] bg-[#0B120F] p-8 text-center sm:p-12">
              <p className="text-lg font-semibold text-white">No active services match those filters.</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">Try another category or city, or check back when providers add listings.</p>
              <button type="button" onClick={resetFilters} className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-bold text-[#04120B]">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="verified-providers" className="scroll-mt-24 border-y border-white/[0.06] bg-[#080D0A] py-16 sm:py-20">
        <div className={`${CONTAINER} space-y-8`}>
          <div className="max-w-2xl space-y-3">
            <p className={EYEBROW}>Illustrative demo profiles</p>
            <h2 className={SECTION_TITLE}>Example professionals — not real providers.</h2>
            <p className={SECTION_COPY}>
              These fictional profiles, verification labels, ratings, job counts and prices are examples only. They are not real or verified Sahulat providers.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_PROVIDERS.map((provider, index) => (
              <ProviderCard key={provider.id} provider={provider} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 py-16 sm:py-20">
        <div className={`${CONTAINER} space-y-10`}>
          <div className="max-w-2xl space-y-3">
            <p className={EYEBROW}>Simple from the first tap</p>
            <h2 className={SECTION_TITLE}>A little more certainty, in three easy steps.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item, index) => (
              <motion.article
                key={item.step}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.28, delay: shouldReduceMotion ? 0 : index * 0.06 }}
                className="relative overflow-hidden rounded-[1.65rem] border border-white/[0.08] bg-[#0B120F] p-6 sm:p-7"
              >
                <span className="absolute right-5 top-3 text-6xl font-semibold tracking-tighter text-white/[0.035]">{item.step}</span>
                <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.07] text-sm font-bold text-emerald-200">
                  {item.step}
                </span>
                <h3 className="relative mt-6 text-lg font-semibold text-white">{item.title}</h3>
                <p className="relative mt-2 text-sm leading-7 text-slate-400">{item.description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="why-sahulat" className="scroll-mt-24 border-y border-white/[0.06] bg-[#080D0A] py-16 sm:py-20">
        <div className={`${CONTAINER} grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14`}>
          <div className="space-y-6">
            <div className="space-y-3">
              <p className={EYEBROW}>Why Sahulat</p>
              <h2 className={SECTION_TITLE}>Trust is built into the little details.</h2>
              <p className={SECTION_COPY}>A more dependable home service experience starts with clear expectations, reviewed professionals and thoughtful follow-through.</p>
            </div>
            <div className="relative aspect-[1.4] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0B120F]">
              <img src="/images/provider-verified-pro.jpg" alt="Sahulat professional ready to help with home service" loading="lazy" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060A08]/70 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md">
                <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" /> Identity &amp; trade checks
              </span>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {WHY_CHOOSE_PILLARS.map((pillar, index) => {
              const Icon = PILLAR_ICONS[pillar.iconName] || ShieldCheck;
              return (
                <motion.article
                  key={pillar.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.27, delay: shouldReduceMotion ? 0 : index * 0.05 }}
                  className="rounded-[1.5rem] border border-white/[0.08] bg-[#0B120F] p-5 sm:p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-300/[0.08] text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-white">{pillar.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-slate-400">{pillar.description}</p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="testimonials" className="scroll-mt-24 py-16 sm:py-20">
        <div className={`${CONTAINER} space-y-8`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className={EYEBROW}>Notes from the neighborhood · Sample reviews</p>
              <h2 className={SECTION_TITLE}>A good visit stays with you.</h2>
            </div>
            <span className="rounded-full border border-white/[0.08] px-3.5 py-2 text-xs text-slate-500">Illustrative customer stories</span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((review, index) => (
              <motion.blockquote
                key={review.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.28, delay: shouldReduceMotion ? 0 : index * 0.06 }}
                className="flex flex-col justify-between rounded-[1.65rem] border border-white/[0.08] bg-[#0B120F] p-6"
              >
                <div>
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, starIndex) => (
                      <Star key={starIndex} className="h-3.5 w-3.5 fill-amber-300 text-amber-300" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-7 text-slate-300">“{review.quote}”</p>
                </div>
                <footer className="mt-6 border-t border-white/[0.08] pt-4">
                  <p className="text-sm font-semibold text-white">{review.customerName}</p>
                  <p className="mt-1 text-xs text-slate-500">{review.city} · {review.serviceLabel}</p>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      <section id="platform-stats" className="py-6 sm:py-10">
        <div className={CONTAINER}>
          <div className="relative overflow-hidden rounded-[2rem] border border-emerald-300/15 bg-[radial-gradient(ellipse_at_80%_0%,rgba(5,150,105,.18),transparent_45%),#0B120F] p-6 sm:p-9 lg:p-11">
            <div className="mb-7 flex flex-col gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <p className={EYEBROW}>Demo metrics · Local sample data</p>
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">A small preview of a bigger idea.</h2>
              </div>
              <p className="max-w-sm text-xs leading-5 text-slate-500">Illustrative figures only—not live Sahulat platform statistics.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PLATFORM_STATS.map((stat) => (
                <div key={stat.id} className="rounded-2xl border border-white/[0.07] bg-black/15 p-4 sm:p-5">
                  <p className="text-2xl font-semibold tabular-nums text-emerald-200">{stat.value}</p>
                  <p className="mt-2 text-sm font-medium text-white">{stat.label}</p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-500">{stat.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 py-16 sm:py-20">
        <div className={`${CONTAINER} grid items-start gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14`}>
          <div className="space-y-3 lg:sticky lg:top-28">
            <p className={EYEBROW}>Questions, answered</p>
            <h2 className={SECTION_TITLE}>Before you invite us in.</h2>
            <p className={SECTION_COPY}>Helpful details on professional verification, sample rates and this local demo.</p>
          </div>
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      <section id="get-started" className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-emerald-300/20 bg-[radial-gradient(ellipse_at_90%_50%,rgba(52,211,153,.18),transparent_45%),#0B120F] px-6 py-10 sm:px-10 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14">
          <div className="relative max-w-2xl space-y-3">
            <p className={EYEBROW}>Make room for a little more ease</p>
            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">Your home deserves good hands.</h2>
            <p className={SECTION_COPY}>Start with a customer account, or bring your trade and experience to the Sahulat community.</p>
          </div>
          <div className="relative mt-7 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Link to="/signup" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 text-sm font-bold text-[#04120B] transition hover:bg-emerald-300">
              Create an account <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/signup?role=provider" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/10 px-6 text-sm font-semibold text-white transition hover:bg-white/[0.06]">
              Join as a professional
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
