// Clinic demo (demos/clinic) pure scheduling policy: Jalali date keys,
// working-hours/break/Friday rules, doctor and patient conflicts, cancelled
// slot reuse, alternative suggestions, month matrix and seed data.
import { describe, expect, it } from 'vitest';
import {
  BREAK,
  DOCTORS,
  DURATIONS,
  ERROR_CODES,
  SLOT_MINUTES,
  TODAY,
  WORK_WINDOWS,
  appointmentsForDate,
  cancelAppointment,
  compareDate,
  createAppointment,
  dateKey,
  dateLabel,
  dayLabel,
  doctorName,
  findDoctor,
  formatTime,
  formatTimeRange,
  isFriday,
  monthLabel,
  monthMatrix,
  nextAppointmentId,
  normalizeDate,
  parseDate,
  parseTime,
  seedAppointments,
  shiftMonth,
  slotTimes,
  summarizeDay,
  suggestSlots,
  validateBooking,
  weekdayLabels,
  weekdayOf,
  workingWindows,
} from '../../demos/clinic/src/schedule.js';

const VALID = {
  patient: 'زهرا کریمی',
  doctorId: 'dr-ahmadi',
  date: TODAY,
  time: '10:30',
  duration: 30,
};

describe('clinic — Jalali dates and calendar grid', () => {
  it('fixes the reference date (2026-12-24 = 1405/10/03, Thursday) and Friday = 1405/10/04', () => {
    expect(TODAY).toBe('1405/10/03');
    expect(weekdayOf(TODAY)).toBe(5); // Saturday = 0
    expect(weekdayOf('1405/10/04')).toBe(6);
    expect(isFriday('1405/10/04')).toBe(true);
    expect(isFriday(TODAY)).toBe(false);
    expect(weekdayOf('1405/10/05')).toBe(0); // Saturday
    expect(compareDate('1405/10/03', '1405/10/04')).toBeLessThan(0);
    expect(compareDate('1405/10/03', '1405/10/03')).toBe(0);
    expect(compareDate('1406/01/01', '1405/12/29')).toBeGreaterThan(0);
  });

  it('parses Persian and Latin digits and normalizes invalid input to null', () => {
    expect(parseDate('۱۴۰۵/۱۰/۰۳')).toEqual({ y: 1405, m: 10, d: 3 });
    expect(parseDate('1405/10/3')).toEqual({ y: 1405, m: 10, d: 3 });
    expect(normalizeDate('۱۴۰۵/۱۰/۰۳')).toBe(TODAY);
    expect(normalizeDate('1405/13/01')).toBeNull();
    expect(normalizeDate('1405/10/31')).toBeNull(); // Dey has 30 days
    expect(normalizeDate('')).toBeNull();
    expect(normalizeDate(null)).toBeNull();
    expect(dateKey({ y: 1405, m: 1, d: 5 })).toBe('1405/01/05');
  });

  it('builds a Saturday-first month matrix padded to whole weeks', () => {
    const weeks = monthMatrix(1405, 10);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    const cells = weeks.flat();
    const days = cells.filter(Boolean);
    expect(days).toHaveLength(30);
    expect(days[0]).toMatchObject({ day: 1, date: '1405/10/01', weekday: 3 });
    expect(days[29]).toMatchObject({ day: 30, date: '1405/10/30' });
    // leading padding equals the weekday of the 1st (Tuesday = 3)
    expect(weeks[0].slice(0, 3)).toEqual([null, null, null]);
    expect(weeks[0][3]).toMatchObject({ day: 1 });
    expect(weeks[0][6]).toMatchObject({ day: 4, isFriday: true, weekday: 6 });
    expect(days.filter((cell) => cell.isFriday).map((cell) => cell.day)).toEqual([4, 11, 18, 25]);
  });

  it('shifts months across year boundaries and localizes labels', () => {
    expect(shiftMonth(1405, 12, 1)).toEqual({ year: 1406, month: 1 });
    expect(shiftMonth(1405, 1, -1)).toEqual({ year: 1404, month: 12 });
    expect(shiftMonth(1405, 10, 2)).toEqual({ year: 1405, month: 12 });
    expect(monthLabel(1405, 10)).toBe('دی ۱۴۰۵');
    expect(monthLabel(1405, 10, 'en')).toBe('Dey 1405');
    expect(dayLabel(3)).toBe('۳');
    expect(dayLabel(3, 'en')).toBe('3');
    expect(weekdayLabels()).toHaveLength(7);
    expect(weekdayLabels()[0]).toBe('ش');
    expect(dateLabel(TODAY)).toContain('پنجشنبه');
    expect(dateLabel(TODAY)).toContain('۳');
    expect(dateLabel('bad')).toBe('');
  });
});

