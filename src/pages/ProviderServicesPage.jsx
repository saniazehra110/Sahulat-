import { useCallback, useEffect, useState } from 'react';
import { LoaderCircle, Pencil, Plus, X } from 'lucide-react';
import MainLayout from '../components/MainLayout.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';

const EMPTY_FORM = {
  title: '',
  description: '',
  categoryId: '',
  pricePKR: '',
  pricingType: 'fixed',
  imageUrl: '',
};

function getErrorMessage(error, fallback) {
  return error?.response?.data?.error || error?.response?.data?.message || fallback;
}

export default function ProviderServicesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [categoryResponse, serviceResponse] = await Promise.all([
        api.get('/categories'),
        api.get('/provider/services'),
      ]);
      setCategories(Array.isArray(categoryResponse.data?.categories) ? categoryResponse.data.categories : []);
      setServices(Array.isArray(serviceResponse.data?.services) ? serviceResponse.data.services : []);
    } catch (error) {
      setLoadError(
        error?.response?.status === 403
          ? 'Your provider account must be verified before you can manage services.'
          : getErrorMessage(error, 'Could not load your services.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId('');
  };

  const startEditing = (service) => {
    setForm({
      title: service.title,
      description: service.description,
      categoryId: service.categoryId,
      pricePKR: String(service.pricePKR),
      pricingType: service.pricingType,
      imageUrl: service.imageUrl,
    });
    setEditingId(service.serviceId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitService = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        pricePKR: Number(form.pricePKR),
      };
      if (editingId) {
        await api.patch(`/provider/services/${editingId}`, payload);
        showToast({ title: 'Service updated', variant: 'success' });
      } else {
        await api.post('/provider/services', payload);
        showToast({ title: 'Service added', variant: 'success' });
      }
      resetForm();
      await loadData();
    } catch (error) {
      showToast({ title: 'Could not save service', description: getErrorMessage(error, 'Please review the service details.'), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const toggleService = async (service) => {
    try {
      await api.patch(`/provider/services/${service.serviceId}/status`, { isActive: !service.isActive });
      await loadData();
    } catch (error) {
      showToast({ title: 'Could not update service status', description: getErrorMessage(error, 'Please try again.'), variant: 'error' });
    }
  };

  return (
    <MainLayout>
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Provider tools</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Your services</h1>
          <p className="mt-2 text-sm text-slate-400">Add and manage the services customers can browse.</p>
        </div>

        {loadError ? (
          <div role="alert" className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-5 text-sm text-amber-100">{loadError}</div>
        ) : (
          <>
            <form onSubmit={submitService} className="mb-8 grid gap-4 rounded-3xl border border-white/10 bg-[#0B120F] p-5 sm:grid-cols-2 sm:p-7">
              <h2 className="text-lg font-semibold text-white sm:col-span-2">{editingId ? 'Edit service' : 'Add a service'}</h2>
              <label className="grid gap-2 text-sm text-slate-300">
                Service title
                <input required maxLength={140} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="min-h-11 rounded-xl border border-white/10 bg-[#080D0A] px-3 text-white" />
              </label>
              <label className="grid gap-2 text-sm text-slate-300">
                Category
                <select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} className="min-h-11 rounded-xl border border-white/10 bg-[#080D0A] px-3 text-white">
                  <option value="">Choose category</option>
                  {categories.map((category) => <option key={category.categoryId} value={category.categoryId}>{category.name}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm text-slate-300">
                Description
                <textarea required maxLength={2000} rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-xl border border-white/10 bg-[#080D0A] p-3 text-white" />
              </label>
              <div className="grid content-start gap-4">
                <label className="grid gap-2 text-sm text-slate-300">
                  Price (PKR)
                  <input required type="number" min="1" step="0.01" value={form.pricePKR} onChange={(event) => setForm({ ...form, pricePKR: event.target.value })} className="min-h-11 rounded-xl border border-white/10 bg-[#080D0A] px-3 text-white" />
                </label>
                <label className="grid gap-2 text-sm text-slate-300">
                  Pricing type
                  <select value={form.pricingType} onChange={(event) => setForm({ ...form, pricingType: event.target.value })} className="min-h-11 rounded-xl border border-white/10 bg-[#080D0A] px-3 text-white">
                    <option value="fixed">Fixed</option>
                    <option value="hourly">Hourly</option>
                  </select>
                </label>
              </div>
              <label className="grid gap-2 text-sm text-slate-300 sm:col-span-2">
                Service image URL (optional)
                <input type="url" maxLength={2048} value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} className="min-h-11 rounded-xl border border-white/10 bg-[#080D0A] px-3 text-white" />
              </label>
              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button type="submit" disabled={saving || categories.length === 0} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-[#04120B] disabled:opacity-50">
                  {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                  {editingId ? 'Save changes' : 'Add service'}
                </button>
                {editingId && <button type="button" onClick={resetForm} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-semibold text-slate-200"><X className="h-4 w-4" aria-hidden="true" /> Cancel edit</button>}
                {categories.length === 0 && <p className="self-center text-xs text-amber-200">No active categories are available.</p>}
              </div>
            </form>

            <section aria-labelledby="provider-service-list">
              <h2 id="provider-service-list" className="mb-4 text-lg font-semibold text-white">Your listings</h2>
              {loading ? (
                <p className="py-8 text-center text-sm text-slate-400">Loading services…</p>
              ) : services.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">You have not added any services yet.</p>
              ) : (
                <ul className="space-y-3">
                  {services.map((service) => (
                    <li key={service.serviceId} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0B120F] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-white">{service.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{service.categoryName} · PKR {service.pricePKR.toLocaleString('en-PK')} {service.pricingType === 'hourly' ? '/ hour' : 'fixed'} · {service.city}</p>
                        <p className="mt-1 text-xs text-slate-500">{service.isActive ? 'Active' : 'Inactive'}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => startEditing(service)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-200"><Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit</button>
                        <button type="button" onClick={() => toggleService(service)} className="min-h-10 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-200">{service.isActive ? 'Deactivate' : 'Activate'}</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </section>
    </MainLayout>
  );
}
