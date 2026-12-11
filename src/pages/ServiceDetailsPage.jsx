import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import MainLayout from '../components/MainLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import {
  addPktCalendarDays,
  formatPktTime,
  getPktDateString,
  pktDateRangeUtc,
} from '../lib/availabilityTime.js';

function createIdempotencyKey() {
  if (typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export default function ServiceDetailsPage() {
  const { serviceId } = useParams();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const idempotencyKeyRef = useRef(null);
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(getPktDateString());
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slotsRefresh, setSlotsRefresh] = useState(0);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    setService(null);
    setSlots([]);
    setSlotsLoading(false);
    setSlotsError('');
    setSelectedSlot(null);
    idempotencyKeyRef.current = null;
    api.get(`/services/${serviceId}`)
      .then((response) => {
        if (mounted) setService(response.data?.service || null);
      })
      .catch(() => {
        if (mounted) setError('This service is unavailable or has been deactivated.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [serviceId]);

  useEffect(() => {
    if (!service) {
      setSlotsLoading(false);
      return undefined;
    }
    if (!service.providerId) {
      setSlotsError('Provider availability is unavailable for this service.');
      setSlotsLoading(false);
      return undefined;
    }
    let active = true;
    const range = pktDateRangeUtc(selectedDate);
    setSlots([]);
    setSlotsError('');
    setSlotsLoading(true);
    setSelectedSlot(null);
    setBookingError('');
    setBookingSuccess('');
    idempotencyKeyRef.current = null;
    api.get(`/providers/${service.providerId}/availability`, {
      params: {
        serviceId,
        from: range.from,
        to: range.to,
      },
    })
      .then((response) => {
        if (!Array.isArray(response.data?.slots)) {
          throw new Error('The availability response did not contain booking slots.');
        }
        if (active) setSlots(response.data.slots);
      })
      .catch((requestError) => {
        if (active) {
          setSlotsError(
            requestError?.response?.data?.error ||
              requestError?.response?.data?.message ||
              requestError?.message ||
              'Could not load available booking times.'
          );
        }
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [service, serviceId, selectedDate, slotsRefresh]);

  const submitBooking = async () => {
    if (!isAuthenticated) return;
    if (user?.role !== 'customer') {
      setBookingError('Only customer accounts can book a service.');
      return;
    }
    if (!selectedSlot) {
      setBookingError('Choose an available time before continuing.');
      return;
    }

    setBookingBusy(true);
    setBookingError('');
    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = createIdempotencyKey();
      }
      await api.post(
        '/bookings',
        { serviceId, startAt: selectedSlot.startAt },
        { headers: { 'Idempotency-Key': idempotencyKeyRef.current } }
      );
      setBookingSuccess('Booking request sent. You can track its status in My bookings.');
      setSelectedSlot(null);
      idempotencyKeyRef.current = null;
      setSlotsRefresh((current) => current + 1);
    } catch (requestError) {
      setBookingError(
        requestError?.response?.data?.error ||
          requestError?.response?.data?.message ||
          'Could not create the booking. Please try again.'
      );
    } finally {
      setBookingBusy(false);
    }
  };

  const today = getPktDateString();

  return (
    <MainLayout>
      <section className="mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        <Link to="/services" className="text-sm font-semibold text-emerald-200 hover:text-white">← Browse services</Link>
        {loading ? (
          <p className="py-16 text-center text-sm text-slate-400">Loading service details…</p>
        ) : error || !service ? (
          <div role="alert" className="mt-6 rounded-3xl border border-dashed border-white/10 bg-[#0B120F] p-8 text-center">
            <p className="text-lg font-semibold text-white">Service not found</p>
            <p className="mt-2 text-sm text-slate-400">{error || 'This listing is not available.'}</p>
          </div>
        ) : (
          <>
            <article className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-[#0B120F]">
              {service.imageUrl && <img src={service.imageUrl} alt="" className="max-h-[28rem] w-full bg-[#101A14] object-cover" />}
              <div className="space-y-5 p-6 sm:p-8">
                <p className="text-sm font-semibold text-emerald-200">{service.category?.name || service.categoryName}</p>
                <h1 className="text-3xl font-semibold tracking-tight text-white">{service.title}</h1>
                <p className="whitespace-pre-line text-sm leading-7 text-slate-300">{service.description}</p>
                <p className="inline-flex items-center gap-2 text-sm text-slate-400">
                  <MapPin className="h-4 w-4 text-emerald-300" aria-hidden="true" /> {service.city}
                </p>
                <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
                  <p className="text-2xl font-bold text-white">
                    PKR {service.pricePKR.toLocaleString('en-PK')}
                    <span className="ml-2 text-sm font-medium text-slate-400">
                      {service.pricingType === 'hourly' ? 'per hour' : 'fixed price'}
                    </span>
                  </p>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Verified provider</p>
                    <p className="mt-1 font-semibold text-slate-200">{service.provider?.fullName}</p>
                    <p className="text-xs text-slate-400">{service.provider?.city}</p>
                  </div>
                </div>
              </div>
            </article>

            <section className="mt-5 rounded-3xl border border-white/10 bg-[#0B120F] p-5 sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">Book now</p>
                  <h2 className="mt-2 text-xl font-semibold text-white">Choose an available time</h2>
                  <p className="mt-1 text-sm text-slate-400">All dates and times are shown in Pakistan time (PKT).</p>
                </div>
                <label className="grid gap-1.5 text-xs font-medium text-slate-400">
                  Service date (PKT)
                  <input
                    type="date"
                    value={selectedDate}
                    min={today}
                    max={addPktCalendarDays(today, 13)}
                    disabled={bookingBusy}
                    onChange={(event) => {
                      if (event.target.value) setSelectedDate(event.target.value);
                      setSelectedSlot(null);
                      idempotencyKeyRef.current = null;
                      setBookingError('');
                    }}
                    className="min-h-11 rounded-xl border border-white/10 bg-[#101A14] px-3 text-sm text-white outline-none focus:border-emerald-300/50"
                  />
                </label>
              </div>

              {slotsLoading ? (
                <p className="py-8 text-center text-sm text-slate-400">Loading available times…</p>
              ) : slotsError ? (
                <p role="alert" className="mt-5 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm text-amber-100">
                  {slotsError}
                </p>
              ) : slots.length === 0 ? (
                <p className="mt-5 rounded-xl border border-dashed border-white/10 p-5 text-sm text-slate-400">
                  No available times for this date. Try another date or check back later.
                </p>
              ) : (
                <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {slots.map((slot) => {
                    const selected = selectedSlot?.startAt === slot.startAt;
                    return (
                      <button
                        key={slot.startAt}
                        type="button"
                        disabled={bookingBusy}
                        aria-pressed={selected}
                        onClick={() => {
                          if (selectedSlot?.startAt !== slot.startAt) {
                            idempotencyKeyRef.current = null;
                          }
                          setSelectedSlot(slot);
                          setBookingError('');
                          setBookingSuccess('');
                        }}
                        className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                          selected
                            ? 'border-emerald-300 bg-emerald-300/10 text-emerald-100'
                            : 'border-white/10 text-slate-200 hover:border-emerald-300/40 hover:bg-white/[0.03]'
                        }`}
                      >
                        {formatPktTime(slot.startAt)}–{formatPktTime(slot.endAt)} PKT
                      </button>
                    );
                  })}
                </div>
              )}

              {bookingError && <p role="alert" className="mt-4 text-sm text-rose-200">{bookingError}</p>}
              {bookingSuccess && (
                <p role="status" className="mt-4 text-sm text-emerald-200">
                  {bookingSuccess} <Link to="/bookings" className="font-semibold underline">View bookings</Link>
                </p>
              )}
              {user?.role === 'customer' ? (
                <button
                  type="button"
                  onClick={submitBooking}
                  disabled={!selectedSlot || slotsLoading || bookingBusy}
                  className="mt-5 min-h-11 rounded-full bg-emerald-400 px-5 text-sm font-bold text-[#07120C] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {bookingBusy ? 'Requesting…' : 'Confirm booking'}
                </button>
              ) : isAuthenticated ? (
                <p className="mt-5 text-sm text-slate-400">A customer account is required to book this service.</p>
              ) : (
                <Link
                  to="/login"
                  state={{ from: location.pathname + location.search }}
                  className="mt-5 inline-flex min-h-11 items-center rounded-full bg-emerald-400 px-5 text-sm font-bold text-[#07120C] transition hover:bg-emerald-300"
                >
                  Sign in to book
                </Link>
              )}
            </section>
          </>
        )}
      </section>
    </MainLayout>
  );
}
