import { useCallback, useEffect, useState } from 'react';
import MainLayout from '../components/MainLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';
import { formatPktDateTime } from '../lib/availabilityTime.js';

function getErrorMessage(error, fallback) {
  return error?.response?.data?.error || error?.response?.data?.message || fallback;
}

function formatPrice(value) {
  return Number(value).toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function BookingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busyBookingId, setBusyBookingId] = useState('');

  const loadBookings = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setLoadError('');
    try {
      const response = await api.get('/bookings', { params: { limit: 100 } });
      if (!Array.isArray(response.data?.bookings)) {
        throw new Error('The bookings response was invalid.');
      }
      setBookings(response.data.bookings);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Could not load bookings.'));
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const performAction = async (booking, action) => {
    if (action === 'pay' && !window.confirm('Use your demo wallet balance to pay for this booking?')) {
      return;
    }
    if (action === 'cancel' && !window.confirm('Cancel this booking?')) {
      return;
    }

    setBusyBookingId(booking.bookingId);
    const url = `/bookings/${booking.bookingId}/${action}`;
    try {
      if (action === 'pay') {
        await api.post(url);
      } else {
        await api.patch(url);
      }
      showToast({
        title:
          action === 'accept' ? 'Booking accepted'
            : action === 'reject' ? 'Booking declined'
              : action === 'pay' ? 'Demo wallet payment held'
                : action === 'complete' ? 'Booking completed'
                  : 'Booking cancelled',
        variant: 'success',
      });
      await loadBookings(false);
    } catch (error) {
      showToast({
        title: 'Booking action failed',
        description: getErrorMessage(error, 'The booking could not be updated.'),
        variant: 'error',
      });
      await loadBookings(false);
    } finally {
      setBusyBookingId('');
    }
  };

  const isProvider = user?.role === 'provider';
  const now = Date.now();

  return (
    <MainLayout>
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
            {isProvider ? 'Provider tools' : 'Your account'}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            {isProvider ? 'Booking requests' : 'My bookings'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Booking dates and times are shown in Pakistan time (PKT).
          </p>
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-slate-400">Loading bookings…</p>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-5 text-sm text-amber-100">
            {loadError}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/10 bg-[#0B120F] p-8 text-center">
            <h2 className="font-semibold text-white">No bookings yet</h2>
            <p className="mt-2 text-sm text-slate-400">
              {isProvider
                ? 'New customer requests will appear here.'
                : 'When you book a service, its status and next steps will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const startsAt = new Date(booking.startAt).getTime();
              const endsAt = new Date(booking.endAt).getTime();
              const requestExpired =
                booking.status === 'expired' ||
                (booking.status === 'requested' &&
                  booking.expiresAt &&
                  new Date(booking.expiresAt).getTime() <= now);
              const canAccept =
                isProvider &&
                booking.status === 'requested' &&
                !requestExpired &&
                startsAt > now;
              const canReject =
                isProvider &&
                booking.status === 'requested' &&
                !requestExpired;
              const canPay =
                !isProvider &&
                booking.status === 'accepted' &&
                booking.paymentStatus === 'unpaid' &&
                startsAt > now;
              const canComplete =
                isProvider &&
                booking.status === 'accepted' &&
                booking.paymentStatus === 'held' &&
                endsAt <= now;
              const canCancel =
                ['requested', 'accepted'].includes(booking.status) &&
                !(booking.paymentStatus === 'held' && startsAt <= now);
              const isBusy = busyBookingId === booking.bookingId;

              return (
                <article key={booking.bookingId} className="rounded-3xl border border-white/10 bg-[#0B120F] p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                        {booking.status.replace(/_/g, ' ')}
                        {requestExpired && booking.status === 'requested' ? ' · expired' : ''}
                      </p>
                      <h2 className="mt-2 text-lg font-semibold text-white">{booking.serviceTitle}</h2>
                      <p className="mt-1 text-sm text-slate-300">
                        {formatPktDateTime(booking.startAt)}–{formatPktDateTime(booking.endAt)} PKT
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-semibold text-white">PKR {formatPrice(booking.amountPKR)}</p>
                      <p className="mt-1 text-xs capitalize text-slate-400">
                        Payment: {booking.paymentStatus.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>

                  {canPay && (
                    <p className="mt-4 rounded-xl border border-sky-300/15 bg-sky-300/[0.05] p-3 text-xs leading-5 text-sky-100/80">
                      This uses demo wallet funds only; no external payment gateway is involved.
                    </p>
                  )}
                  {requestExpired && (
                    <p className="mt-4 text-sm text-amber-200">This request expired and can no longer be accepted or rejected.</p>
                  )}

                  {(canAccept || canReject || canPay || canComplete || canCancel) && (
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                      {canAccept && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => performAction(booking, 'accept')}
                          className="min-h-10 rounded-full bg-emerald-400 px-4 text-sm font-bold text-[#07120C] disabled:opacity-60"
                        >
                          Accept
                        </button>
                      )}
                      {canReject && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => performAction(booking, 'reject')}
                          className="min-h-10 rounded-full border border-rose-300/20 px-4 text-sm font-semibold text-rose-200 disabled:opacity-60"
                        >
                          Reject
                        </button>
                      )}
                      {canPay && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => performAction(booking, 'pay')}
                          className="min-h-10 rounded-full bg-sky-300 px-4 text-sm font-bold text-[#07120C] disabled:opacity-60"
                        >
                          Pay from demo wallet
                        </button>
                      )}
                      {canComplete && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => performAction(booking, 'complete')}
                          className="min-h-10 rounded-full bg-emerald-400 px-4 text-sm font-bold text-[#07120C] disabled:opacity-60"
                        >
                          Mark complete
                        </button>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => performAction(booking, 'cancel')}
                          className="min-h-10 rounded-full border border-white/15 px-4 text-sm font-semibold text-slate-200 disabled:opacity-60"
                        >
                          Cancel booking
                        </button>
                      )}
                      {isBusy && <span className="self-center text-xs text-slate-400">Updating…</span>}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </MainLayout>
  );
}
