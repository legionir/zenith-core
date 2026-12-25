// demos/clinic-desk/src/main.js — clinic reception & appointments demo.
//
// A standalone vanilla-JS app built only from Zenith UI Kit web components,
// the UI Kit reactivity bridge (zenSignal / zenEffect / zenBatch) and an
// in-browser mock REST API (`@zenith/mock`). All filtering, validation and
// business rules (duplicate slot, locked canceled appointments) are enforced
// by the mock backend, not just by the UI.
import {
  registerComponents,
  zenSignal,
  zenEffect,
  zenBatch,
  zenUntrack,
  ToastManager,
  UIManager,
  JalaliDate,
  ZenNumberFormat,
} from '../../shared/zenith-client';
import { api, esc, isoDate, faNumber } from '../../shared/dom.js';
import { createClinicBackend, TIME_SLOTS } from './mock-api.js';

// 1. Boot the in-page mock API (same code works with a real backend when the
//    `server.listen()` line is removed and the API is served over HTTP).
const backend = createClinicBackend({ latency: 160 });
backend.server.listen();

// 2. Register the Zenith web components before any element is queried.
registerComponents();

const STATUS_META = {
  scheduled: { label: 'در انتظار', variant: 'warning' },
  done: { label: 'انجام‌شده', variant: 'success' },
  canceled: { label: 'لغوشده', variant: 'destructive' },
};

const faTime = (time) => ZenNumberFormat.toFarsiDigits(time || '');

/** Format a Gregorian ISO date (YYYY-MM-DD) as a Jalali date. */
function faDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '—';
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
  return JalaliDate.fromGregorian(date).format('jYYYY/jMM/jDD');
}

// 3. DOM references.
const statsEl = document.getElementById('stats');
const statusFilters = document.getElementById('status-filters');
const onlyTodayBtn = document.getElementById('only-today');
const doctorFilter = document.getElementById('doctor-filter');
const countEl = document.getElementById('result-count');
const loadErrorEl = document.getElementById('load-error');
const table = document.getElementById('appointments-table');

const bookingDialog = document.getElementById('booking-dialog');
const newAppointmentBtn = document.getElementById('new-appointment');
const cancelBookingBtn = document.getElementById('cancel-booking');
const submitBookingBtn = document.getElementById('submit-booking');
const formError = document.getElementById('form-error');

const patientInput = document.getElementById('f-patient');
const phoneInput = document.getElementById('f-phone');
const doctorSelect = document.getElementById('f-doctor');
const datePicker = document.getElementById('f-date');
const timeSelect = document.getElementById('f-time');
const reasonInput = document.getElementById('f-reason');
const formFields = [patientInput, phoneInput, doctorSelect, datePicker, timeSelect, reasonInput];

// 4. Reactive state (signals backed by @zenith/state through the UI Kit bridge).
const state = {
  appointments: zenSignal([]),
  doctors: zenSignal([]),
  stats: zenSignal(null),
  status: zenSignal('all'),
  doctorId: zenSignal('0'),
  onlyToday: zenSignal(false),
  loading: zenSignal(true),
  loadError: zenSignal(''),
};

// 5. Table + stats are rendered from state through effects.
const columns = [
  {
    key: 'patientName',
    label: 'بیمار',
    sortable: true,
    render: (_val, row) =>
      `<div class="demo-cell-title">${esc(row.patientName)}</div>` +
      `<div class="demo-cell-sub demo-num">${esc(ZenNumberFormat.toFarsiDigits(row.patientPhone))}</div>`,
  },
  {
    key: 'doctorName',
    label: 'پزشک',
    sortable: true,
    render: (_val, row) =>
      `<div class="demo-cell-title">${esc(row.doctorName)}</div>` +
      `<div class="demo-cell-sub">${esc(row.doctorSpecialty)} · ${esc(row.room)}</div>`,
  },
  {
    key: 'date',
    label: 'تاریخ',
    sortable: true,
    render: (_val, row) => `<span class="demo-num">${faDate(row.date)}</span>`,
  },
  {
    key: 'time',
    label: 'ساعت',
    sortable: true,
    render: (_val, row) => `<span class="demo-num">${faTime(row.time)}</span>`,
  },
  {
    key: 'status',
    label: 'وضعیت',
    render: (_val, row) => {
      const meta = STATUS_META[row.status] || { label: row.status, variant: 'default' };
      return `<zen-badge variant="${meta.variant}" size="sm">${esc(meta.label)}</zen-badge>`;
    },
  },
  {
    key: 'id',
    label: 'عملیات',
    render: (_val, row) => {
      if (row.status === 'scheduled') {
        return (
          `<div class="demo-actions">` +
          `<button type="button" class="demo-btn-xs demo-btn-xs--success" data-action="done" data-id="${row.id}">تکمیل</button>` +
          `<button type="button" class="demo-btn-xs demo-btn-xs--danger" data-action="cancel" data-id="${row.id}">لغو</button>` +
          `</div>`
        );
      }
      return (
        `<div class="demo-actions">` +
        `<button type="button" class="demo-btn-xs demo-btn-xs--danger" data-action="delete" data-id="${row.id}">حذف</button>` +
        `</div>`
      );
    },
  },
];

