// demos/clinic/src/main.js
// Clinic appointment booking demo for Zenith. Demo-only: all data lives in
// memory and resets on reload; nothing here is imported by a product package.
// Exercises @zenith/jalali, @zenith/ui/date-picker, @zenith/form,
// @zenith/feature-flags, @zenith/actions, @zenith/head, @zenith/analytics,
// @zenith/icons, @zenith/storage, @zenith/notifications, @zenith/a11y,
// @zenith/theme and @zenith/i18n on top of the pure policy in ./schedule.js.
import { effect, untrack } from '@zenith/state';
import { flushSync } from '@zenith/scheduler';
import { FormStore } from '@zenith/form';
import { createFlags } from '@zenith/feature-flags';
import { ActionRegistry } from '@zenith/actions';
import { createHead } from '@zenith/head';
import { createAnalytics } from '@zenith/analytics';
import { createTheme } from '@zenith/theme';
import { createI18n } from '@zenith/i18n';
import { createLiveRegion } from '@zenith/a11y';
import { createStorage } from '@zenith/storage';
import {
  getNotificationsByPosition,
  notify,
  renderAccessibleToast,
} from '@zenith/notifications';
import { BASIC_ICONS, defineIconSet, renderIcon } from '@zenith/icons';
import { toPersianDigits } from '@zenith/jalali';
import { processDatePicker } from '@zenith/ui/date-picker';
import {
  DOCTORS,
  DURATIONS,
  TODAY,
  appointmentsForDate,
  cancelAppointment,
  createAppointment,
  dateLabel,
  dayLabel,
  findDoctor,
  formatTimeRange,
  isFriday,
  monthLabel,
  monthMatrix,
  normalizeDate,
  parseDate,
  parseTime,
  seedAppointments,
  shiftMonth,
  slotTimes,
  suggestSlots,
  summarizeDay,
  weekdayLabels,
} from './schedule.js';

// ── icons + tiny DOM helpers (textContent only for user data) ───────────────

defineIconSet('basic', BASIC_ICONS);

const $ = (id) => document.getElementById(id);

function setSubmitIcon() {
  const el = $('booking-submit-icon');
  if (el) el.innerHTML = renderIcon('check', { size: 16 });
}

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'text') el.textContent = String(value);
    else if (key === 'on') {
      for (const [eventName, handler] of Object.entries(value)) {
        el.addEventListener(eventName, handler);
      }
    } else if (key === 'disabled' || key === 'hidden' || key === 'required' || key === 'checked') {
      el[key] = Boolean(value);
    } else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  appendChildren(el, children);
  return el;
}