describe('clinic — working hours and validation codes', () => {
  it('exposes the roster, durations, windows and every validation code', () => {
    expect(DOCTORS.map((doctor) => doctor.id)).toEqual(['dr-ahmadi', 'dr-nikaei', 'dr-karimi']);
    expect(findDoctor('dr-karimi').specialty).toBe('متخصص قلب');
    expect(findDoctor('nope')).toBeNull();
    expect(doctorName('dr-ahmadi')).toBe('دکتر احمدی');
    expect(doctorName('dr-ahmadi', 'en')).toBe('Dr. Ahmadi');
    expect(doctorName('nope')).toBe('nope');
    expect(DURATIONS).toEqual([15, 30, 45, 60]);
    expect(SLOT_MINUTES).toBe(30);
    expect(BREAK).toEqual([780, 900]);
    expect(WORK_WINDOWS.base).toEqual([
      [540, 780],
      [900, 1140],
    ]);
    expect(workingWindows(true)).toEqual([
      [540, 780],
      [900, 1260],
    ]);
    for (const code of [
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
    ]) {
      expect(ERROR_CODES).toContain(code);
    }
  });

  it('parses/formats times and lists slot options', () => {
    expect(parseTime('09:00')).toBe(540);
    expect(parseTime('۹:۳۰')).toBe(570);
    expect(parseTime('18:45')).toBe(1125);
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('9')).toBeNull();
    expect(parseTime(600)).toBe(600);
    expect(formatTime(540)).toBe('09:00');
    expect(formatTime(1125)).toBe('18:45');
    expect(formatTimeRange(540, 45)).toBe('09:00–09:45');
    const base = slotTimes(false);
    expect(base).toHaveLength(16);
    expect(base[0]).toBe('09:00');
    expect(base[7]).toBe('12:30');
    expect(base[8]).toBe('15:00');
    expect(base[15]).toBe('18:30');
    expect(base).not.toContain('13:00');
    const extended = slotTimes(true);
    expect(extended).toHaveLength(20);
    expect(extended[extended.length - 1]).toBe('20:30');
    expect(extended).toContain('19:00');
  });

  it('rejects malformed drafts with the matching code', () => {
    const code = (draft, options) => validateBooking(draft, seedAppointments(), options).code;
    expect(validateBooking(VALID, seedAppointments())).toEqual({
      ok: true,
      code: null,
      conflicts: [],
    });
    expect(code({ ...VALID, patient: 'ز' })).toBe('invalid-patient');
    expect(code({ ...VALID, doctorId: 'ghost' })).toBe('invalid-doctor');
    expect(code({ ...VALID, date: '1405/13/01' })).toBe('invalid-date');
    expect(code({ ...VALID, time: '25:00' })).toBe('invalid-time');
    expect(code({ ...VALID, duration: 20 })).toBe('invalid-duration');
    expect(code({ ...VALID, date: '1405/10/02', time: '17:00' })).toBe('past');
    expect(code({ ...VALID, date: '1405/10/04', time: '10:00' })).toBe('weekend');
    expect(code({ ...VALID, time: '12:45' })).toBe('outside-hours'); // ends during break
    expect(code({ ...VALID, time: '13:00' })).toBe('break');
    expect(code({ ...VALID, time: '13:30' })).toBe('break');
    expect(code({ ...VALID, time: '14:45' })).toBe('break');
    expect(code({ ...VALID, time: '08:30' })).toBe('outside-hours');
    expect(code({ ...VALID, time: '18:45' })).toBe('outside-hours');
    expect(code({ ...VALID, time: '19:00' })).toBe('outside-hours');
    expect(code({ ...VALID, time: '19:00' }, { extendedHours: true })).toBeNull();
    expect(code({ ...VALID, time: '20:30', duration: 30 }, { extendedHours: true })).toBeNull();
    expect(code({ ...VALID, time: '20:30', duration: 45 }, { extendedHours: true })).toBe(
      'outside-hours',
    );
    expect(code({ ...VALID, time: '20:00', duration: 60 }, { extendedHours: true })).toBeNull();
  });

  it('flags doctor conflicts without counting cancelled appointments', () => {
    const appointments = seedAppointments();
    const conflict = validateBooking({ ...VALID, time: '09:00' }, appointments);
    expect(conflict.ok).toBe(false);
    expect(conflict.code).toBe('doctor-conflict');
    expect(conflict.conflicts.map((item) => item.id)).toEqual(['A-1001']);
    // 09:15 overlaps both 09:00–09:30 and 09:30–10:00 visits
    const double = validateBooking({ ...VALID, time: '09:15' }, appointments);
    expect(double.code).toBe('doctor-conflict');
    expect(double.conflicts.map((item) => item.id)).toEqual(['A-1001', 'A-1002']);
    // A-1004 at 11:00 was cancelled, so the same slot is free again
    expect(validateBooking({ ...VALID, time: '11:00' }, appointments)).toEqual({
      ok: true,
      code: null,
      conflicts: [],
    });
    // another doctor at the same time is fine
    expect(
      validateBooking({ ...VALID, doctorId: 'dr-nikaei', time: '09:00' }, appointments).ok,
    ).toBe(true);
    // 10:00–10:45 belongs to Dr. Karimi, so 10:30 is free for Dr. Ahmadi but blocked for her
    expect(validateBooking({ ...VALID, time: '10:30' }, appointments).ok).toBe(true);
    expect(
      validateBooking({ ...VALID, doctorId: 'dr-karimi', time: '10:30' }, appointments).code,
    ).toBe('doctor-conflict');
  });

  it('flags the same patient being booked at the same time across doctors', () => {
    const appointments = seedAppointments();
    const result = validateBooking(
      {
        patient: 'سارا محمدی',
        doctorId: 'dr-ahmadi',
        date: '1405/10/05',
        time: '15:00',
        duration: 30,
      },
      appointments,
    );
    expect(result.ok).toBe(false);
    expect(result.code).toBe('patient-conflict');
    expect(result.conflicts.map((item) => item.id)).toEqual(['A-1006']);
    // ignoreId allows editing the same appointment without self-conflict
    expect(
      validateBooking({ ...VALID, time: '09:00' }, appointments, { ignoreId: 'A-1001' }).ok,
    ).toBe(true);
  });
});

