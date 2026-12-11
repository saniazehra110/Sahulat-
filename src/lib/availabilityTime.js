export const PKT_TIME_ZONE = 'Asia/Karachi';
export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MINUTES_PER_DAY = 24 * 60;
const MINUTES_PER_WEEK = 7 * MINUTES_PER_DAY;
const PKT_UTC_OFFSET_MINUTES = 5 * 60;

function parseTime(value, { allowEndOfDay = false } = {}) {
  if (allowEndOfDay && value === '24:00') return MINUTES_PER_DAY;
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new TypeError('Times must use HH:mm format.');
  }
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(minutes) {
  if (minutes === MINUTES_PER_DAY) return '24:00';
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function normalizeWeekMinute(totalMinutes) {
  const normalized = ((totalMinutes % MINUTES_PER_WEEK) + MINUTES_PER_WEEK) % MINUTES_PER_WEEK;
  return {
    dayOfWeek: Math.floor(normalized / MINUTES_PER_DAY),
    minuteOfDay: normalized % MINUTES_PER_DAY,
  };
}

function windowInterval(window) {
  return {
    dayOfWeek: window.dayOfWeek,
    startMinute: parseTime(window.startTime),
    endMinute: parseTime(window.endTime, { allowEndOfDay: true }),
  };
}

export function pktWindowsToUtc(windows) {
  return windows.map((window) => ({
    dayOfWeek: window.dayOfWeek,
    startTime: formatTime(parseTime(window.startTime) - PKT_UTC_OFFSET_MINUTES),
    endTime: formatTime(
      parseTime(window.endTime, { allowEndOfDay: true }) - PKT_UTC_OFFSET_MINUTES
    ),
  }));
}

export function utcWindowToPkt(window) {
  const utcStart = parseTime(window.startTime);
  const utcEnd = parseTime(window.endTime, { allowEndOfDay: true });
  const start = normalizeWeekMinute(
    window.dayOfWeek * MINUTES_PER_DAY + utcStart + PKT_UTC_OFFSET_MINUTES
  );
  const absoluteEnd =
    window.dayOfWeek * MINUTES_PER_DAY + utcEnd + PKT_UTC_OFFSET_MINUTES;
  const end =
    absoluteEnd % MINUTES_PER_DAY === 0
      ? {
          ...normalizeWeekMinute(absoluteEnd - 1),
          minuteOfDay: MINUTES_PER_DAY,
        }
      : normalizeWeekMinute(absoluteEnd);
  const startTime = formatTime(start.minuteOfDay);
  const endTime = formatTime(end.minuteOfDay);
  const startMinute = start.minuteOfDay;
  const endMinute = end.minuteOfDay;
  const editable =
    start.dayOfWeek === end.dayOfWeek &&
    startMinute >= PKT_UTC_OFFSET_MINUTES &&
    startMinute < MINUTES_PER_DAY &&
    endMinute <= MINUTES_PER_DAY &&
    endMinute > startMinute &&
    startMinute % 15 === 0 &&
    endMinute % 15 === 0;

  return {
    dayOfWeek: start.dayOfWeek,
    startTime,
    endDayOfWeek: end.dayOfWeek,
    endTime,
    editable,
  };
}

export function splitStoredAvailability(weeklyWindows) {
  const editableWindows = [];
  const legacyWindows = [];

  weeklyWindows.forEach((utcWindow, index) => {
    const pktWindow = utcWindowToPkt(utcWindow);
    if (pktWindow.editable) {
      editableWindows.push({
        id: `saved-${index}`,
        dayOfWeek: pktWindow.dayOfWeek,
        startTime: pktWindow.startTime,
        endTime: pktWindow.endTime,
      });
    } else {
      legacyWindows.push({
        id: `legacy-${index}`,
        utcWindow: {
          dayOfWeek: utcWindow.dayOfWeek,
          startTime: utcWindow.startTime,
          endTime: utcWindow.endTime,
        },
        pktWindow,
      });
    }
  });

  return { editableWindows, legacyWindows };
}

export function validatePktWindows(windows, legacyWindows = []) {
  if (windows.length + legacyWindows.length > 42) {
    return 'Availability can contain no more than 42 total time windows.';
  }

  const intervals = [];
  for (const legacy of legacyWindows) {
    try {
      intervals.push(windowInterval(legacy.utcWindow));
    } catch {
      return 'A saved availability window could not be read. It has been preserved; contact support before changing availability.';
    }
  }

  for (const window of windows) {
    if (!Number.isInteger(window.dayOfWeek) || window.dayOfWeek < 0 || window.dayOfWeek > 6) {
      return 'Choose a valid weekday for each time window.';
    }

    let startMinute;
    let endMinute;
    try {
      startMinute = parseTime(window.startTime);
      endMinute = parseTime(window.endTime, { allowEndOfDay: true });
    } catch {
      return 'Enter valid 24-hour times for each availability window.';
    }

    if (
      startMinute < PKT_UTC_OFFSET_MINUTES ||
      startMinute % 15 !== 0 ||
      endMinute > MINUTES_PER_DAY ||
      endMinute % 15 !== 0 ||
      endMinute <= startMinute
    ) {
      return 'New availability must be between 05:00 and 24:00 PKT in 15-minute increments.';
    }

    intervals.push({
      dayOfWeek: window.dayOfWeek,
      startMinute: startMinute - PKT_UTC_OFFSET_MINUTES,
      endMinute: endMinute - PKT_UTC_OFFSET_MINUTES,
    });
  }

  intervals.sort(
    (left, right) =>
      left.dayOfWeek - right.dayOfWeek || left.startMinute - right.startMinute
  );
  for (let index = 1; index < intervals.length; index += 1) {
    const previous = intervals[index - 1];
    const current = intervals[index];
    if (
      previous.dayOfWeek === current.dayOfWeek &&
      current.startMinute < previous.endMinute
    ) {
      return 'Availability windows on the same day cannot overlap.';
    }
  }

  return '';
}

function readDateParts(dateValue) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue);
  if (!match) throw new TypeError('Date must use YYYY-MM-DD format.');
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new TypeError('Date is invalid.');
  }
  return { year, month, day };
}

function formatDateParts(date) {
  return [
    String(date.getUTCFullYear()).padStart(4, '0'),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('-');
}

export function addPktCalendarDays(dateValue, days) {
  const { year, month, day } = readDateParts(dateValue);
  return formatDateParts(new Date(Date.UTC(year, month - 1, day + days)));
}

export function pktDateRangeUtc(dateValue) {
  const { year, month, day } = readDateParts(dateValue);
  const startOfPktDay = Date.UTC(year, month - 1, day);
  const offsetMs = PKT_UTC_OFFSET_MINUTES * 60 * 1000;
  return {
    from: new Date(startOfPktDay - offsetMs).toISOString(),
    to: new Date(startOfPktDay + MINUTES_PER_DAY * 60 * 1000 - offsetMs).toISOString(),
  };
}

export function getPktDateString(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: PKT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

export function formatPktTime(value) {
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: PKT_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value));
}

export function formatPktDateTime(value) {
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: PKT_TIME_ZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value));
}
