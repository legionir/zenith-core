// demos/clinic-desk/src/mock-api.js
// In-browser mock REST API for the clinic appointments demo (@zenith/mock).
// Validation and business rules live here (server side of the mock), never
// only in the UI: duplicate slots, unknown doctors and invalid phone numbers
// are rejected with real 4xx responses.
import { createMockServer, rest, respond } from '@zenith/mock';

export const STATUSES = Object.freeze(['scheduled', 'done', 'canceled']);

export const DOCTORS = Object.freeze([
  Object.freeze({ id: 1, name: 'دکتر سارا محمدی', specialty: 'متخصص داخلی', room: 'اتاق ۱۰۲' }),
  Object.freeze({ id: 2, name: 'دکتر علی رضایی', specialty: 'قلب و عروق', room: 'اتاق ۲۰۵' }),
  Object.freeze({ id: 3, name: 'دکتر نگار کریمی', specialty: 'اطفال و نوزادان', room: 'اتاق ۱۰۸' }),
  Object.freeze({ id: 4, name: 'دکتر مهدی احمدی', specialty: 'پوست، مو و زیبایی', room: 'اتاق ۳۰۱' }),
]);

export const TIME_SLOTS = Object.freeze([
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '15:00', '15:30', '16:00', '16:30', '17:00',
]);

function isoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(base, days) {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return isoDate(next);
}

function seedPatients() {
  return [
    { id: 1, name: 'مریم رضایی', phone: '09121234567' },
    { id: 2, name: 'حسین کریمی', phone: '09351112233' },
    { id: 3, name: 'فاطمه احمدی', phone: '09904445566' },
    { id: 4, name: 'رضا نوری', phone: '09127778899' },
    { id: 5, name: 'زهرا موسوی', phone: '09363334455' },
  ];
}

function seedAppointments(now = new Date()) {
  const today = isoDate(now);
  const tomorrow = addDays(now, 1);
  const yesterday = addDays(now, -1);
  return [
    { id: 1001, patientName: 'مریم رضایی', patientPhone: '09121234567', doctorId: 1, date: today, time: '09:00', reason: 'پیگیری آزمایش خون', status: 'scheduled' },
    { id: 1002, patientName: 'حسین کریمی', patientPhone: '09351112233', doctorId: 2, date: today, time: '10:00', reason: 'تپش قلب و فشار خون', status: 'scheduled' },
    { id: 1003, patientName: 'فاطمه احمدی', patientPhone: '09904445566', doctorId: 3, date: today, time: '11:30', reason: 'واکسن کودک', status: 'done' },
    { id: 1004, patientName: 'رضا نوری', patientPhone: '09127778899', doctorId: 1, date: today, time: '15:30', reason: 'سرماخوردگی', status: 'scheduled' },
    { id: 1005, patientName: 'زهرا موسوی', patientPhone: '09363334455', doctorId: 4, date: today, time: '16:00', reason: 'مشاوره پوست', status: 'canceled' },
    { id: 1006, patientName: 'مریم رضایی', patientPhone: '09121234567', doctorId: 3, date: tomorrow, time: '09:30', reason: 'چکاپ سالانه', status: 'scheduled' },
    { id: 1007, patientName: 'حسین کریمی', patientPhone: '09351112233', doctorId: 2, date: tomorrow, time: '16:30', reason: 'نوار قلب', status: 'scheduled' },
    { id: 1008, patientName: 'رضا نوری', patientPhone: '09127778899', doctorId: 1, date: yesterday, time: '10:30', reason: 'معاینه عمومی', status: 'done' },
  ];
}

const PHONE_RE = /^09\d{9}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

export function validateAppointmentInput(body, doctorIds) {
  if (!body || typeof body !== 'object') return 'بدنهٔ درخواست نامعتبر است.';
  const patientName = String(body.patientName ?? '').trim();
  const patientPhone = String(body.patientPhone ?? '').trim();
  const doctorId = Number(body.doctorId);
  const date = String(body.date ?? '').trim();
  const time = String(body.time ?? '').trim();
  const reason = String(body.reason ?? '').trim();

  if (patientName.length < 3) return 'نام بیمار باید حداقل ۳ کاراکتر باشد.';
  if (!PHONE_RE.test(patientPhone)) return 'شمارهٔ موبایل باید ۱۱ رقم و با ۰۹ شروع شود.';
  if (!doctorIds.has(doctorId)) return 'پزشک انتخاب‌شده در کلینیک وجود ندارد.';
  if (!DATE_RE.test(date) || Number.isNaN(new Date(`${date}T12:00:00`).getTime())) {
    return 'تاریخ نوبت نامعتبر است.';
  }
  if (!TIME_RE.test(time)) return 'ساعت نوبت را انتخاب کنید.';
  if (reason.length > 240) return 'توضیح نباید بیشتر از ۲۴۰ کاراکتر باشد.';
  return null;
}