describe('clinic — create, cancel, alternatives and seed', () => {
  it('creates normalized appointments without mutating the input list', () => {
    const appointments = seedAppointments();
    const draft = {
      patient: '  زهرا کریمی  ',
      phone: ' 09120000009 ',
      doctorId: 'dr-ahmadi',
      date: '۱۴۰۵/۱۰/۰۳',
      time: '۱۰:۳۰',
      duration: '30',
      notes: '  آزمایش ',
    };
    const before = JSON.stringify(appointments);
    const result = createAppointment(draft, appointments);
    expect(result.ok).toBe(true);
    expect(result.appointment).toEqual({
      id: 'A-1008',
      patient: 'زهرا کریمی',
      phone: '09120000009',
      doctorId: 'dr-ahmadi',
      date: '1405/10/03',
      time: '10:30',
      duration: 30,
      notes: 'آزمایش',
      status: 'confirmed',
      source: 'clinic',
    });
    expect(result.appointments).toHaveLength(appointments.length + 1);
    expect(JSON.stringify(appointments)).toBe(before);
    expect(nextAppointmentId(appointments)).toBe('A-1008');
    expect(nextAppointmentId([])).toBe('A-1001');

    const rejected = createAppointment({ ...draft, time: '09:00' }, appointments);
    expect(rejected.ok).toBe(false);
    expect(rejected.code).toBe('doctor-conflict');
    expect(rejected.appointment).toBeUndefined();
  });

  it('cancels appointments immutably and is idempotent', () => {
    const appointments = seedAppointments();
    const first = cancelAppointment(appointments, 'A-1001');
    expect(first.changed).toBe(true);
    expect(first.appointments.find((item) => item.id === 'A-1001').status).toBe('cancelled');
    expect(appointments.find((item) => item.id === 'A-1001').status).toBe('confirmed');
    const second = cancelAppointment(first.appointments, 'A-1001');
    expect(second.changed).toBe(false);
    expect(second.appointments).toEqual(first.appointments);
    expect(cancelAppointment(appointments, 'A-9999').changed).toBe(false);
    // the freed slot can now be booked
    expect(validateBooking({ ...VALID, time: '09:00' }, first.appointments).ok).toBe(true);
  });

  it('filters a day sorted by time and summarizes active/cancelled/doctors', () => {
    const appointments = seedAppointments();
    const day = appointmentsForDate(appointments, '۱۴۰۵/۱۰/۰۳');
    expect(day.map((item) => item.id)).toEqual(['A-1001', 'A-1002', 'A-1003', 'A-1004', 'A-1005']);
    expect(day.map((item) => item.time)).toEqual(['09:00', '09:30', '10:00', '11:00', '16:00']);
    expect(summarizeDay(appointments, TODAY)).toEqual({
      total: 5,
      active: 4,
      cancelled: 1,
      doctors: 3,
    });
    expect(appointmentsForDate(appointments, 'bad')).toEqual([]);
    expect(summarizeDay(appointments, '1405/10/07')).toEqual({
      total: 0,
      active: 0,
      cancelled: 0,
      doctors: 0,
    });
  });

  it('seeds seven appointments and every active one satisfies the policy', () => {
    const appointments = seedAppointments();
    expect(appointments.map((item) => item.id)).toEqual([
      'A-1001',
      'A-1002',
      'A-1003',
      'A-1004',
      'A-1005',
      'A-1006',
      'A-1007',
    ]);
    for (const appointment of appointments) {
      const check = validateBooking(appointment, appointments, { ignoreId: appointment.id });
      expect(check.ok, `${appointment.id} ${check.code}`).toBe(true);
    }
    expect(appointments.filter((item) => item.status === 'cancelled')).toHaveLength(1);
    expect(seedAppointments()).not.toBe(appointments);
    expect(seedAppointments()).toEqual(appointments);
  });

  it('suggests free alternatives on the same day before later days', () => {
    const appointments = seedAppointments();
    const draft = { ...VALID, time: '09:00' };
    const slots = suggestSlots(draft, appointments);
    expect(slots).toHaveLength(4);
    expect(slots[0]).toEqual({ date: TODAY, time: '10:00', endTime: '10:30', duration: 30 });
    expect(slots[1]).toEqual({ date: TODAY, time: '10:30', endTime: '11:00', duration: 30 });
    expect(slots[2]).toEqual({ date: TODAY, time: '11:00', endTime: '11:30', duration: 30 });
    for (const slot of slots) {
      expect(slot.date).toBe(TODAY);
      expect(slot.time).not.toBe('09:00');
      const check = validateBooking({ ...draft, ...slot }, appointments);
      expect(check.ok, `${slot.time} ${check.code}`).toBe(true);
    }
    // A full morning for a 60-minute visit with Dr. Ahmadi skips to the afternoon
    const long = suggestSlots({ ...draft, duration: 60 }, appointments, { limit: 2 });
    expect(long).toHaveLength(2);
    expect(long[0]).toMatchObject({ date: TODAY, time: '10:00', duration: 60 });
    // limit 0 returns nothing; invalid base date falls back to today
    expect(suggestSlots(draft, appointments, { limit: 0 })).toEqual([]);
    expect(
      suggestSlots({ ...draft, date: 'bad', time: '09:00' }, appointments).length,
    ).toBeGreaterThan(0);
    // extended hours add late-evening suggestions when earlier slots run out
    const late = suggestSlots({ ...draft, date: '1405/10/07', time: '09:00' }, appointments, {
      limit: 100,
      extendedHours: true,
    });
    expect(late.some((slot) => slot.time === '19:00')).toBe(true);
    expect(late.some((slot) => slot.date === '1405/10/11')).toBe(false); // Friday skipped
    // no suggestion ever lands on Friday or before today
    for (const slot of late) {
      expect(isFriday(slot.date)).toBe(false);
      expect(compareDate(slot.date, TODAY)).toBeGreaterThanOrEqual(0);
    }
  });
});