function appendChildren(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

function setText(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

function setAttr(id, name, value) {
  const el = $(id);
  if (el) el.setAttribute(name, value);
}

// ── i18n ─────────────────────────────────────────────────────────────────────

const messages = {
  fa: {
    meta: {
      title: 'کلینیک نوبت‌دهی Zenith',
      description:
        'دموی نوبت‌دهی کلینیک با تقویم جلالی، جلوگیری از تعارض نوبت‌ها و پیشنهاد زمان‌های جایگزین',
    },
    app: { title: 'کلینیک نوبت‌دهی Zenith' },
    nav: { back: 'همهٔ دموها', lang: 'تغییر زبان' },
    theme: { toLight: 'فعال‌سازی تم روشن', toDark: 'فعال‌سازی تم تاریک' },
    stats: {
      heading: 'آمار روز انتخاب‌شده',
      total: 'کل نوبت‌ها',
      active: 'نوبت‌های فعال',
      cancelled: 'لغوشده',
      doctors: 'پزشکان فعال',
    },
    calendar: {
      title: 'تقویم جلالی',
      prev: 'ماه قبل',
      next: 'ماه بعد',
      today: 'امروز',
      picker: 'انتخاب تاریخ با تقویم جلالی',
      friday: 'جمعه — تعطیل',
      appointments: '{count} نوبت',
    },
    day: {
      title: 'نوبت‌های روز',
      closed: 'جمعه‌ها کلینیک تعطیل است.',
      empty: 'برای این روز نوبتی ثبت نشده است.',
      cancel: 'لغو نوبت',
      cancelBlocked: 'این نوبت قبلاً لغو شده یا پیدا نشد.',
      cancelledToast: 'نوبت {id} لغو شد.',
      selected: 'روز انتخاب‌شده: {date}',
      summary: 'خلاصهٔ روز: {active} نوبت فعال، {cancelled} لغوشده، {doctors} پزشک.',
    },
    status: { confirmed: 'تأییدشده', cancelled: 'لغوشده' },
    booking: {
      title: 'ثبت نوبت جدید',
      subtitle: 'بیمار، پزشک و زمان را انتخاب کنید؛ تعارض‌ها پیش از ثبت بررسی می‌شوند.',
      patient: 'نام بیمار',
      patientPlaceholder: 'مثلاً زهرا کریمی',
      phone: 'شماره تماس (اختیاری)',
      phonePlaceholder: '09xxxxxxxxx',
      doctor: 'پزشک',
      duration: 'مدت ویزیت',
      minutes: '{count} دقیقه',
      date: 'تاریخ نوبت',
      time: 'ساعت شروع',
      notes: 'توضیحات (اختیاری)',
      notesPlaceholder: 'مثلاً پیگیری آزمایش…',
      submit: 'ثبت نوبت',
      submitting: 'در حال ثبت…',
      reset: 'بازنشانی فرم',
      resetDone: 'فرم بازنشانی شد.',
      alternatives: 'زمان‌های جایگزین آزاد:',
      altButton: '{date} — {time}',
      altApplied: 'زمان جایگزین انتخاب شد: {date}، ساعت {time}.',
      createdToast: 'نوبت {id} برای {patient} ثبت شد.',
      reminderToast: 'یادآوری پیامکی برای نوبت {id} زمان‌بندی شد.',
      reminderNote: 'یادآوری پیامکی',
    },
    errors: {
      'invalid-patient': 'نام بیمار باید حداقل ۲ نویسه باشد.',
      'invalid-doctor': 'پزشک انتخاب‌شده معتبر نیست.',
      'invalid-date': 'تاریخ انتخاب‌شده معتبر نیست.',
      'invalid-time': 'ساعت شروع معتبر نیست.',
      'invalid-duration': 'مدت ویزیت معتبر نیست.',
      past: 'نمی‌توان برای روزهای گذشته نوبت ثبت کرد.',
      weekend: 'جمعه‌ها کلینیک تعطیل است؛ روز دیگری انتخاب کنید.',
      'outside-hours': 'این ساعت خارج از ساعات کاری کلینیک است.',
      break: 'ساعت ۱۳ تا ۱۵ وقت استراحت و ناهار است.',
      'doctor-conflict': 'این پزشک در این زمان نوبت دیگری دارد.',
      'patient-conflict': 'این بیمار در این زمان نوبت دیگری دارد.',
    },
    flags: {
      title: 'پرچم‌های ویژگی',
      subtitle: 'هر پرچم بخشی از رفتار کلینیک را بدون بارگذاری مجدد تغییر می‌دهد.',
      reminders: 'یادآوری پس از ثبت نوبت',
      alternatives: 'پیشنهاد زمان‌های جایگزین',
      summary: 'خلاصهٔ روز',
      extended: 'ساعات کاری شبانه (تا ۲۱)',
      changed: 'پرچم «{name}» {state} شد.',
      on: 'روشن',
      off: 'خاموش',
      blocked: 'پرچم یادآوری خاموش است.',
    },
    analytics: {
      title: 'تحلیل رویدادها',
      granted: 'رضایت ثبت شده است؛ رویدادها فقط در حافظهٔ همین صفحه نگه داشته می‌شوند.',
      denied: 'بدون رضایت هیچ رویدادی ارسال نمی‌شود.',
      consent: 'رضایت برای ثبت رویداد تحلیلی',
      empty: 'هنوز رویدادی ثبت نشده است.',
      consentGranted: 'رضایت ثبت شد.',
      consentRevoked: 'رضایت لغو شد.',
    },
    actions: {
      title: 'گزارش اکشن‌ها',
      empty: 'هنوز اکشنی اجرا نشده است.',
      running: 'اجرا: {name} {args}',
      done: 'پایان: {name} {args}',
      blocked: 'متوقف: {name} — {reason}',
      error: 'خطا: {name} — {reason}',
    },
  },
  en: {
    meta: {
      title: 'Zenith Clinic Booking',
      description:
        'Clinic booking demo with the Jalali calendar, appointment conflict checks and smart alternatives',
    },
    app: { title: 'Zenith Clinic Booking' },
    nav: { back: 'All demos', lang: 'Change language' },
    theme: { toLight: 'Switch to light theme', toDark: 'Switch to dark theme' },
    stats: {
      heading: 'Summary for the selected day',
      total: 'Total appointments',
      active: 'Active appointments',
      cancelled: 'Cancelled',
      doctors: 'Active doctors',
    },
    calendar: {
      title: 'Jalali calendar',
      prev: 'Previous month',
      next: 'Next month',
      today: 'Today',
      picker: 'Pick a date with the Jalali calendar',
      friday: 'Friday — closed',
      appointments: '{count} appointments',
    },
    day: {
      title: 'Appointments of the day',
      closed: 'The clinic is closed on Fridays.',
      empty: 'No appointments for this day yet.',
      cancel: 'Cancel',
      cancelBlocked: 'This appointment was already cancelled or cannot be found.',
      cancelledToast: 'Appointment {id} was cancelled.',
      selected: 'Selected day: {date}',
      summary: 'Day summary: {active} active, {cancelled} cancelled, {doctors} doctors.',
    },
    status: { confirmed: 'Confirmed', cancelled: 'Cancelled' },
    booking: {
      title: 'Book a new appointment',
      subtitle: 'Pick a patient, doctor and time; conflicts are checked before booking.',
      patient: 'Patient name',
      patientPlaceholder: 'e.g. Sara Mohammadi',
      phone: 'Phone (optional)',
      phonePlaceholder: '09xxxxxxxxx',
      doctor: 'Doctor',
      duration: 'Visit duration',
      minutes: '{count} min',
      date: 'Appointment date',
      time: 'Start time',
      notes: 'Notes (optional)',
      notesPlaceholder: 'e.g. lab follow-up…',
      submit: 'Book appointment',
      submitting: 'Booking…',
      reset: 'Reset form',
      resetDone: 'Form reset.',
      alternatives: 'Free alternative times:',
      altButton: '{date} — {time}',
      altApplied: 'Alternative time selected: {date} at {time}.',
      createdToast: 'Appointment {id} booked for {patient}.',
      reminderToast: 'SMS reminder scheduled for appointment {id}.',
      reminderNote: 'SMS reminder',
    },
    errors: {
      'invalid-patient': 'The patient name must be at least 2 characters.',
      'invalid-doctor': 'The selected doctor is not valid.',
      'invalid-date': 'The selected date is not valid.',
      'invalid-time': 'The start time is not valid.',
      'invalid-duration': 'The visit duration is not valid.',
      past: 'Appointments cannot be booked in the past.',
      weekend: 'The clinic is closed on Fridays; pick another day.',
      'outside-hours': 'This time is outside the clinic working hours.',
      break: '13:00 to 15:00 is the lunch break.',
      'doctor-conflict': 'This doctor already has another appointment at that time.',
      'patient-conflict': 'This patient already has another appointment at that time.',
    },
    flags: {
      title: 'Feature flags',
      subtitle: 'Each flag changes part of the clinic behaviour without a reload.',
      reminders: 'SMS reminder after booking',
      alternatives: 'Suggest alternative times',
      summary: 'Day summary',
      extended: 'Extended evening hours (until 21:00)',
      changed: 'Flag "{name}" turned {state}.',
      on: 'on',
      off: 'off',
      blocked: 'The reminders flag is off.',
    },
    analytics: {
      title: 'Event analytics',
      granted: 'Consent granted; events are kept in this page memory only.',
      denied: 'No event is sent without consent.',
      consent: 'Consent to record analytics events',
      empty: 'No events recorded yet.',
      consentGranted: 'Consent granted.',
      consentRevoked: 'Consent revoked.',
    },
    actions: {
      title: 'Action log',
      empty: 'No action has run yet.',
      running: 'Run: {name} {args}',
      done: 'Done: {name} {args}',
      blocked: 'Stopped: {name} — {reason}',
      error: 'Error: {name} — {reason}',
    },
  },
};

const i18n = createI18n({
  locale: 'fa',
  fallbackLocale: 'en',
  messages,
  escapeParams: false,
  syncDocument: false,
  warnOnMissing: false,
  persist: false,
});

function t(key, params) {
  return i18n.t(key, params ? { params } : undefined);
}

const currentLocale = () => i18n.locale.get();

function digits(value) {
  const text = String(value);
  return currentLocale() === 'fa' ? toPersianDigits(text) : text;
}

function localizeTime(time) {
  return digits(time);
}

// ── services ─────────────────────────────────────────────────────────────────

const theme = createTheme({ defaultMode: 'dark', storageKey: 'clinic.theme' });
const liveRegion = createLiveRegion({ politeness: 'polite' });
const storage = createStorage({ namespace: 'zenith-clinic' });

const head = createHead({ document, titleTemplate: '%s', dedupe: true });
head.push(() => ({
  title: t('meta.title'),
  meta: [{ name: 'description', content: t('meta.description') }],
  htmlAttrs: {
    lang: i18n.locale.get(),
    dir: i18n.locale.get() === 'fa' ? 'rtl' : 'ltr',
  },
}));

// ── notifications → accessible toasts ────────────────────────────────────────

function announceToast(type, message) {
  notify(message, { type, position: 'top-left', duration: 5000 });
  liveRegion.announce(message);
}

const toastElements = new Map();
effect(() => {
  const byPosition = getNotificationsByPosition().get();
  const list = byPosition['top-left'] ?? [];
  untrack(() => {
    const host = $('toasts');
    if (!host) return;
    const seen = new Set();
    for (const notification of list) {
      seen.add(notification.id);
      if (toastElements.has(notification.id)) continue;
      const el = renderAccessibleToast(notification);
      el.dataset.type = notification.type;
      toastElements.set(notification.id, el);
      host.appendChild(el);
    }
    for (const [id, el] of [...toastElements]) {
      if (seen.has(id)) continue;
      try {
        el.dispose?.();
      } catch {
        /* ignore */
      }
      el.remove();
      toastElements.delete(id);
    }
  });
});

// ── feature flags ────────────────────────────────────────────────────────────

const FLAG_NAMES = {
  reminders: 'clinic.reminders',
  alternatives: 'clinic.alternatives',
  summary: 'clinic.summary',
  extended: 'clinic.extendedHours',
};

const flags = createFlags({
  source: {
    'clinic.reminders': true,
    'clinic.alternatives': true,
    'clinic.summary': true,
    'clinic.extendedHours': false,
  },
  context: { userId: 'clinic-demo' },
  rollout: 'hash',
  persist: false,
});

const flag = (key) => flags.flag(FLAG_NAMES[key]).get();
const flagOverrides = {};
// Create every flag's computed at module scope. Creating one lazily inside an
// effect run would tie its owner to that effect, and a disposed owner makes the
// computed return its last cached value forever after a re-render.
for (const name of Object.values(FLAG_NAMES)) flags.flag(name);

// ── analytics (consent-first, in-memory provider) ────────────────────────────

const analyticsEvents = [];
let storedConsent = false;
try {
  storedConsent = storage.get('analytics-consent', false) === true;
} catch {
  storedConsent = false;
}

const analytics = createAnalytics({
  consent: { required: true, default: storedConsent },
  providers: [
    {
      name: 'memory',
      send(event) {
        analyticsEvents.push(event);
        renderAnalytics();
      },
    },
  ],
  batch: { size: 1, interval: 0 },
  autoPageViews: false,
});

// ── state ────────────────────────────────────────────────────────────────────

const todayParts = parseDate(TODAY) ?? { y: 1405, m: 10, d: 3 };
let selectedDate = TODAY;
let viewYear = todayParts.y;
let viewMonth = todayParts.m;
let appointments = seedAppointments();
let alternativeSlots = [];

// ── booking form (FormStore) ─────────────────────────────────────────────────

const initialTime = slotTimes(false)[0];

const form = new FormStore({
  patient: { initial: '', rules: 'required,min:2' },
  phone: { initial: '', rules: '' },
  doctorId: { initial: DOCTORS[0].id, rules: 'required' },
  time: { initial: initialTime, rules: 'required' },
  duration: { initial: '30', rules: 'required' },
  notes: { initial: '', rules: 'max:200' },
});

const patientInput = $('patient-input');
const phoneInput = $('phone-input');
const doctorSelect = $('doctor-select');
const durationSelect = $('duration-select');
const timeSelect = $('time-select');
const notesInput = $('notes-input');

const fieldErrorIds = {
  patient: 'patient-error',
  phone: 'phone-error',
  doctorId: 'doctor-error',
  time: 'time-error',
  duration: 'duration-error',
  notes: 'notes-error',
};

for (const [name, control] of [
  ['patient', patientInput],
  ['phone', phoneInput],
  ['doctorId', doctorSelect],
  ['time', timeSelect],
  ['duration', durationSelect],
  ['notes', notesInput],
]) {
  if (!control) continue;
  const eventName = control.tagName === 'SELECT' ? 'change' : 'input';
  control.addEventListener(eventName, () => form.setValueAndTouch(name, control.value));
}

effect(() => {
  const state = form.signal.get();
  untrack(() => {
    for (const [name, errorId] of Object.entries(fieldErrorIds)) {
      const errorEl = $(errorId);
      if (!errorEl) continue;
      const field = state.fields[name];
      const showError = Boolean(field && field.touched && !field.validation.valid);
      errorEl.textContent = showError ? (field.validation.error ?? '') : '';
    }
    const errorEl = $('booking-error');
    if (errorEl) {
      errorEl.hidden = !state.formError;
      errorEl.textContent = state.formError ?? '';
    }
    const submitBtn = $('booking-submit');
    if (submitBtn) submitBtn.disabled = state.submitting;
    setText('booking-submit-label', t(state.submitting ? 'booking.submitting' : 'booking.submit'));
  });
});

// ── select renderers ─────────────────────────────────────────────────────────

function renderDoctorOptions() {
  if (!doctorSelect) return;
  const locale = currentLocale();
  const previous = doctorSelect.value || DOCTORS[0].id;
  doctorSelect.replaceChildren(
    ...DOCTORS.map((doctor) =>
      h('option', {
        value: doctor.id,
        text:
          locale === 'fa'
            ? `${doctor.name} — ${doctor.specialty}`
            : `${doctor.nameEn} — ${doctor.specialtyEn}`,
      }),
    ),
  );
  doctorSelect.value = DOCTORS.some((doctor) => doctor.id === previous)
    ? previous
    : DOCTORS[0].id;
}

function renderDurationOptions() {
  if (!durationSelect) return;
  const previous = durationSelect.value || '30';
  durationSelect.replaceChildren(
    ...DURATIONS.map((duration) =>
      h('option', { value: String(duration), text: t('booking.minutes', { count: digits(duration) }) }),
    ),
  );
  durationSelect.value = DURATIONS.map(String).includes(previous) ? previous : '30';
}

function renderTimeOptions(preferred) {
  if (!timeSelect) return;
  const current = preferred ?? timeSelect.value ?? '';
  const slots = slotTimes(flag('extended'));
  timeSelect.replaceChildren(
    ...slots.map((slot) => h('option', { value: slot, text: localizeTime(slot) })),
  );
  const next = slots.includes(current) ? current : slots[0];
  timeSelect.value = next;
  if (form.getValues().time !== next && form.signal.peek().fields.time) {
    form.setValue('time', next);
  }
}

// ── calendar ─────────────────────────────────────────────────────────────────

function syncPicker() {
  const picker = $('date-picker');
  if (!picker) return;
  if (normalizeDate(picker.value) !== selectedDate) picker.value = selectedDate;
}

function updateFormDateLabel() {
  const label = dateLabel(selectedDate, currentLocale());
  const suffix = isFriday(selectedDate) ? ` — ${t('calendar.friday')}` : '';
  setText('form-date-label', `${label}${suffix}`);
}

function renderCalendar() {
  const locale = currentLocale();
  setText('month-label', monthLabel(viewYear, viewMonth, locale));
  const weekdaysHost = $('calendar-weekdays');
  const grid = $('calendar-grid');
  if (!weekdaysHost || !grid) return;
  weekdaysHost.replaceChildren(
    ...weekdayLabels(locale).map((label) => h('div', { class: 'weekday', text: label })),
  );
  const rows = [];
  for (const week of monthMatrix(viewYear, viewMonth)) {
    const cells = [];
    for (const cell of week) {
      if (!cell) {
        cells.push(h('div', { class: 'cal-cell', 'aria-hidden': 'true' }));
        continue;
      }
      const activeCount = appointments.filter(
        (appointment) =>
          appointment.status !== 'cancelled' && normalizeDate(appointment.date) === cell.date,
      ).length;
      const dayText = dayLabel(cell.day, locale);
      const countText = activeCount > 0 ? digits(activeCount) : '';
      // Start the accessible name with the visible text (day + count) so it
      // satisfies WCAG 2.5.3 label-in-name.
      const label =
        `${dayText}${countText}` +
        ` — ${dateLabel(cell.date, locale)}` +
        (cell.isFriday ? ` — ${t('calendar.friday')}` : '') +
        (activeCount > 0
          ? ` — ${t('calendar.appointments', { count: digits(activeCount) })}`
          : '');
      const button = h(
        'button',
        {
          type: 'button',
          class: `cal-day${cell.date === TODAY ? ' is-today' : ''}`,
          'data-date': cell.date,
          'data-day': String(cell.day),
          'aria-label': label,
          'aria-pressed': String(cell.date === selectedDate),
          disabled: cell.isFriday,
          on: { click: () => selectDate(cell.date) },
        },
        h('span', { class: 'cal-day-num', text: dayText }),
        activeCount > 0
          ? h('span', { class: 'cal-count', 'aria-hidden': 'true', text: countText })
          : null,
      );
      cells.push(h('div', { class: 'cal-cell', role: 'gridcell' }, button));
    }
    rows.push(h('div', { class: 'cal-row', role: 'row' }, cells));
  }
  grid.replaceChildren(...rows);
}

function selectDate(date) {
  const normalized = normalizeDate(date);
  if (!normalized) return;
  selectedDate = normalized;
  const parts = parseDate(normalized);
  if (parts) {
    viewYear = parts.y;
    viewMonth = parts.m;
  }
  syncPicker();
  clearAlternatives();
  if (form.signal.peek().formError) form.setFormError(null);
  renderCalendar();
  renderDay();
  updateFormDateLabel();
  liveRegion.announce(t('day.selected', { date: dateLabel(selectedDate, currentLocale()) }));
}

// ── day view ─────────────────────────────────────────────────────────────────

function renderAppointment(appointment) {
  const locale = currentLocale();
  const doctor = findDoctor(appointment.doctorId);
  const doctorText = doctor
    ? `${locale === 'fa' ? doctor.name : doctor.nameEn} — ${
        locale === 'fa' ? doctor.specialty : doctor.specialtyEn
      }`
    : appointment.doctorId;
  const start = parseTime(appointment.time) ?? 0;
  const cancelled = appointment.status === 'cancelled';
  const metaParts = [doctorText, t('booking.minutes', { count: digits(appointment.duration) })];
  if (appointment.phone) metaParts.push(appointment.phone);
  if (appointment.notes) metaParts.push(appointment.notes);
  if (appointment.reminder) metaParts.push(t('booking.reminderNote'));

  const cancelIcon = h('span', { class: 'icon', 'aria-hidden': 'true' });
  cancelIcon.innerHTML = renderIcon('close', { size: 14 });

  return h(
    'li',
    {
      class: 'appt',
      'data-appt-id': appointment.id,
      'data-status': appointment.status,
      'data-time': appointment.time,
    },
    h('span', {
      class: 'appt-time',
      text: localizeTime(formatTimeRange(start, appointment.duration)),
    }),
    h(
      'div',
      { class: 'appt-main' },
      h('div', { class: 'appt-name', text: appointment.patient }),
      h('div', { class: 'appt-meta', text: metaParts.filter(Boolean).join(' · ') }),
    ),
    h(
      'div',
      { class: 'appt-side' },
      h('span', {
        class: `badge ${cancelled ? 'cancelled' : 'confirmed'}`,
        text: t(`status.${cancelled ? 'cancelled' : 'confirmed'}`),
      }),
      h(
        'button',
        {
          type: 'button',
          class: 'danger',
          'data-cancel-id': appointment.id,
          disabled: cancelled,
          on: { click: () => requestCancel(appointment.id) },
        },
        cancelIcon,
        h('span', { text: t('day.cancel') }),
      ),
    ),
  );
}

function renderDay() {
  const locale = currentLocale();
  setText('selected-date-label', dateLabel(selectedDate, locale));
  const closedNote = $('day-closed-note');
  if (closedNote) closedNote.hidden = !isFriday(selectedDate);

  const summary = summarizeDay(appointments, selectedDate);
  setText('stat-total', digits(summary.total));
  setText('stat-active', digits(summary.active));
  setText('stat-cancelled', digits(summary.cancelled));
  setText('stat-doctors', digits(summary.doctors));

  const summaryCard = $('day-summary-card');
  if (summaryCard) summaryCard.hidden = !flag('summary');
  setText(
    'day-summary-text',
    t('day.summary', {
      active: digits(summary.active),
      cancelled: digits(summary.cancelled),
      doctors: digits(summary.doctors),
    }),
  );

  const list = $('appointments-list');
  const empty = $('appointments-empty');
  const dayList = appointmentsForDate(appointments, selectedDate);
  if (empty) empty.hidden = dayList.length > 0;
  if (list) list.replaceChildren(...dayList.map((appointment) => renderAppointment(appointment)));
}

// ── alternatives ─────────────────────────────────────────────────────────────

function clearAlternatives() {
  alternativeSlots = [];
  const wrap = $('alternatives');
  if (wrap) wrap.hidden = true;
  const list = $('alternatives-list');
  if (list) list.replaceChildren();
}

function renderAlternatives() {
  const wrap = $('alternatives');
  const list = $('alternatives-list');
  if (!wrap || !list) return;
  const show = flag('alternatives') && alternativeSlots.length > 0;
  wrap.hidden = !show;
  if (!show) {
    list.replaceChildren();
    return;
  }
  const locale = currentLocale();
  list.replaceChildren(
    ...alternativeSlots.map((slot) =>
      h('button', {
        type: 'button',
        class: 'alt-btn',
        'data-alt-date': slot.date,
        'data-alt-time': slot.time,
        text: t('booking.altButton', {
          date: dateLabel(slot.date, locale),
          time: localizeTime(slot.time),
        }),
        on: { click: () => applyAlternative(slot) },
      }),
    ),
  );
}

function applyAlternative(slot) {
  selectDate(slot.date);
  if (timeSelect) {
    if (!Array.from(timeSelect.options).some((option) => option.value === slot.time)) {
      renderTimeOptions(slot.time);
    }
    timeSelect.value = slot.time;
  }
  form.setValueAndTouch('time', slot.time);
  form.setFormError(null);
  clearAlternatives();
  patientInput?.focus();
  liveRegion.announce(
    t('booking.altApplied', {
      date: dateLabel(slot.date, currentLocale()),
      time: localizeTime(slot.time),
    }),
  );
}

function requestCancel(id) {
  void actions.execute('booking.cancel', { args: { id } }).catch((error) => {
    announceToast('error', error instanceof Error ? error.message : String(error));
  });
}

// ── action registry (middleware uses the positional call form) ───────────────

const actions = new ActionRegistry();
const actionRecords = [];

function summarizeArgs(args) {
  if (!args || typeof args !== 'object') return '';
  return Object.entries(args)
    .filter(([, value]) => value !== '' && value !== undefined && value !== null)
    .map(([key, value]) => `${key}=${String(value)}`)
    .join(' ');
}

function actionLine(record) {
  if (record.status === 'running') {
    return t('actions.running', { name: record.name, args: record.args });
  }
  if (record.status === 'done') {
    return t('actions.done', { name: record.name, args: record.args });
  }
  if (record.status === 'blocked') {
    const reason = record.reasonKey ? t(record.reasonKey) : (record.reason ?? '');
    return t('actions.blocked', { name: record.name, reason });
  }
  return t('actions.error', { name: record.name, reason: record.reason ?? '' });
}

function renderActions() {
  const host = $('action-log');
  if (!host) return;
  if (actionRecords.length === 0) {
    host.replaceChildren(h('li', { text: t('actions.empty') }));
    return;
  }
  host.replaceChildren(
    ...actionRecords.map((record) =>
      h('li', {
        'data-action-name': record.name,
        'data-action-status': record.status,
        text: actionLine(record),
      }),
    ),
  );
}

function recordAction(record) {
  actionRecords.push(record);
  while (actionRecords.length > 8) actionRecords.shift();
  renderActions();
}

actions.use(async (name, ctx, next) => {
  const argsText = summarizeArgs(ctx?.args);
  if (name === 'clinic.reminders' && !flag('reminders')) {
    recordAction({
      name,
      args: argsText,
      status: 'blocked',
      reasonKey: 'flags.blocked',
    });
    return;
  }
  recordAction({ name, args: argsText, status: 'running' });
  try {
    await next();
    recordAction({ name, args: argsText, status: 'done' });
  } catch (error) {
    recordAction({
      name,
      args: argsText,
      status: 'error',
      reason: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
});

actions.register('booking.create', {
  metadata: { description: 'ثبت نوبت جدید و بررسی تعارض‌ها', category: 'clinic' },
  fn: async (ctx) => {
    const draft = ctx.args;
    const result = createAppointment(draft, appointments, {
      today: TODAY,
      extendedHours: flag('extended'),
    });
    if (!result.ok) {
      alternativeSlots = flag('alternatives')
        ? suggestSlots(draft, appointments, {
            today: TODAY,
            extendedHours: flag('extended'),
            limit: 4,
          })
        : [];
      renderAlternatives();
      throw new Error(t(`errors.${result.code}`));
    }
    appointments = result.appointments;
    const appointment = result.appointment;
    alternativeSlots = [];
    renderAlternatives();
    renderCalendar();
    renderDay();
    analytics.track('booking.created', {
      doctorId: appointment.doctorId,
      date: appointment.date,
      duration: appointment.duration,
    });
    announceToast(
      'success',
      t('booking.createdToast', { id: appointment.id, patient: appointment.patient }),
    );
    // Always dispatch the reminder action; the action middleware blocks it
    // (and records why) when the clinic.reminders flag is off.
    await actions.execute('clinic.reminders', { args: { id: appointment.id } });
  },
});

actions.register('clinic.reminders', {
  metadata: { description: 'زمان‌بندی یادآوری پیامکی برای نوبت', category: 'clinic' },
  fn: async (ctx) => {
    const id = String(ctx.args?.id ?? '');
    const found = appointments.some((appointment) => appointment.id === id);
    if (!found) throw new Error(t('day.cancelBlocked'));
    appointments = appointments.map((appointment) =>
      appointment.id === id ? { ...appointment, reminder: 'sms' } : appointment,
    );
    renderDay();
    analytics.track('reminder.scheduled', { id });
    announceToast('info', t('booking.reminderToast', { id }));
  },
});

actions.register('booking.cancel', {
  metadata: { description: 'لغو نوبت و آزادسازی زمان', category: 'clinic' },
  fn: async (ctx) => {
    const id = String(ctx.args?.id ?? '');
    const result = cancelAppointment(appointments, id);
    if (!result.changed) throw new Error(t('day.cancelBlocked'));
    appointments = result.appointments;
    alternativeSlots = [];
    renderAlternatives();
    renderCalendar();
    renderDay();
    analytics.track('booking.cancelled', { id });
    announceToast('success', t('day.cancelledToast', { id }));
  },
});

// ── form actions + reset ─────────────────────────────────────────────────────

function resetBookingForm() {
  form.reset();
  if (patientInput) patientInput.value = '';
  if (phoneInput) phoneInput.value = '';
  if (notesInput) notesInput.value = '';
  if (doctorSelect) doctorSelect.value = DOCTORS[0].id;
  if (durationSelect) durationSelect.value = '30';
  renderTimeOptions('09:00');
  clearAlternatives();
}

$('appointment-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (form.signal.peek().submitting) return;
  form.setFormError(null);
  clearAlternatives();
  const values = form.getValues();
  const draft = {
    patient: String(values.patient ?? '').trim(),
    phone: String(values.phone ?? '').trim(),
    doctorId: String(values.doctorId ?? ''),
    date: selectedDate,
    time: String(values.time ?? ''),
    duration: Number(values.duration),
    notes: String(values.notes ?? '').trim(),
  };
  void form
    .submit(async () => {
      await actions.execute('booking.create', { args: draft });
    })
    .then((ok) => {
      if (ok) resetBookingForm();
    });
});

$('booking-reset')?.addEventListener('click', () => {
  resetBookingForm();
  liveRegion.announce(t('booking.resetDone'));
});

// ── calendar controls + date picker ──────────────────────────────────────────

$('prev-month')?.addEventListener('click', () => {
  const next = shiftMonth(viewYear, viewMonth, -1);
  viewYear = next.year;
  viewMonth = next.month;
  renderCalendar();
});

$('next-month')?.addEventListener('click', () => {
  const next = shiftMonth(viewYear, viewMonth, 1);
  viewYear = next.year;
  viewMonth = next.month;
  renderCalendar();
});

$('today-button')?.addEventListener('click', () => {
  selectDate(TODAY);
});

processDatePicker(document.body, {});

const picker = $('date-picker');
picker?.addEventListener('change', (event) => {
  const raw = event?.detail?.value ?? picker.value;
  const normalized = normalizeDate(raw);
  if (normalized) selectDate(normalized);
});

// ── flags UI ─────────────────────────────────────────────────────────────────

const FLAG_CHECKBOXES = {
  reminders: 'flag-reminders',
  alternatives: 'flag-alternatives',
  summary: 'flag-summary',
  extended: 'flag-extended',
};

function syncFlagsCheckboxes() {
  for (const [key, id] of Object.entries(FLAG_CHECKBOXES)) {
    const el = $(id);
    if (el) el.checked = flag(key);
  }
}

function syncFlagsUi() {
  syncFlagsCheckboxes();
  renderTimeOptions(String(form.getValues().time ?? initialTime));
  renderDay();
  renderAlternatives();
}

function setFlag(key, value) {
  const name = FLAG_NAMES[key];
  if (flagOverrides[name]) flagOverrides[name]();
  flagOverrides[name] = flags.override(name, Boolean(value));
  // Flag overrides propagate through signals; flush the scheduler so the
  // dependent UI reacts synchronously in the same click.
  flushSync();
  syncFlagsUi();
  analytics.track('flag.changed', { flag: name, value: Boolean(value) });
  liveRegion.announce(
    t('flags.changed', {
      name: t(`flags.${key}`),
      state: t(value ? 'flags.on' : 'flags.off'),
    }),
  );
}

for (const [key, id] of Object.entries(FLAG_CHECKBOXES)) {
  const el = $(id);
  if (!el) continue;
  el.addEventListener('change', () => setFlag(key, el.checked));
}

// ── analytics + action log panels ────────────────────────────────────────────

function renderAnalytics() {
  const checkbox = $('analytics-consent');
  const granted = analytics.hasConsent();
  if (checkbox) checkbox.checked = granted;
  setText('analytics-status', t(granted ? 'analytics.granted' : 'analytics.denied'));
  const host = $('analytics-events');
  if (!host) return;
  const recent = analyticsEvents.slice(-6).map((event) => `${event.type}: ${event.name}`);
  if (recent.length === 0) host.replaceChildren(h('li', { text: t('analytics.empty') }));
  else host.replaceChildren(...recent.map((line) => h('li', { text: line })));
}

$('analytics-consent')?.addEventListener('change', (event) => {
  const granted = Boolean(event.target.checked);
  analytics.setConsent(granted);
  try {
    storage.set('analytics-consent', { value: granted });
  } catch {
    /* storage is best-effort in the demo */
  }
  if (granted) analytics.track('consent.granted', { page: 'clinic' });
  renderAnalytics();
  liveRegion.announce(t(granted ? 'analytics.consentGranted' : 'analytics.consentRevoked'));
});

// ── static labels + full refresh (locale / theme) ────────────────────────────

function applyLabels(resolvedTheme) {
  const locale = currentLocale();
  const rtl = locale === 'fa';
  document.documentElement.lang = locale;
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';

  setText('app-heading', t('app.title'));
  setText('back-link', t('nav.back'));

  const langBtn = $('lang-toggle');
  if (langBtn) {
    langBtn.textContent = rtl ? 'EN' : 'فا';
    // Include the visible text in the accessible name (WCAG 2.5.3 label-in-name).
    langBtn.setAttribute('aria-label', `${t('nav.lang')} — ${langBtn.textContent}`);
  }
  const themeBtn = $('theme-toggle');
  if (themeBtn) {
    const dark = (resolvedTheme ?? theme.resolved.get()) === 'dark';
    themeBtn.textContent = dark ? '☀️' : '🌙';
    themeBtn.setAttribute('aria-label', t(dark ? 'theme.toLight' : 'theme.toDark'));
  }

  setText('stats-title', t('stats.heading'));
  setText('stat-total-label', t('stats.total'));
  setText('stat-active-label', t('stats.active'));
  setText('stat-cancelled-label', t('stats.cancelled'));
  setText('stat-doctors-label', t('stats.doctors'));

  setText('calendar-title', t('calendar.title'));
  setAttr('prev-month', 'aria-label', t('calendar.prev'));
  setAttr('next-month', 'aria-label', t('calendar.next'));
  setText('today-button', t('calendar.today'));
  setText('date-picker-label', t('calendar.picker'));

  const pickerEl = $('date-picker');
  if (pickerEl) {
    pickerEl.locale = rtl ? 'fa' : 'en';
    pickerEl.setAttribute('calendar', 'jalali');
    pickerEl.setAttribute('first-day', '6');
    pickerEl.setAttribute('format', 'YYYY/MM/DD');
    pickerEl.setAttribute('aria-label', t('calendar.picker'));
  }
  syncPicker();

  setText('day-card-title', t('day.title'));
  setText('day-closed-note', t('day.closed'));
  setText('appointments-empty', t('day.empty'));

  setText('booking-title', t('booking.title'));
  setText('booking-subtitle', t('booking.subtitle'));
  setText('label-patient', t('booking.patient'));
  setText('label-phone', t('booking.phone'));
  setText('label-doctor', t('booking.doctor'));
  setText('label-duration', t('booking.duration'));
  setText('label-date', t('booking.date'));
  setText('label-time', t('booking.time'));
  setText('label-notes', t('booking.notes'));
  setText('booking-reset', t('booking.reset'));
  setText('booking-submit-label', t('booking.submit'));
  setSubmitIcon();
  setAttr('patient-input', 'placeholder', t('booking.patientPlaceholder'));
  setAttr('phone-input', 'placeholder', t('booking.phonePlaceholder'));
  setAttr('notes-input', 'placeholder', t('booking.notesPlaceholder'));
  setText('alternatives-title', t('booking.alternatives'));

  setText('flags-title', t('flags.title'));
  setText('flags-subtitle', t('flags.subtitle'));
  setText('label-flag-reminders', t('flags.reminders'));
  setText('label-flag-alternatives', t('flags.alternatives'));
  setText('label-flag-summary', t('flags.summary'));
  setText('label-flag-extended', t('flags.extended'));

  setText('analytics-title', t('analytics.title'));
  setText('label-analytics-consent', t('analytics.consent'));
  setText('action-log-title', t('actions.title'));

  renderDoctorOptions();
  renderDurationOptions();
  renderTimeOptions();
  renderCalendar();
  renderDay();
  renderAlternatives();
  updateFormDateLabel();
  renderAnalytics();
  renderActions();
  syncFlagsCheckboxes();
}

// ── shell wiring (theme, language) ───────────────────────────────────────────

$('theme-toggle')?.addEventListener('click', () => {
  theme.toggle();
});

$('lang-toggle')?.addEventListener('click', () => {
  const next = currentLocale() === 'fa' ? 'en' : 'fa';
  void i18n.setLocale(next).catch(() => {});
});

effect(() => {
  const locale = i18n.locale.get();
  const resolved = theme.resolved.get();
  void locale;
  untrack(() => applyLabels(resolved));
});

// ── boot ─────────────────────────────────────────────────────────────────────

document.documentElement.lang = i18n.locale.get();
document.documentElement.dir = i18n.locale.get() === 'fa' ? 'rtl' : 'ltr';
applyLabels();
queueMicrotask(() => {
  window.__ZENITH_CLINIC_READY__ = true;
});