const toRow = (appt) => ({
  id: appt.id,
  patientName: appt.patientName,
  patientPhone: appt.patientPhone,
  doctorName: appt.doctorName,
  doctorSpecialty: appt.doctorSpecialty,
  room: appt.room,
  date: appt.date,
  time: appt.time,
  status: appt.status,
  reason: appt.reason,
});

table.columns = columns;

zenEffect(() => {
  const rows = state.appointments();
  const loading = state.loading();
  table.data = rows.map(toRow);
  countEl.textContent = loading ? 'در حال بارگذاری…' : `${faNumber(rows.length)} نوبت`;
});

zenEffect(() => {
  const error = state.loadError();
  loadErrorEl.hidden = !error;
  loadErrorEl.textContent = error;
});

zenEffect(() => {
  const stats = state.stats();
  if (!stats) {
    statsEl.innerHTML = '';
    return;
  }
  const cards = [
    { label: 'نوبت‌های امروز', value: stats.todayCount, trend: 'به‌جز نوبت‌های لغوشده' },
    { label: 'در انتظار', value: stats.scheduled, trend: 'نیازمند پیگیری پذیرش' },
    { label: 'انجام‌شده', value: stats.done, trend: 'تأییدشده توسط پزشک' },
    { label: 'لغوشده', value: stats.canceled, trend: `از مجموع ${faNumber(stats.total)} نوبت` },
  ];
  statsEl.innerHTML = cards
    .map(
      (card) =>
        `<zen-stat-card label="${esc(card.label)}" value="${esc(faNumber(card.value))}" trend-label="${esc(card.trend)}"></zen-stat-card>`,
    )
    .join('');
});

zenEffect(() => {
  const active = state.status();
  statusFilters.querySelectorAll('[data-status]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-status') === active));
  });
});

// 6. Data access.
const requestSeq = { appointments: 0, stats: 0 };

async function loadAppointments() {
  const seq = ++requestSeq.appointments;
  state.loading.set(true);
  const params = new URLSearchParams();
  const status = state.status();
  const doctorId = state.doctorId();
  if (status !== 'all') params.set('status', status);
  if (doctorId !== '0') params.set('doctorId', doctorId);
  if (state.onlyToday()) params.set('date', isoDate());
  const query = params.toString();

  try {
    const data = await api(`/api/appointments${query ? `?${query}` : ''}`);
    if (seq !== requestSeq.appointments) return; // a newer filter request won
    zenBatch(() => {
      state.appointments.set(data.items);
      state.loadError.set('');
      state.loading.set(false);
    });
  } catch (err) {
    if (seq !== requestSeq.appointments) return;
    zenBatch(() => {
      state.loading.set(false);
      state.loadError.set(err.message);
    });
    ToastManager.error(err.message);
  }
}

async function loadStats() {
  const seq = ++requestSeq.stats;
  try {
    const data = await api('/api/stats');
    if (seq !== requestSeq.stats) return;
    state.stats.set(data);
  } catch (err) {
    ToastManager.error(err.message);
  }
}

async function refreshAll() {
  await Promise.all([loadAppointments(), loadStats()]);
}

// 7. Toolbar interactions.
statusFilters.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-status]');
  if (!btn) return;
  const next = btn.getAttribute('data-status');
  if (state.status() === next) return;
  state.status.set(next);
  loadAppointments();
});

doctorFilter.addEventListener('change', () => {
  state.doctorId.set(doctorFilter.value);
  loadAppointments();
});

onlyTodayBtn.addEventListener('click', () => {
  const next = !state.onlyToday();
  state.onlyToday.set(next);
  onlyTodayBtn.setAttribute('aria-pressed', String(next));
  loadAppointments();
});

// 8. Row actions (event delegation survives the table re-rendering its rows).
async function patchStatus(row, status) {
  try {
    await api(`/api/appointments/${row.id}`, { method: 'PATCH', body: { status } });
    ToastManager.success(
      status === 'done'
        ? `نوبت ${row.patientName} تکمیل شد.`
        : `نوبت ${row.patientName} لغو شد.`,
    );
    await refreshAll();
  } catch (err) {
    ToastManager.error(err.message);
  }
}

