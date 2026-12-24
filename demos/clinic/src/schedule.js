// demos/clinic/src/schedule.js
// Pure scheduling policy for the clinic demo (no DOM, no timers).
// Uses @zenith/jalali so every date key is a Jalali `YYYY/MM/DD` string with
// Latin digits. The browser UI and scripts/test/clinic-demo.test.mjs share
// exactly this module.
import {
  addDays,
  compareJalali,
  formatJalali,
  fromJalaliParts,
  monthDays,
  monthName,
  parseJalali,
  toLatinDigits,
  toPersianDigits,
  weekdayIndexFromJdn,
  weekdayName,
} from '@zenith/jalali';

/** Reference "today" for the demo: 2026-12-24 = 1405/10/03 (Thursday). */
export const TODAY = '1405/10/03';

/** Smallest slot step in minutes. */
export const SLOT_MINUTES = 30;

/** Doctor roster (demo data). */
export const DOCTORS = Object.freeze([
  {
    id: 'dr-ahmadi',
    name: 'دکتر احمدی',
    nameEn: 'Dr. Ahmadi',
    specialty: 'پزشک عمومی',
    specialtyEn: 'General practitioner',
  },
  {
    id: 'dr-nikaei',
    name: 'دکتر نیک‌آی',
    nameEn: 'Dr. Nikaei',
    specialty: 'متخصص اطفال',
    specialtyEn: 'Pediatrician',
  },
  {
    id: 'dr-karimi',
    name: 'دکتر کریمی',
    nameEn: 'Dr. Karimi',
    specialty: 'متخصص قلب',
    specialtyEn: 'Cardiologist',
  },
]);

/** Allowed visit durations in minutes. */
export const DURATIONS = Object.freeze([15, 30, 45, 60]);

/** Working windows in minutes since midnight. Friday (weekday 6) is closed. */
export const WORK_WINDOWS = Object.freeze({
  base: Object.freeze([
    Object.freeze([9 * 60, 13 * 60]),
    Object.freeze([15 * 60, 19 * 60]),
  ]),
  extended: Object.freeze([
    Object.freeze([9 * 60, 13 * 60]),
    Object.freeze([15 * 60, 21 * 60]),
  ]),
});

/** Midday break between the two working windows. */
export const BREAK = Object.freeze([13 * 60, 15 * 60]);

/** Every validation code `validateBooking` can return. */
export const ERROR_CODES = Object.freeze([
  'invalid-patient',
  'invalid-doctor',
  'invalid-date',
  'invalid-time',
  'invalid-duration',
  'past',
  'weekend',
  'outside-hours',
  'break',
  'doctor-conflict',
  'patient-conflict',
]);

const pad2 = (n) => String(n).padStart(2, '0');

/** `{ y, m, d }` → `YYYY/MM/DD` (Latin digits, zero-padded). */
export function dateKey(parts) {
  return `${parts.y}/${pad2(parts.m)}/${pad2(parts.d)}`;
}

/** Parse a Jalali date string (Persian or Latin digits) → `{ y, m, d }` or null. */
export function parseDate(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text) return null;
  try {
    const parts = parseJalali(toLatinDigits(text));
    return { y: parts.y, m: parts.m, d: parts.d };
  } catch {
    return null;
  }
}

/** Normalize any accepted Jalali date string to `YYYY/MM/DD`, or null. */
export function normalizeDate(value) {
  const parts = parseDate(value);
  return parts ? dateKey(parts) : null;
}

