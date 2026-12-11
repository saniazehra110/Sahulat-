import { useCallback, useEffect, useState } from 'react';
import { LoaderCircle, Pencil, Plus, X } from 'lucide-react';
import MainLayout from '../components/MainLayout.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';

const EMPTY_FORM = { name: '', description: '', imageUrl: '' };

function getErrorMessage(error, fallback) {
  return error?.response?.data?.error || error?.response?.data?.message || fallback;
}

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await api.get('/admin/categories');
      setCategories(Array.isArray(response.data?.categories) ? response.data.categories : []);
    } catch (error) {
      const message = getErrorMessage(error, 'Could not load service categories.');
      setLoadError(message);
      showToast({ title: 'Unable to load categories', description: message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId('');
  };

  const submitCategory = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.patch(`/admin/categories/${editingId}`, form);
        showToast({ title: 'Category updated', variant: 'success' });
      } else {
        await api.post('/admin/categories', form);
        showToast({ title: 'Category created', variant: 'success' });
      }
      resetForm();
      await loadCategories();
    } catch (error) {
      showToast({ title: 'Could not save category', description: getErrorMessage(error, 'Please review the category details.'), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const toggleCategory = async (category) => {
    try {
      await api.patch(`/admin/categories/${category.categoryId}`, { isActive: !category.isActive });
      await loadCategories();
    } catch (error) {
      showToast({ title: 'Could not update category status', description: getErrorMessage(error, 'Please try again.'), variant: 'error' });
    }
  };

  return (
    <MainLayout>
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Administration</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Service categories</h1>
          <p className="mt-2 text-sm text-slate-400">Create and maintain categories available to providers and customers.</p>
        </div>

        <form onSubmit={submitCategory} className="mb-8 grid gap-4 rounded-3xl border border-white/10 bg-[#0B120F] p-5 sm:grid-cols-2 sm:p-7">
          <h2 className="text-lg font-semibold text-white sm:col-span-2">{editingId ? 'Edit category' : 'Create category'}</h2>
          <label className="grid gap-2 text-sm text-slate-300">
            Name
            <input required maxLength={80} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="min-h-11 rounded-xl border border-white/10 bg-[#080D0A] px-3 text-white" />
          </label>
          <label className="grid gap-2 text-sm text-slate-300">
            Image URL (optional)
            <input type="url" maxLength={2048} value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} className="min-h-11 rounded-xl border border-white/10 bg-[#080D0A] px-3 text-white" />
          </label>
          <label className="grid gap-2 text-sm text-slate-300 sm:col-span-2">
            Description
            <textarea maxLength={500} rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-xl border border-white/10 bg-[#080D0A] p-3 text-white" />
          </label>
          <div className="flex gap-3 sm:col-span-2">
            <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-[#04120B] disabled:opacity-50">
              {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
              {editingId ? 'Save changes' : 'Create category'}
            </button>
            {editingId && <button type="button" onClick={resetForm} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-semibold text-slate-200"><X className="h-4 w-4" aria-hidden="true" /> Cancel</button>}
          </div>
        </form>

        <section aria-labelledby="category-list-heading">
          <h2 id="category-list-heading" className="mb-4 text-lg font-semibold text-white">Existing categories</h2>
          {loadError && <p role="alert" className="mb-4 rounded-xl border border-rose-300/20 bg-rose-300/[0.07] p-4 text-sm text-rose-200">{loadError}</p>}
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">Loading categories…</p>
          ) : categories.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">No categories have been created yet.</p>
          ) : (
            <ul className="space-y-3">
              {categories.map((category) => (
                <li key={category.categoryId} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0B120F] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-white">{category.name}</p>
                    <p className="mt-1 text-sm text-slate-400">{category.description || 'No description'}</p>
                    <p className="mt-1 text-xs text-slate-500">{category.isActive ? 'Active' : 'Inactive'}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setEditingId(category.categoryId); setForm({ name: category.name, description: category.description, imageUrl: category.imageUrl }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-200"><Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit</button>
                    <button type="button" onClick={() => toggleCategory(category)} className="min-h-10 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-200">{category.isActive ? 'Deactivate' : 'Activate'}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </MainLayout>
  );
}
