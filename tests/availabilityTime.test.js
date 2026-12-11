import assert from 'node:assert/strict';
import test from 'node:test';
import {
  pktDateRangeUtc,
  pktWindowsToUtc,
  splitStoredAvailability,
  utcWindowToPkt,
  validatePktWindows,
} from '../src/lib/availabilityTime.js';

test('PKT window boundaries convert to UTC without changing weekdays', () => {
  assert.deepEqual(
    pktWindowsToUtc([{ dayOfWeek: 1, startTime: '05:00', endTime: '24:00' }]),
    [{ dayOfWeek: 1, startTime: '00:00', endTime: '19:00' }]
  );
});

test('legacy UTC windows that shift to another PKT weekday are displayed and preserved', () => {
  const utcWindow = { dayOfWeek: 0, startTime: '21:00', endTime: '23:00' };
  const converted = utcWindowToPkt(utcWindow);
  const { editableWindows, legacyWindows } = splitStoredAvailability([utcWindow]);

  assert.deepEqual(converted, {
    dayOfWeek: 1,
    startTime: '02:00',
    endDayOfWeek: 1,
    endTime: '04:00',
    editable: false,
  });
  assert.deepEqual(editableWindows, []);
  assert.deepEqual(legacyWindows[0].utcWindow, utcWindow);
});

test('PKT dates produce the correct UTC query bounds', () => {
  assert.deepEqual(pktDateRangeUtc('2026-12-14'), {
    from: '2026-12-13T19:00:00.000Z',
    to: '2026-12-14T19:00:00.000Z',
  });
});

test('availability validation rejects out-of-range and overlapping windows', () => {
  assert.match(
    validatePktWindows([{ dayOfWeek: 1, startTime: '04:45', endTime: '06:00' }]),
    /05:00 and 24:00 PKT/
  );
  assert.match(
    validatePktWindows([
      { dayOfWeek: 1, startTime: '05:00', endTime: '07:00' },
      { dayOfWeek: 1, startTime: '06:45', endTime: '08:00' },
    ]),
    /cannot overlap/
  );
  assert.equal(
    validatePktWindows([{ dayOfWeek: 1, startTime: '05:00', endTime: '24:00' }]),
    ''
  );
});

test('new PKT windows cannot overlap a preserved legacy UTC window', () => {
  const legacyWindows = [
    { utcWindow: { dayOfWeek: 1, startTime: '18:00', endTime: '21:00' } },
  ];
  assert.match(
    validatePktWindows(
      [{ dayOfWeek: 1, startTime: '23:00', endTime: '24:00' }],
      legacyWindows
    ),
    /cannot overlap/
  );
});
