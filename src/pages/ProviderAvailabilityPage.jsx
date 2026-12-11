import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import MainLayout from '../components/MainLayout.jsx';
import { api } from '../lib/api.js';
import {
  pktWindowsToUtc,
  splitStoredAvailability,
  validatePktWindows,
  WEEKDAY_NAMES,
} from '../lib/availabilityTime.js';

const START_TIMES = Array.from({ length: 76 }, (_, index) => {
  const minutes = 5 * 60 + index * 15;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});
const END_TIMES = Array.from({ length: 76 }, (_, index) => {
  const minutes = 5 * 60 + (index + 1) * 15;
  return minutes === 24 * 60
    ? '24:00'
    : `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});

function getErrorMessage(error, fallback) {
  return error?.response?.data?.error || error?.response?.data?.message || fallback;
}

function toRows(weeklyWindows) {
  const { editableWindows, legacyWindows } = splitStoredAvailability(weeklyWindows);
  return {
    editableWindows: editableWindows.map((window, index) => ({
      ...window,
      id: `saved-${index}-${window.dayOfWeek}-${window.startTime}`,
    })),
    legacyWindows: legacyWindows.map((window, index) => ({
      ...window,
      id: `legacy-${index}-${window.utcWindow.dayOfWeek}-${window.utcWindow.startTime}`,
    })),
  };
}

function readWeeklyWindows(response) {
  const weeklyWindows = response?.data?.availability?.weeklyWindows;
  if (!Array.isArray(weeklyWindows)) {
    throw new Error('The availability response did not contain weekly windows.');
  }
  return weeklyWindows;
}

export default function ProviderAvailabilityPage() {
  const nextId = useRef(0);
  const [windows, setWindows] = useState([]);
  const [legacyWindows, setLegacyWindows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAvailability() {
      try {
        const response = await api.get('/provider/availability');
        if (!active) return;
        const loaded = toRows(readWeeklyWindows(response));
        setWindows(loaded.editableWindows);
        setLegacyWindows(loaded.legacyWindows);
      } catch (error) {
        if (active) {
          setLoadError(
            error?.response?.status === 403
              ? 'Provider verification is required before you can manage availability.'
              : getErrorMessage(error, 'Could not load provider availability.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAvailability();
    return () => {
      active = false;
    };
  }, []);

  const addWindow = () => {
    if (windows.length + legacyWindows.length >= 42) {
      setFormError('Availability can contain no more than 42 total time windows.');
      return;
    }
    nextId.current += 1;
    setWindows((current) => [
      ...current,
      {
        id: `new-${nextId.current}`,
        dayOfWeek: 1,
        startTime: '05:00',
        endTime: '06:00',
      },
    ]);
    setFormError('');
    setSavedMessage('');
  };

  const updateWindow = (id, field, value) => {
    setWindows((current) =>
      current.map((window) =>
        window.id === id
          ? {
              ...window,
              [field]: field === 'dayOfWeek' ? Number(value) : value,
            }
          : window
      )
    );
    setFormError('');
    setSavedMessage('');
  };

  const removeWindow = (id) => {
    setWindows((current) => current.filter((window) => window.id !== id));
    setFormError('');
    setSavedMessage('');
  };

  const saveAvailability = async (event) => {
    event.preventDefault();
    setSavedMessage('');
    const validationError = validatePktWindows(windows, legacyWindows);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      const weeklyWindows = [
        ...legacyWindows.map((window) => window.utcWindow),
        ...pktWindowsToUtc(windows),
      ];
      const response = await api.put('/provider/availability', { weeklyWindows });
      const saved = toRows(readWeeklyWindows(response));
      setWindows(saved.editableWindows);
      setLegacyWindows(saved.legacyWindows);
      setSavedMessage('Availability saved. Times are stored by the API in UTC.');
    } catch (error) {
      setFormError(getErrorMessage(error, 'Could not save availability. Please review the time windows.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout>
      <section className="mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Provider tools</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Booking availability</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Set weekly hours in Pakistan time (PKT). New windows must stay between 05:00 and 24:00 PKT.
          </p>
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-slate-400">Loading availability…</p>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-5 text-sm text-amber-100">
            {loadError}
          </div>
        ) : (
          <form onSubmit={saveAvailability} className="space-y-6">
            {legacyWindows.length > 0 && (
              <section className="rounded-2xl border border-amber-300/25 bg-amber-300/[0.06] p-5">
                <h2 className="font-semibold text-amber-100">Saved hours kept unchanged</h2>
                <p className="mt-2 text-sm leading-6 text-amber-100/80">
                  These existing windows are outside the editable 05:00–24:00 PKT range. They cannot be edited here and will be included unchanged if you save.
                </p>
                <ul className="mt-3 space-y-2 text-sm text-amber-50">
                  {legacyWindows.map((window) => {
                    const { pktWindow } = window;
                    const startDay = WEEKDAY_NAMES[pktWindow.dayOfWeek];
                    const endDay = WEEKDAY_NAMES[pktWindow.endDayOfWeek];
                    const endLabel =
                      pktWindow.endDayOfWeek === pktWindow.dayOfWeek
                        ? pktWindow.endTime
                        : `${endDay} ${pktWindow.endTime}`;
                    return (
                      <li key={window.id}>
                        {startDay} {pktWindow.startTime}–{endLabel} PKT
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            <section className="rounded-3xl border border-white/10 bg-[#0B120F] p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-white">Weekly time windows</h2>
                  <p className="mt-1 text-xs text-slate-400">Times use 15-minute increments and are entered in PKT.</p>
                </div>
                <button
                  type="button"
                  onClick={addWindow}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-300/10"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> Add window
                </button>
              </div>

              {windows.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/10 p-5 text-sm text-slate-400">
                  No editable windows. Add hours to make matching booking slots available.
                </p>
              ) : (
                <div className="space-y-3">
                  {windows.map((window) => (
                    <div
                      key={window.id}
                      className="grid gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:grid-cols-[1.1fr_1fr_1fr_auto] sm:items-end"
                    >
                      <label className="grid gap-1.5 text-xs font-medium text-slate-400">
                        Weekday
                        <select
                          value={window.dayOfWeek}
                          onChange={(event) => updateWindow(window.id, 'dayOfWeek', event.target.value)}
                          className="min-h-11 rounded-xl border border-white/10 bg-[#101A14] px-3 text-sm text-white outline-none focus:border-emerald-300/50"
                        >
                          {WEEKDAY_NAMES.map((day, index) => (
                            <option key={day} value={index}>{day}</option>
                          ))}
                        </select>
                      </label>
                      <label className="grid gap-1.5 text-xs font-medium text-slate-400">
                        Start (PKT)
                        <select
                          value={window.startTime}
                          onChange={(event) => updateWindow(window.id, 'startTime', event.target.value)}
                          className="min-h-11 rounded-xl border border-white/10 bg-[#101A14] px-3 text-sm text-white outline-none focus:border-emerald-300/50"
                        >
                          {START_TIMES.map((time) => <option key={time} value={time}>{time}</option>)}
                        </select>
                      </label>
                      <label className="grid gap-1.5 text-xs font-medium text-slate-400">
                        End (PKT)
                        <select
                          value={window.endTime}
                          onChange={(event) => updateWindow(window.id, 'endTime', event.target.value)}
                          className="min-h-11 rounded-xl border border-white/10 bg-[#101A14] px-3 text-sm text-white outline-none focus:border-emerald-300/50"
                        >
                          {END_TIMES.filter((time) => time > window.startTime || time === window.endTime).map((time) => (
                            <option key={time} value={time}>{time}</option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeWindow(window.id)}
                        aria-label={`Remove ${WEEKDAY_NAMES[window.dayOfWeek]} availability window`}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-300/15 px-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-300/[0.08]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span className="sm:hidden">Remove</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {formError && <p role="alert" className="mt-4 text-sm text-rose-200">{formError}</p>}
              {savedMessage && <p role="status" className="mt-4 text-sm text-emerald-200">{savedMessage}</p>}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <p className="max-w-xl text-xs leading-5 text-slate-500">
                  Existing booking records are not changed by editing this schedule. Saving replaces the availability windows only.
                </p>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-11 rounded-full bg-emerald-400 px-5 text-sm font-bold text-[#07120C] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Saving…' : 'Save availability'}
                </button>
              </div>
            </section>
          </form>
        )}
      </section>
    </MainLayout>
  );
}
