import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Check, Clock3, Eye, LoaderCircle, MapPin, Phone, RefreshCw, ShieldCheck, X } from 'lucide-react';
import MainLayout from '../components/MainLayout.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';

const PROVIDER_TABS = [
  { label: 'Pending', status: 'pending' },
  { label: 'Verified', status: 'verified' },
  { label: 'Rejected', status: 'rejected' },
];

function getErrorMessage(error, fallback) {
  return error?.response?.data?.error || error?.response?.data?.message || fallback;
}

function ProviderSummary({ application }) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-semibold text-white">{application.fullName || 'Provider'}</h3>
        <p className="mt-1 break-all text-sm text-slate-400">{application.email || 'No email provided'}</p>
      </div>
      <dl className="grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <dd>{application.phone || 'No phone provided'}</dd>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <dd>{application.city || 'City not provided'}</dd>
        </div>
      </dl>
      {application.serviceCities?.length > 0 && (
        <p className="text-sm text-slate-400">
          Service cities: <span className="text-slate-200">{application.serviceCities.join(', ')}</span>
        </p>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [busyAction, setBusyAction] = useState('');
  const [loadError, setLoadError] = useState('');
  const [activeTab, setActiveTab] = useState('pending');
  const [documents, setDocuments] = useState([]);
  const [documentBusy, setDocumentBusy] = useState('');
  const [documentPreviewUrl, setDocumentPreviewUrl] = useState('');

  const loadProviders = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await api.get('/admin/providers', { params: { status: activeTab } });
      const nextProviders = response.data?.providers;
      if (!Array.isArray(nextProviders)) {
        throw new Error('The server returned an invalid provider list.');
      }
      setApplications(nextProviders);
      setSelectedApplication((current) =>
        current
          ? nextProviders.find((item) => item.providerId === current.providerId) || null
          : null
      );
    } catch (error) {
      const message = getErrorMessage(error, 'Could not load providers.');
      setLoadError(message);
      showToast({ title: 'Unable to load providers', description: message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [activeTab, showToast]);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  const openApplication = async (providerId) => {
    setLoadingDetails(true);
    setLoadError('');
    try {
      const [response, documentResponse] = await Promise.all([
        api.get(`/admin/providers/${providerId}`),
        api.get(`/admin/providers/${providerId}/documents`),
      ]);
      setSelectedApplication(response.data?.application || null);
      setDocuments(Array.isArray(documentResponse.data?.documents) ? documentResponse.data.documents : []);
    } catch (error) {
      const message = getErrorMessage(error, 'Could not load provider details.');
      setLoadError(message);
      showToast({ title: 'Unable to load provider', description: message, variant: 'error' });
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => () => {
    if (documentPreviewUrl) URL.revokeObjectURL(documentPreviewUrl);
  }, [documentPreviewUrl]);

  const openDocument = async (document) => {
    if (!selectedApplication || documentBusy) return;
    setDocumentBusy(document.documentId);
    try {
      const response = await api.get(
        `/admin/providers/${selectedApplication.providerId}/documents/${document.documentId}/content`,
        { responseType: 'blob' }
      );
      if (documentPreviewUrl) URL.revokeObjectURL(documentPreviewUrl);
      const url = URL.createObjectURL(response.data);
      setDocumentPreviewUrl(url);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      const message = getErrorMessage(error, 'Could not securely open this document.');
      showToast({ title: 'Document unavailable', description: message, variant: 'error' });
    } finally {
      setDocumentBusy('');
    }
  };

  const reviewDocument = async (document, status) => {
    if (!selectedApplication || documentBusy) return;
    setDocumentBusy(document.documentId);
    try {
      const response = await api.patch(
        `/admin/providers/${selectedApplication.providerId}/documents/${document.documentId}/review`,
        { status }
      );
      setDocuments((current) =>
        current.map((item) =>
          item.documentId === document.documentId ? response.data.document : item
        )
      );
      showToast({
        title: `Document ${status}`,
        description: `${document.documentType.replace('cnic_', 'CNIC ').replace('_', ' ')} was ${status}.`,
        variant: status === 'accepted' ? 'success' : 'error',
      });
    } catch (error) {
      const message = getErrorMessage(error, 'Could not review this document.');
      showToast({ title: 'Document review failed', description: message, variant: 'error' });
    } finally {
      setDocumentBusy('');
    }
  };

  const reviewApplication = async (decision) => {
    if (!selectedApplication || busyAction) return;
    const isApproval = decision === 'approve';
    const prompt = isApproval
      ? `Approve ${selectedApplication.fullName} as a verified provider?`
      : `Reject the application from ${selectedApplication.fullName}?`;
    if (!window.confirm(prompt)) return;

    setBusyAction(decision);
    try {
      await api.patch(`/admin/providers/${selectedApplication.providerId}/${decision}`, {});
      showToast({
        title: isApproval ? 'Provider approved' : 'Application rejected',
        description: isApproval
          ? `${selectedApplication.fullName} is now verified.`
          : `${selectedApplication.fullName}'s application was rejected.`,
        variant: 'success',
      });
      setSelectedApplication(null);
      await loadProviders();
    } catch (error) {
      const message = getErrorMessage(error, 'Could not update this provider application.');
      showToast({ title: 'Review action failed', description: message, variant: 'error' });
    } finally {
      setBusyAction('');
    }
  };

  const latestDocumentStatusByType = {};
  for (const document of documents) {
    if (!latestDocumentStatusByType[document.documentType]) {
      latestDocumentStatusByType[document.documentType] = document.status;
    }
  }
  const cnicDocumentsAccepted =
    latestDocumentStatusByType.cnic_front === 'accepted' &&
    latestDocumentStatusByType.cnic_back === 'accepted';

  return (
    <MainLayout>
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Administration</p>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Provider applications</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Review pending provider profiles before granting verified provider access.
            </p>
          </div>
          <button
            type="button"
            onClick={loadProviders}
            disabled={loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.08] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh list
          </button>
        </div>

        <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Provider status">
          {PROVIDER_TABS.map((tab) => (
            <button
              key={tab.status}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.status}
              onClick={() => {
                setSelectedApplication(null);
                setActiveTab(tab.status);
              }}
              className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition ${
                activeTab === tab.status
                  ? 'border-emerald-300/30 bg-emerald-300/10 text-emerald-200'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section aria-labelledby="pending-applications-title" className="rounded-3xl border border-white/10 bg-[#0B120F] p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 id="pending-applications-title" className="text-lg font-semibold text-white">
                {PROVIDER_TABS.find((tab) => tab.status === activeTab)?.label} providers
              </h2>
              <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-200">
                {applications.length} {activeTab}
              </span>
            </div>

            {loadError && (
              <div role="alert" className="mb-4 rounded-xl border border-rose-300/20 bg-rose-300/[0.07] p-3 text-sm text-rose-200">
                {loadError}
              </div>
            )}

            {loading ? (
              <div className="flex min-h-36 items-center justify-center gap-2 text-sm text-slate-400">
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                Loading applications…
              </div>
            ) : applications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center">
                <ShieldCheck className="mx-auto mb-3 h-7 w-7 text-emerald-300" aria-hidden="true" />
                <p className="font-medium text-slate-200">No providers found</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {applications.map((application) => (
                  <li key={application.providerId}>
                    <button
                      type="button"
                      onClick={() => openApplication(application.providerId)}
                      aria-current={selectedApplication?.providerId === application.providerId ? 'true' : undefined}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selectedApplication?.providerId === application.providerId
                          ? 'border-emerald-300/40 bg-emerald-300/[0.08]'
                          : 'border-white/[0.08] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]'
                      }`}
                    >
                      <ProviderSummary application={application} />
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Review application
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="review-provider-title" className="min-h-72 rounded-3xl border border-white/10 bg-[#0B120F] p-5 sm:p-6">
            <h2 id="review-provider-title" className="mb-5 text-lg font-semibold text-white">Provider review</h2>
            {loadingDetails ? (
              <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-400">
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                Loading provider details…
              </div>
            ) : selectedApplication ? (
              <div className="space-y-6">
                <ProviderSummary application={selectedApplication} />
                <dl className="grid gap-3 border-t border-white/[0.08] pt-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Current status</dt>
                    <dd className="mt-1 capitalize text-amber-200">{selectedApplication.verificationStatus}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Applied</dt>
                    <dd className="mt-1 text-slate-200">
                      {selectedApplication.submittedAt
                        ? new Date(selectedApplication.submittedAt).toLocaleDateString()
                        : 'Date unavailable'}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium text-slate-500">Available profile information</dt>
                    <dd className="mt-1 text-slate-300">
                      {selectedApplication.avatarUrl ? 'Profile photo provided' : 'No profile photo provided'}
                    </dd>
                  </div>
                </dl>
                <div className="border-t border-white/[0.08] pt-5">
                  <h3 className="mb-3 text-sm font-semibold text-white">CNIC documents</h3>
                  {documents.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-white/10 px-4 py-5 text-sm text-slate-400">
                      No CNIC documents submitted.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {documents.map((document) => (
                        <li key={document.documentId} className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold capitalize text-slate-200">
                                {document.documentType.replace('cnic_', 'CNIC ')}
                              </p>
                              <p className="mt-1 break-all text-xs text-slate-500">{document.originalName}</p>
                            </div>
                            <span className={`rounded-md px-2 py-1 text-xs font-bold capitalize ${
                              document.status === 'accepted'
                                ? 'bg-emerald-300/10 text-emerald-200'
                                : document.status === 'rejected'
                                  ? 'bg-rose-300/10 text-rose-200'
                                  : 'bg-amber-300/10 text-amber-200'
                            }`}>
                              {document.status}
                            </span>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => openDocument(document)}
                              disabled={Boolean(documentBusy)}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs font-semibold text-slate-200 disabled:opacity-50"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" /> View securely
                            </button>
                            <button
                              type="button"
                              onClick={() => reviewDocument(document, 'accepted')}
                              disabled={Boolean(documentBusy)}
                              className="min-h-9 rounded-lg bg-emerald-400 px-3 text-xs font-bold text-[#04120B] disabled:opacity-50"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => reviewDocument(document, 'rejected')}
                              disabled={Boolean(documentBusy)}
                              className="min-h-9 rounded-lg border border-rose-300/20 px-3 text-xs font-semibold text-rose-200 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {activeTab === 'pending' && selectedApplication.verificationStatus === 'pending' && (
                  <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => reviewApplication('approve')}
                    disabled={Boolean(busyAction) || !cnicDocumentsAccepted}
                    title={cnicDocumentsAccepted ? undefined : 'Accept both latest CNIC documents before approval'}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 text-sm font-bold text-[#04120B] transition hover:bg-emerald-300 disabled:opacity-50"
                  >
                    {busyAction === 'approve' ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
                    Approve provider
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewApplication('reject')}
                    disabled={Boolean(busyAction)}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] px-4 text-sm font-semibold text-rose-200 transition hover:bg-rose-300/[0.12] disabled:opacity-50"
                  >
                    {busyAction === 'reject' ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                    Reject application
                  </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 px-5 text-center">
                <ArrowLeft className="mb-3 h-5 w-5 text-emerald-300" aria-hidden="true" />
                <p className="font-medium text-slate-200">Choose an application to review</p>
                <p className="mt-1 text-sm text-slate-500">Provider details and review actions will appear here.</p>
              </div>
            )}
          </section>
        </div>
      </section>
    </MainLayout>
  );
}