table.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = Number(btn.getAttribute('data-id'));
  const row = zenUntrack(() => state.appointments()).find((a) => a.id === id);
  if (!row) return;

  if (action === 'done') {
    await patchStatus(row, 'done');
    return;
  }

  if (action === 'cancel') {
    const ok = await UIManager.confirm({
      title: 'لغو نوبت',
      message: `نوبت «${row.patientName}» با ${row.doctorName} در تاریخ ${faDate(row.date)} ساعت ${faTime(row.time)} لغو شود؟`,
      confirmText: 'لغو نوبت',
      cancelText: 'انصراف',
      type: 'danger',
    });
    if (ok) await patchStatus(row, 'canceled');
    return;
  }

  if (action === 'delete') {
    const ok = await UIManager.confirm({
      title: 'حذف نوبت',
      message: `نوبت ${STATUS_META[row.status]?.label ?? row.status} «${row.patientName}» برای همیشه حذف شود؟`,
      confirmText: 'حذف',
      cancelText: 'انصراف',
      type: 'danger',
    });
    if (!ok) return;
    try {
      await api(`/api/appointments/${row.id}`, { method: 'DELETE' });
      ToastManager.success('نوبت حذف شد.');
      await refreshAll();
    } catch (err) {
      ToastManager.error(err.message);
    }
  }
});

// 9. Booking dialog + form.
let submitting = false;

function setFormError(message) {
  formError.textContent = message || '';
  formError.hidden = !message;
}

function clearFieldErrors() {
  for (const field of formFields) field.removeAttribute('error');
  setFormError('');
}

function resetForm() {
  clearFieldErrors();
  patientInput.value = '';
  phoneInput.value = '';
  doctorSelect.value = '';
  datePicker.value = isoDate();
  timeSelect.value = '';
  reasonInput.value = '';
}

function openBooking() {
  resetForm();
  bookingDialog.show();
  // Move focus to the first field once the dialog is visible.
  requestAnimationFrame(() => patientInput.querySelector('input')?.focus());
}

newAppointmentBtn.addEventListener('click', openBooking);
cancelBookingBtn.addEventListener('click', () => bookingDialog.close());

// Clear each field's error as soon as the user edits it.
for (const field of formFields) {
  field.addEventListener('input', () => field.removeAttribute('error'));
  field.addEventListener('change', () => field.removeAttribute('error'));
}

// Normalise Persian/Arabic digits typed on a Persian keyboard to latin digits.
phoneInput.addEventListener('change', () => {
  const latin = ZenNumberFormat.toLatinDigits(phoneInput.value).replace(/\D/g, '').slice(0, 11);
  if (latin !== phoneInput.value) phoneInput.value = latin;
});

function validateFieldLevel(payload) {
  let valid = true;
  const fail = (field, message) => {
    field.setAttribute('error', message);
    valid = false;
  };

  if (payload.patientName.length < 3) fail(patientInput, 'نام بیمار باید حداقل ۳ کاراکتر باشد.');
  if (!/^09\d{9}$/.test(payload.patientPhone)) {
    fail(phoneInput, 'شمارهٔ موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
  }
  const doctorIds = new Set(zenUntrack(() => state.doctors()).map((d) => d.id));
  if (!doctorIds.has(payload.doctorId)) fail(doctorSelect, 'پزشک را انتخاب کنید.');
  if (!payload.date) fail(datePicker, 'تاریخ نوبت را انتخاب کنید.');
  if (!payload.time) fail(timeSelect, 'ساعت نوبت را انتخاب کنید.');
  return valid;
}

async function submitBooking() {
  if (submitting) return;
  clearFieldErrors();

  const payload = {
    patientName: patientInput.value.trim(),
    patientPhone: ZenNumberFormat.toLatinDigits(phoneInput.value.trim()),
    doctorId: Number(doctorSelect.value || 0),
    date: datePicker.value,
    time: timeSelect.value,
    reason: reasonInput.value.trim(),
  };

  if (!validateFieldLevel(payload)) {
    setFormError('لطفاً خطاهای مشخص‌شده را برطرف کنید.');
    return;
  }

  submitting = true;
  try {
    await api('/api/appointments', { method: 'POST', body: payload });
    bookingDialog.close();
    ToastManager.success('نوبت با موفقیت ثبت شد.');
    await refreshAll();
  } catch (err) {
    setFormError(err.message);
    if (err.status === 409 && /ساعت/.test(err.message)) {
      timeSelect.setAttribute('error', 'این ساعت برای این پزشک رزرو شده است.');
    }
    ToastManager.error(err.message);
  } finally {
    submitting = false;
  }
}

submitBookingBtn.addEventListener('click', submitBooking);
document.getElementById('booking-form').addEventListener('submit', (e) => {
  e.preventDefault();
  submitBooking();
});

// 10. Initial load: doctors, then appointments + stats.
async function init() {
  try {
    const data = await api('/api/doctors');
    const doctors = data.items ?? [];
    state.doctors.set(doctors);

    doctorSelect.options = doctors.map((d) => ({
      value: String(d.id),
      label: d.name,
      description: `${d.specialty} · ${d.room}`,
    }));
    timeSelect.options = TIME_SLOTS.map((slot) => ({
      value: slot,
      label: faTime(slot),
      description: slot < '12:00' ? 'نوبت صبح' : 'نوبت عصر',
    }));
    doctorFilter.innerHTML =
      '<option value="0">همهٔ پزشکان</option>' +
      doctors.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
  } catch (err) {
    state.loadError.set(err.message);
    ToastManager.error(err.message);
  }
  await refreshAll();
}

init();