export function createClinicBackend({ latency = 140, now = () => new Date() } = {}) {
  let patients = seedPatients();
  let appointments = seedAppointments(now());
  let nextAppointmentId = 1010;
  let nextPatientId = 10;
  const doctorIds = new Set(DOCTORS.map((d) => d.id));

  const withDoctor = (appointment) => {
    const doctor = DOCTORS.find((d) => d.id === appointment.doctorId);
    return {
      ...appointment,
      doctorName: doctor?.name ?? 'نامشخص',
      doctorSpecialty: doctor?.specialty ?? '',
      room: doctor?.room ?? '',
    };
  };

  const computeStats = () => {
    const today = isoDate(now());
    const active = appointments.filter((a) => a.status !== 'canceled');
    return {
      todayCount: active.filter((a) => a.date === today).length,
      scheduled: appointments.filter((a) => a.status === 'scheduled').length,
      done: appointments.filter((a) => a.status === 'done').length,
      canceled: appointments.filter((a) => a.status === 'canceled').length,
      doctorsCount: DOCTORS.length,
      total: appointments.length,
    };
  };

  const routes = [
    rest.get('/api/doctors', () => respond({ json: { items: DOCTORS } })),

    rest.get('/api/patients', ({ url }) => {
      const q = (url.searchParams.get('q') ?? '').trim();
      const items = q
        ? patients.filter((p) => p.name.includes(q) || p.phone.includes(q))
        : patients;
      return respond({ json: { items } });
    }),

    rest.post('/api/patients', async ({ request }) => {
      const body = await request.json().catch(() => null);
      const name = String(body?.name ?? '').trim();
      const phone = String(body?.phone ?? '').trim();
      if (name.length < 3) return respond({ status: 422, json: { error: 'نام بیمار کوتاه است.' } });
      if (!PHONE_RE.test(phone)) return respond({ status: 422, json: { error: 'شمارهٔ موبایل نامعتبر است.' } });
      if (patients.some((p) => p.phone === phone)) {
        return respond({ status: 409, json: { error: 'بیماری با این شماره از قبل ثبت شده است.' } });
      }
      const patient = { id: nextPatientId++, name, phone };
      patients = [...patients, patient];
      return respond({ status: 201, json: { patient } });
    }),

    rest.get('/api/appointments', ({ url }) => {
      const status = url.searchParams.get('status') ?? '';
      const doctorId = Number(url.searchParams.get('doctorId') ?? 0);
      const date = url.searchParams.get('date') ?? '';
      let items = appointments.map(withDoctor);
      if (status && STATUSES.includes(status)) items = items.filter((a) => a.status === status);
      if (doctorId) items = items.filter((a) => a.doctorId === doctorId);
      if (date) items = items.filter((a) => a.date === date);
      items.sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)));
      return respond({ json: { items, total: items.length } });
    }),

    rest.post('/api/appointments', async ({ request }) => {
      const body = await request.json().catch(() => null);
      const invalid = validateAppointmentInput(body, doctorIds);
      if (invalid) return respond({ status: 422, json: { error: invalid } });
      if (!TIME_SLOTS.includes(body.time)) {
        return respond({ status: 422, json: { error: 'ساعت انتخاب‌شده در ساعات کاری کلینیک نیست.' } });
      }
      const duplicate = appointments.some(
        (a) => a.doctorId === Number(body.doctorId) && a.date === body.date && a.time === body.time && a.status !== 'canceled',
      );
      if (duplicate) {
        return respond({ status: 409, json: { error: 'این پزشک در این تاریخ و ساعت نوبت دیگری دارد.' } });
      }
      const appointment = {
        id: nextAppointmentId++,
        patientName: String(body.patientName).trim(),
        patientPhone: String(body.patientPhone).trim(),
        doctorId: Number(body.doctorId),
        date: String(body.date),
        time: String(body.time),
        reason: String(body.reason ?? '').trim(),
        status: 'scheduled',
      };
      appointments = [...appointments, appointment];
      if (!patients.some((p) => p.phone === appointment.patientPhone)) {
        patients = [...patients, { id: nextPatientId++, name: appointment.patientName, phone: appointment.patientPhone }];
      }
      return respond({ status: 201, json: { appointment: withDoctor(appointment) } });
    }),

    rest.patch('/api/appointments/:id', async ({ params, request }) => {
      const id = Number(params.id);
      const existing = appointments.find((a) => a.id === id);
      if (!existing) return respond({ status: 404, json: { error: 'نوبت موردنظر پیدا نشد.' } });
      const body = await request.json().catch(() => null);
      const nextStatus = body?.status;
      if (!STATUSES.includes(nextStatus)) {
        return respond({ status: 422, json: { error: 'وضعیت نوبت نامعتبر است.' } });
      }
      if (existing.status === 'canceled' && nextStatus !== 'canceled') {
        return respond({ status: 409, json: { error: 'نوبت لغوشده قابل تغییر وضعیت نیست.' } });
      }
      appointments = appointments.map((a) => (a.id === id ? { ...a, status: nextStatus } : a));
      return respond({ json: { appointment: withDoctor({ ...existing, status: nextStatus }) } });
    }),

    rest.delete('/api/appointments/:id', ({ params }) => {
      const id = Number(params.id);
      const existing = appointments.find((a) => a.id === id);
      if (!existing) return respond({ status: 404, json: { error: 'نوبت موردنظر پیدا نشد.' } });
      if (existing.status === 'scheduled') {
        return respond({ status: 409, json: { error: 'نوبت در انتظار را باید ابتدا لغو یا تکمیل کنید.' } });
      }
      appointments = appointments.filter((a) => a.id !== id);
      return respond({ json: { ok: true, deleted: id } });
    }),

    rest.get('/api/stats', () => respond({ json: computeStats() })),
  ];

  const server = createMockServer(routes, {
    baseURL: globalThis.location?.origin ?? 'http://localhost',
    latency,
    onUnhandledRequest: 'bypass',
    record: true,
  });

  return {
    server,
    reset() {
      patients = seedPatients();
      appointments = seedAppointments(now());
      nextAppointmentId = 1010;
      nextPatientId = 10;
      server.reset();
    },
    stats: computeStats,
  };
}
