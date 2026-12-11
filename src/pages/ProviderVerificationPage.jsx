import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, BadgeCheck, LoaderCircle, Upload, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';

function getErrorMessage(error, fallback) {
  return error?.response?.data?.error || error?.response?.data?.message || fallback;
}

export default function ProviderVerificationPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [documents, setDocuments] = useState([]);
  const [cnicFront, setCnicFront] = useState(null);
  const [cnicBack, setCnicBack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/provider/documents');
      setDocuments(Array.isArray(response.data?.documents) ? response.data.documents : []);
    } catch (error) {
      showToast({
        title: 'Could not load CNIC history',
        description: getErrorMessage(error, 'Document history is unavailable.'),
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const submitDocuments = async (event) => {
    event.preventDefault();
    if (!cnicFront || !cnicBack) {
      showToast({ title: 'Both documents required', description: 'Select CNIC front and back.', variant: 'error' });
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append('cnicFront', cnicFront);
      form.append('cnicBack', cnicBack);
      await api.post('/provider/documents', form);
      setCnicFront(null);
      setCnicBack(null);
      showToast({
        title: 'CNIC documents submitted',
        description: 'Both documents are pending administrator review.',
        variant: 'success',
      });
      await loadDocuments();
    } catch (error) {
      showToast({
        title: 'Upload failed',
        description: getErrorMessage(error, 'Could not submit the CNIC documents.'),
        variant: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <AuthLayout>
      <main className="mx-auto max-w-4xl space-y-6">
        <Link to="/account" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-700">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to account
        </Link>
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Provider verification</p>
              <h1 className="mt-1 text-2xl font-bold text-slate-950">CNIC documents</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">Upload clear JPEG, PNG or PDF copies. Maximum 5 MB per document.</p>
            </div>
          </div>

          {user?.role !== 'provider' ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">Only providers can submit CNIC documents.</p>
          ) : (
            <form onSubmit={submitDocuments} className="grid gap-4 sm:grid-cols-2">
              {[
                { label: 'CNIC front', state: cnicFront, setState: setCnicFront, accept: 'image/jpeg,image/png,application/pdf' },
                { label: 'CNIC back', state: cnicBack, setState: setCnicBack, accept: 'image/jpeg,image/png,application/pdf' },
              ].map((field) => (
                <label key={field.label} className="block rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                  <span className="mb-3 block text-sm font-semibold text-slate-800">{field.label}</span>
                  <input
                    type="file"
                    accept={field.accept}
                    onChange={(event) => field.setState(event.target.files?.[0] || null)}
                    className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
                  />
                  {field.state && <span className="mt-2 block break-all text-xs text-slate-500">{field.state.name}</span>}
                </label>
              ))}
              <button type="submit" disabled={uploading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white sm:col-span-2 disabled:opacity-60">
                {uploading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
                {uploading ? 'Uploading securely…' : 'Submit both documents'}
              </button>
            </form>
          )}

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h2 className="mb-3 text-sm font-bold text-slate-900">Submission history</h2>
            {loading ? (
              <p className="text-sm text-slate-500">Loading document status…</p>
            ) : documents.length === 0 ? (
              <p className="text-sm text-slate-500">No CNIC documents submitted yet.</p>
            ) : (
              <ul className="space-y-2">
                {documents.map((document) => (
                  <li key={document.documentId} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold capitalize text-slate-800">{document.documentType.replace('cnic_', 'CNIC ')}</p>
                      <p className="truncate text-xs text-slate-500">{document.originalName}</p>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-bold capitalize ${document.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' : document.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                      {document.status === 'accepted' && <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                      {document.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </AuthLayout>
  );
}