/** Parse `HH:MM` (or a number of minutes) → minutes since midnight, or null. */
export function parseTime(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? Math.round(value) : null;
  }
  if (typeof value !== 'string') return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(toLatinDigits(value.trim()));
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** Minutes since midnight → `HH:MM`. */
export function formatTime(minutes) {
  const total = Math.max(0, Math.round(minutes));
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

/** e.g. `09:00–09:30`. */
export function formatTimeRange(startMinutes, duration) {
  return `${formatTime(startMinutes)}–${formatTime(startMinutes + duration)}`;
}

/** Weekday index with Saturday = 0 … Friday = 6; null for invalid dates. */
export function weekdayOf(dateValue) {
  const parts = typeof dateValue === 'string' ? parseDate(dateValue) : dateValue;
  if (!parts) return null;
  const date = fromJalaliParts(parts.y, parts.m, parts.d);
  const jdn = Math.round(date.getTime() / 86400000) + 2440588;
  return weekdayIndexFromJdn(jdn);
}

/** Fridays are closed. */
export function isFriday(dateValue) {
  return weekdayOf(dateValue) === 6;
}

/** Compare two Jalali dates: negative if a < b, zero if equal, positive if a > b. */
export function compareDate(a, b) {
  const pa = typeof a === 'string' ? parseDate(a) : a;
  const pb = typeof b === 'string' ? parseDate(b) : b;
  if (!pa || !pb) return 0;
  return compareJalali(pa, pb);
}

/** Working windows for the day, optionally with the extended evening hours. */
export function workingWindows(extendedHours = false) {
  return extendedHours ? WORK_WINDOWS.extended : WORK_WINDOWS.base;
}

/** Shift a Jalali year/month by `delta` months. */
export function shiftMonth(year, month, delta) {
  const absolute = year * 12 + (month - 1) + delta;
  return { year: Math.floor(absolute / 12), month: (((absolute % 12) + 12) % 12) + 1 };
}

/** Localized month title, e.g. `دی ۱۴۰۵` or `Dey 1405` (English uses the Persian name). */
export function monthLabel(year, month, locale = 'fa') {
  const name = monthName(month, { locale: locale === 'fa' ? 'fa' : 'en' });
  const y = locale === 'fa' ? toPersianDigits(String(year)) : String(year);
  return `${name} ${y}`;
}

/** Localized day number for the calendar grid. */
export function dayLabel(day, locale = 'fa') {
  return locale === 'fa' ? toPersianDigits(String(day)) : String(day);
}

/** Weekday header labels, Saturday first. */
export function weekdayLabels(locale = 'fa') {
  const out = [];
  for (let i = 0; i < 7; i++) {
    out.push(weekdayName(i, { locale: locale === 'fa' ? 'fa' : 'en', style: 'short' }));
  }
  return out;
}

/** Selected date label with weekday, e.g. `پنجشنبه ۳ دی ۱۴۰۵`. */
export function dateLabel(dateValue, locale = 'fa') {
  const parts = typeof dateValue === 'string' ? parseDate(dateValue) : dateValue;
  if (!parts) return '';
  const weekday = weekdayOf(parts);
  const name = weekday === null ? '' : weekdayName(weekday, { locale: locale === 'fa' ? 'fa' : 'en' });
  const day = locale === 'fa' ? toPersianDigits(String(parts.d)) : String(parts.d);
  const month = monthName(parts.m, { locale: locale === 'fa' ? 'fa' : 'en' });
  const year = locale === 'fa' ? toPersianDigits(String(parts.y)) : String(parts.y);
  return locale === 'fa' ? `${name} ${day} ${month} ${year}` : `${name} ${day} ${month} ${year}`;
}

/**
 * Month grid starting on Saturday. Each week is an array of 7 cells where a
 * cell is `null` (padding) or `{ day, date, weekday, isFriday }`.
 */
export function monthMatrix(year, month) {
  const total = monthDays(year, month);
  const firstWeekday = weekdayOf({ y: year, m: month, d: 1 }) ?? 0;
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let day = 1; day <= total; day++) {
    const weekday = (firstWeekday + day - 1) % 7;
    cells.push({
      day,
      date: dateKey({ y: year, m: month, d: day }),
      weekday,
      isFriday: weekday === 6,
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Start times offered by the booking form (every 30 minutes). */
export function slotTimes(extendedHours = false) {
  const out = [];
  for (const [start, end] of workingWindows(extendedHours)) {
    for (let t = start; t + 15 <= end; t += SLOT_MINUTES) out.push(formatTime(t));
  }
  return out;
}

/** Next free appointment id (`A-1001`, `A-1002`, …). */
export function nextAppointmentId(appointments = []) {
  let max = 1000;
  for (const appointment of appointments) {
    const match = /^A-(\d+)$/.exec(String(appointment?.id ?? ''));
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `A-${max + 1}`;
}

function overlaps(start, end, appointment) {
  const otherStart = parseTime(appointment?.time);
  if (otherStart === null) return false;
  const otherEnd = otherStart + Number(appointment?.duration ?? SLOT_MINUTES);
  return start < otherEnd && otherStart < end;
}

/**
 * Validate a booking draft against the policy and existing appointments.
 *
 * @param {{ patient?: string, doctorId?: string, date?: string, time?: string, duration?: number|string }} draft
 * @param {Array<object>} appointments existing appointments (cancelled ones never conflict)
 * @param {{ today?: string, extendedHours?: boolean, ignoreId?: string|null }} options
 * @returns {{ ok: boolean, code: string|null, conflicts: Array<object> }}
 */
export function validateBooking(draft, appointments = [], options = {}) {
  const today = options.today ?? TODAY;
  const extended = Boolean(options.extendedHours);
  const ignoreId = options.ignoreId ?? null;
  const fail = (code, conflicts = []) => ({ ok: false, code, conflicts });
  const pass = () => ({ ok: true, code: null, conflicts: [] });

  const patient = String(draft?.patient ?? '').trim();
  if (patient.length < 2) return fail('invalid-patient');

  const doctorId = String(draft?.doctorId ?? '');
  if (!DOCTORS.some((doctor) => doctor.id === doctorId)) return fail('invalid-doctor');

  const date = parseDate(draft?.date);
  if (!date) return fail('invalid-date');

  const start = parseTime(draft?.time);
  if (start === null) return fail('invalid-time');

  const duration = Number(draft?.duration);
  if (!DURATIONS.includes(duration)) return fail('invalid-duration');

  const todayParts = parseDate(today);
  if (todayParts && compareJalali(date, todayParts) < 0) return fail('past');

  if (weekdayOf(date) === 6) return fail('weekend');

  const end = start + duration;
  if (start >= BREAK[0] && start < BREAK[1]) return fail('break');
  const window = workingWindows(extended).find(([ws, we]) => start >= ws && start < we);
  if (!window) return fail('outside-hours');
  if (end > window[1]) return fail('outside-hours');

  const key = dateKey(date);
  const sameDayOverlaps = (appointments ?? []).filter((appointment) => {
    if (!appointment || appointment.status === 'cancelled') return false;
    if (ignoreId !== null && appointment.id === ignoreId) return false;
    if (normalizeDate(appointment.date) !== key) return false;
    return overlaps(start, end, appointment);
  });

  const doctorConflicts = sameDayOverlaps.filter(
    (appointment) => appointment.doctorId === doctorId,
  );
  if (doctorConflicts.length > 0) return fail('doctor-conflict', doctorConflicts);

  const patientKey = patient.toLowerCase();
  const patientConflicts = sameDayOverlaps.filter(
    (appointment) => String(appointment.patient ?? '').trim().toLowerCase() === patientKey,
  );
  if (patientConflicts.length > 0) return fail('patient-conflict', patientConflicts);

  return pass();
}

/**
 * Create an appointment when valid. Returns `{ ok: false, code, conflicts }`
 * on rejection (never throws for user input).
 */
export function createAppointment(draft, appointments = [], options = {}) {
  const validation = validateBooking(draft, appointments, options);
  if (!validation.ok) return validation;
  const appointment = {
    id: options.id ?? nextAppointmentId(appointments),
    patient: String(draft.patient).trim(),
    phone: String(draft.phone ?? '').trim(),
    doctorId: String(draft.doctorId),
    date: normalizeDate(draft.date),
    time: formatTime(parseTime(draft.time)),
    duration: Number(draft.duration),
    notes: String(draft.notes ?? '').trim(),
    status: 'confirmed',
    source: options.source ?? 'clinic',
  };
  return {
    ok: true,
    code: null,
    conflicts: [],
    appointment,
    appointments: [...appointments, appointment],
  };
}

/** Cancel an appointment by id (returns a new array; unknown/already-cancelled is a no-op). */
export function cancelAppointment(appointments = [], id) {
  let changed = false;
  const next = appointments.map((appointment) => {
    if (appointment.id === id && appointment.status !== 'cancelled') {
      changed = true;
      return { ...appointment, status: 'cancelled' };
    }
    return appointment;
  });
  return { appointments: next, changed };
}

/** All appointments of a date (including cancelled), sorted by start time. */
export function appointmentsForDate(appointments = [], date) {
  const key = typeof date === 'string' ? normalizeDate(date) : date ? dateKey(date) : null;
  if (!key) return [];
  return appointments
    .filter((appointment) => normalizeDate(appointment.date) === key)
    .slice()
    .sort((a, b) => (parseTime(a.time) ?? 0) - (parseTime(b.time) ?? 0));
}

/** Per-day counters used by the summary cards. */
export function summarizeDay(appointments = [], date) {
  const list = appointmentsForDate(appointments, date);
  const active = list.filter((appointment) => appointment.status !== 'cancelled');
  return {
    total: list.length,
    active: active.length,
    cancelled: list.length - active.length,
    doctors: new Set(active.map((appointment) => appointment.doctorId)).size,
  };
}

/**
 * Suggest free alternatives for a rejected draft: scans the requested day and
 * the next 6 days (skipping Fridays), returning up to `limit` free slots.
 */
export function suggestSlots(draft, appointments = [], options = {}) {
  const limit = options.limit ?? 4;
  const today = options.today ?? TODAY;
  const extended = Boolean(options.extendedHours);
  const duration = DURATIONS.includes(Number(draft?.duration))
    ? Number(draft.duration)
    : SLOT_MINUTES;
  const base = parseDate(draft?.date) ?? parseDate(today);
  if (!base) return [];
  const baseDate = fromJalaliParts(base.y, base.m, base.d);
  const originalStart = parseTime(draft?.time);
  const out = [];
  for (let offset = 0; offset < 7 && out.length < limit; offset++) {
    const parts = parseDate(
      formatJalali(addDays(baseDate, offset), 'YYYY/MM/DD', { digits: 'latin' }),
    );
    if (!parts) break;
    if (weekdayOf(parts) === 6) continue;
    const key = dateKey(parts);
    for (const [windowStart, windowEnd] of workingWindows(extended)) {
      for (let start = windowStart; start + duration <= windowEnd; start += SLOT_MINUTES) {
        if (offset === 0 && originalStart !== null && start === originalStart) continue;
        const candidate = { ...draft, date: key, time: formatTime(start), duration };
        const check = validateBooking(candidate, appointments, {
          today,
          extendedHours: extended,
          ignoreId: options.ignoreId ?? null,
        });
        if (!check.ok) continue;
        out.push({
          date: key,
          time: formatTime(start),
          endTime: formatTime(start + duration),
          duration,
        });
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}

/** Deterministic demo seed around TODAY (1405/10/03, Thursday). */
export function seedAppointments() {
  return [
    {
      id: 'A-1001',
      patient: 'سارا محمدی',
      phone: '09120000001',
      doctorId: 'dr-ahmadi',
      date: '1405/10/03',
      time: '09:00',
      duration: 30,
      notes: 'ویزیت اول',
      status: 'confirmed',
      source: 'seed',
    },
    {
      id: 'A-1002',
      patient: 'علی رضایی',
      phone: '09120000002',
      doctorId: 'dr-ahmadi',
      date: '1405/10/03',
      time: '09:30',
      duration: 30,
      notes: '',
      status: 'confirmed',
      source: 'seed',
    },
    {
      id: 'A-1003',
      patient: 'مریم حسینی',
      phone: '09120000003',
      doctorId: 'dr-karimi',
      date: '1405/10/03',
      time: '10:00',
      duration: 45,
      notes: 'پیگیری فشار خون',
      status: 'confirmed',
      source: 'seed',
    },
    {
      id: 'A-1004',
      patient: 'رضا کاظمی',
      phone: '09120000004',
      doctorId: 'dr-ahmadi',
      date: '1405/10/03',
      time: '11:00',
      duration: 30,
      notes: 'لغو شده توسط بیمار',
      status: 'cancelled',
      source: 'seed',
    },
    {
      id: 'A-1005',
      patient: 'نگار امینی',
      phone: '09120000005',
      doctorId: 'dr-nikaei',
      date: '1405/10/03',
      time: '16:00',
      duration: 30,
      notes: '',
      status: 'confirmed',
      source: 'seed',
    },
    {
      id: 'A-1006',
      patient: 'سارا محمدی',
      phone: '09120000001',
      doctorId: 'dr-karimi',
      date: '1405/10/05',
      time: '15:00',
      duration: 30,
      notes: 'نوبت شنبه',
      status: 'confirmed',
      source: 'seed',
    },
    {
      id: 'A-1007',
      patient: 'حسین نوری',
      phone: '09120000007',
      doctorId: 'dr-ahmadi',
      date: '1405/10/06',
      time: '09:00',
      duration: 60,
      notes: '',
      status: 'confirmed',
      source: 'seed',
    },
  ];
}

/** Doctor lookup by id. */
export function findDoctor(id) {
  return DOCTORS.find((doctor) => doctor.id === id) ?? null;
}

/** Localized doctor name. */
export function doctorName(id, locale = 'fa') {
  const doctor = findDoctor(id);
  if (!doctor) return id;
  return locale === 'fa' ? doctor.name : doctor.nameEn;
}
