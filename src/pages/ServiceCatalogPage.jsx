import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import CatalogServiceCard from '../components/CatalogServiceCard.jsx';
import MainLayout from '../components/MainLayout.jsx';
import { api } from '../lib/api.js';

export default function ServiceCatalogPage() {
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    api.get('/categories')
      .then((response) => {
        if (mounted) setCategories(Array.isArray(response.data?.categories) ? response.data.categories : []);
      })
      .catch(() => {
        if (mounted) setError('Categories are temporarily unavailable.');
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const requestedCategory = new URLSearchParams(location.search).get('category') || '';
    if (!requestedCategory) {
      setCategoryId('');
      return;
    }
    if (categories.some((category) => category.categoryId === requestedCategory)) {
      setCategoryId(requestedCategory);
    } else if (categories.length > 0) {
      setCategoryId('');
    }
  }, [categories, location.search]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    api.get('/services', { params: categoryId ? { categoryId } : {} })
      .then((response) => {
        if (mounted) setServices(Array.isArray(response.data?.services) ? response.data.services : []);
      })
      .catch(() => {
        if (mounted) setError('Services are temporarily unavailable.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [categoryId]);

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return services;
    return services.filter((service) =>
      [service.title, service.description, service.categoryName, service.city, service.provider?.fullName]
        .some((value) => String(value || '').toLowerCase().includes(query))
    );
  }, [search, services]);

  return (
    <MainLayout>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Sahulat services</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Browse available services</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">Listings shown here are active offers from verified providers.</p>
        </div>

        <div className="mb-7 grid gap-3 sm:grid-cols-[minmax(0,1fr)_16rem]">
          <label className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <span className="sr-only">Search services</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search services, category or city"
              className="min-h-12 w-full rounded-2xl border border-white/10 bg-[#0B120F] pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-300/40"
            />
          </label>
          <label>
            <span className="sr-only">Filter by category</span>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="min-h-12 w-full rounded-2xl border border-white/10 bg-[#0B120F] px-4 text-sm text-white outline-none focus:border-emerald-300/40"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>{category.name}</option>
              ))}
            </select>
          </label>
        </div>

        {error && <p role="alert" className="mb-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.07] p-4 text-sm text-rose-200">{error}</p>}
        {loading ? (
          <p className="py-12 text-center text-sm text-slate-400">Loading available services…</p>
        ) : filteredServices.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => <CatalogServiceCard key={service.serviceId} service={service} />)}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/10 bg-[#0B120F] px-5 py-12 text-center">
            <p className="text-lg font-semibold text-white">No services available</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              {search || categoryId
                ? 'Try another search or category.'
                : 'Verified providers have not listed active services yet.'}
            </p>
            {(search || categoryId) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategoryId('');
                }}
                className="mt-5 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-bold text-[#04120B]"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
        <Link to="/" className="mt-8 inline-flex text-sm font-semibold text-emerald-200 hover:text-white">Back to home</Link>
      </section>
    </MainLayout>
  );
}
