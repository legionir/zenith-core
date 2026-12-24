// Clinic demo (demos/clinic) in a real browser: Jalali calendar + date-picker,
// booking form validation, doctor/patient conflicts, alternative slots, cancel,
// feature flags gating an action through middleware, consent-gated analytics,
// locale and theme switching.
import { test, expect, type Page } from '@playwright/test';
import { attachDiags, waitReady, type PageDiags } from './helpers';

const READY = '__ZENITH_CLINIC_READY__';

async function openApp(page: Page): Promise<PageDiags> {
  const diags = attachDiags(page);
  await page.goto('/demos/clinic/index.html');
  await waitReady(page, READY, diags);
  return diags;
}

async function pickDate(page: Page, value: string) {
  await page.evaluate((next) => {
    const picker = document.getElementById('date-picker') as HTMLElement & { value: string };
    picker.value = next;
    picker.dispatchEvent(new CustomEvent('change', { detail: { value: next }, bubbles: true }));
  }, value);
}

test('Jalali calendar and date picker select days; Fridays are disabled', async ({ page }) => {
  const diags = await openApp(page);

  await expect(page.locator('#month-label')).toHaveText('دی ۱۴۰۵');
  await expect(page.locator('#selected-date-label')).toContainText('پنجشنبه');
  await expect(page.locator('#selected-date-label')).toContainText('۳ دی ۱۴۰۵');
  await expect(page.locator('#appointments-list li.appt')).toHaveCount(5);
  await expect(page.locator('.appt[data-appt-id="A-1001"]')).toHaveAttribute(
    'data-status',
    'confirmed',
  );
  await expect(page.locator('.appt[data-appt-id="A-1004"]')).toHaveAttribute(
    'data-status',
    'cancelled',
  );

  // Fridays are closed and cannot be picked from the grid.
  await expect(page.locator('button.cal-day[data-date="1405/10/04"]')).toBeDisabled();
  await expect(page.locator('button.cal-day[data-date="1405/10/18"]')).toBeDisabled();

  // Selecting a day from the grid updates the day view and the date picker.
  await page.click('button.cal-day[data-date="1405/10/05"]');
  await expect(page.locator('#selected-date-label')).toContainText('شنبه');
  await expect(page.locator('#selected-date-label')).toContainText('۵ دی ۱۴۰۵');
  await expect(page.locator('button.cal-day[data-date="1405/10/05"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('#appointments-list li.appt')).toHaveCount(1);
  await expect(page.locator('.appt[data-appt-id="A-1006"]')).toBeVisible();
  const pickerValue = await page.evaluate(
    () => (document.getElementById('date-picker') as HTMLElement & { value: string }).value,
  );
  expect(pickerValue).toMatch(/1405\/10\/05|۱۴۰۵\/۱۰\/۰۵/);

  // Month navigation.
  await page.click('#prev-month');
  await expect(page.locator('#month-label')).toHaveText('آذر ۱۴۰۵');
  await page.click('#next-month');
  await expect(page.locator('#month-label')).toHaveText('دی ۱۴۰۵');
  await page.click('#today-button');
  await expect(page.locator('#selected-date-label')).toContainText('۳ دی ۱۴۰۵');
  await expect(page.locator('#appointments-list li.appt')).toHaveCount(5);

  // The zen-date-picker change event selects the day (10 دی has no seed bookings).
  await pickDate(page, '1405/10/10');
  await expect(page.locator('#selected-date-label')).toContainText('۱۰ دی ۱۴۰۵');
  await expect(page.locator('#appointments-empty')).toBeVisible();
  await expect(page.locator('#appointments-list li.appt')).toHaveCount(0);

  expect(diags.pageErrors).toEqual([]);
});

test('booking validates fields, blocks conflicts, suggests alternatives and schedules a reminder', async ({
  page,
}) => {
  const diags = await openApp(page);

  // Empty submit: required field error, nothing booked.
  await page.click('#booking-submit');
  await expect(page.locator('#patient-error')).toHaveText('این فیلد الزامی است');
  await expect(page.locator('#booking-error')).toBeHidden();
  await expect(page.locator('#appointments-list li.appt')).toHaveCount(5);

  // Doctor conflict: Dr. Ahmadi has A-1001 at 09:00 on 1405/10/03.
  await page.fill('#patient-input', 'زهرا کریمی');
  await page.selectOption('#doctor-select', 'dr-ahmadi');
  await page.selectOption('#time-select', '09:00');
  await page.click('#booking-submit');
  await expect(page.locator('#booking-error')).toBeVisible();
  await expect(page.locator('#booking-error')).toContainText(
    'این پزشک در این زمان نوبت دیگری دارد.',
  );
  await expect(page.locator('#alternatives')).toBeVisible();
  const alternatives = page.locator('#alternatives-list .alt-btn');
  expect(await alternatives.count()).toBeGreaterThan(0);
  await expect(alternatives.first()).toHaveAttribute('data-alt-date', '1405/10/03');
  const altTime = await alternatives.first().getAttribute('data-alt-time');
  expect(altTime).toBeTruthy();
  expect(altTime).not.toBe('09:00');

  // Applying the alternative fills the form and clears the conflict state.
  await alternatives.first().click();
  await expect(page.locator('#time-select')).toHaveValue(altTime ?? '');
  await expect(page.locator('#alternatives')).toBeHidden();
  await expect(page.locator('#booking-error')).toBeHidden();

  await page.click('#booking-submit');
  await expect(page.locator('#appointments-list li.appt')).toHaveCount(6);
  const booked = page.locator('#appointments-list .appt', { hasText: 'زهرا کریمی' });
  await expect(booked).toHaveAttribute('data-time', altTime ?? '');
  await expect(booked).toContainText('زهرا کریمی');
  await expect(booked).toContainText('یادآوری پیامکی');
  await expect(page.locator('#patient-input')).toHaveValue('');
  await expect(
    page.locator('#action-log li[data-action-name="booking.create"][data-action-status="done"]'),
  ).not.toHaveCount(0);
  await expect(
    page.locator('#action-log li[data-action-name="clinic.reminders"][data-action-status="done"]'),
  ).toHaveCount(1);

  // Patient conflict: Sara already has A-1001 at 09:00 with another doctor.
  await page.fill('#patient-input', 'سارا محمدی');
  await page.selectOption('#doctor-select', 'dr-nikaei');
  await page.selectOption('#time-select', '09:00');
  await page.click('#booking-submit');
  await expect(page.locator('#booking-error')).toContainText(
    'این بیمار در این زمان نوبت دیگری دارد.',
  );
  await expect(page.locator('#alternatives')).toBeVisible();

  // Past dates and Fridays are rejected by the pure schedule policy.
  await pickDate(page, '1405/10/02');
  await page.fill('#patient-input', 'تست گذشته');
  await page.selectOption('#doctor-select', 'dr-ahmadi');
  await page.selectOption('#time-select', '15:00');
  await page.click('#booking-submit');
  await expect(page.locator('#booking-error')).toContainText(
    'نمی‌توان برای روزهای گذشته نوبت ثبت کرد.',
  );

  await pickDate(page, '1405/10/04');
  await expect(page.locator('#day-closed-note')).toBeVisible();
  await page.click('#booking-submit');
  await expect(page.locator('#booking-error')).toContainText(
    'جمعه‌ها کلینیک تعطیل است؛ روز دیگری انتخاب کنید.',
  );

  expect(diags.pageErrors).toEqual([]);
});

test('cancelling an appointment frees the slot for reuse', async ({ page }) => {
  const diags = await openApp(page);

  await expect(page.locator('#stat-active')).toHaveText('۴');
  await expect(page.locator('#stat-cancelled')).toHaveText('۱');

  await page.click('.appt[data-appt-id="A-1001"] button[data-cancel-id="A-1001"]');
  await expect(page.locator('.appt[data-appt-id="A-1001"]')).toHaveAttribute(
    'data-status',
    'cancelled',
  );
  await expect(
    page.locator('.appt[data-appt-id="A-1001"] button[data-cancel-id="A-1001"]'),
  ).toBeDisabled();
  await expect(page.locator('#stat-active')).toHaveText('۳');
  await expect(page.locator('#stat-cancelled')).toHaveText('۲');
  await expect(page.locator('#toasts')).toContainText('A-1001');
  await expect(
    page.locator('#action-log li[data-action-name="booking.cancel"][data-action-status="done"]'),
  ).not.toHaveCount(0);

  // The cancelled 09:00 slot (same patient, same doctor) can be booked again.
  await page.fill('#patient-input', 'سارا محمدی');
  await page.selectOption('#doctor-select', 'dr-ahmadi');
  await page.selectOption('#time-select', '09:00');
  await page.click('#booking-submit');
  await expect(page.locator('#appointments-list li.appt')).toHaveCount(6);
  await expect(page.locator('.appt[data-time="09:00"]')).toHaveCount(2);
  await expect(page.locator('.appt[data-time="09:00"][data-status="confirmed"]')).toContainText(
    'سارا محمدی',
  );
  await expect(page.locator('#stat-active')).toHaveText('۴');
  await expect(page.locator('#stat-cancelled')).toHaveText('۲');

  expect(diags.pageErrors).toEqual([]);
});

test('feature flags change behavior live (summary, extended hours, reminder gate, alternatives)', async ({
  page,
}) => {
  const diags = await openApp(page);

  await expect(page.locator('#flag-reminders')).toBeChecked();
  await expect(page.locator('#flag-alternatives')).toBeChecked();
  await expect(page.locator('#flag-summary')).toBeChecked();
  await expect(page.locator('#flag-extended')).not.toBeChecked();
  await expect(page.locator('#day-summary-card')).toBeVisible();
  await expect(page.locator('#time-select option')).toHaveCount(16);
  await expect(page.locator('#time-select option[value="20:00"]')).toHaveCount(0);

  // Summary flag hides the day summary.
  await page.uncheck('#flag-summary');
  await expect(page.locator('#day-summary-card')).toBeHidden();
  await page.check('#flag-summary');
  await expect(page.locator('#day-summary-card')).toBeVisible();

  // Extended hours add evening slots (until 21:00) and allow a 20:00 booking.
  await page.check('#flag-extended');
  await expect(page.locator('#time-select option')).toHaveCount(20);
  await expect(page.locator('#time-select option[value="20:30"]')).toHaveCount(1);
  await page.fill('#patient-input', 'بیمار شبانه');
  await page.selectOption('#doctor-select', 'dr-ahmadi');
  await page.selectOption('#time-select', '20:00');
  await page.click('#booking-submit');
  await expect(page.locator('#appointments-list')).toContainText('بیمار شبانه');
  await expect(
    page.locator('#action-log li[data-action-name="clinic.reminders"][data-action-status="done"]'),
  ).toHaveCount(1);
  await page.uncheck('#flag-extended');
  await expect(page.locator('#time-select option')).toHaveCount(16);

  // Reminder flag off: booking still succeeds but the reminder action is blocked by middleware.
  await page.uncheck('#flag-reminders');
  await page.fill('#patient-input', 'بدون یادآوری');
  await page.selectOption('#doctor-select', 'dr-nikaei');
  await page.selectOption('#time-select', '17:00');
  await page.click('#booking-submit');
  await expect(page.locator('#appointments-list')).toContainText('بدون یادآوری');
  const newRow = page.locator('.appt', { hasText: 'بدون یادآوری' });
  await expect(newRow).not.toContainText('یادآوری پیامکی');
  const blocked = page.locator(
    '#action-log li[data-action-name="clinic.reminders"][data-action-status="blocked"]',
  );
  await expect(blocked).toHaveCount(1);
  await expect(blocked).toContainText('پرچم یادآوری خاموش است.');

  // Alternatives flag off: conflicts still report errors but no suggestions are shown.
  await page.uncheck('#flag-alternatives');
  await page.fill('#patient-input', 'تعارض');
  await page.selectOption('#doctor-select', 'dr-ahmadi');
  await page.selectOption('#time-select', '09:30');
  await page.click('#booking-submit');
  await expect(page.locator('#booking-error')).toContainText(
    'این پزشک در این زمان نوبت دیگری دارد.',
  );
  await expect(page.locator('#alternatives')).toBeHidden();
  await page.check('#flag-alternatives');
  await page.click('#booking-submit');
  await expect(page.locator('#alternatives')).toBeVisible();
  expect(await page.locator('#alternatives-list .alt-btn').count()).toBeGreaterThan(0);

  expect(diags.pageErrors).toEqual([]);
});

test('analytics consent gates events; locale and theme switch', async ({ page }) => {
  const diags = await openApp(page);

  // No consent yet: nothing is recorded.
  await expect(page.locator('#analytics-consent')).not.toBeChecked();
  await expect(page.locator('#analytics-status')).toContainText('بدون رضایت');
  await expect(page.locator('#analytics-events')).toContainText('هنوز رویدادی ثبت نشده است.');

  await page.check('#analytics-consent');
  await expect(page.locator('#analytics-status')).toContainText('رضایت ثبت شده');
  await expect(page.locator('#analytics-events')).toContainText('consent.granted');

  await page.uncheck('#flag-summary');
  await expect(page.locator('#analytics-events')).toContainText('flag.changed');

  // Revoking consent stops recording new events.
  await page.uncheck('#analytics-consent');
  await expect(page.locator('#analytics-status')).toContainText('بدون رضایت');
  const before = await page.locator('#analytics-events').innerText();
  await page.check('#flag-summary');
  await expect(page.locator('#day-summary-card')).toBeVisible();
  const after = await page.locator('#analytics-events').innerText();
  expect(after).toBe(before);

  // Language switch (fa → en → fa) updates direction, title and calendar labels.
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.click('#lang-toggle');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#app-heading')).toHaveText('Zenith Clinic Booking');
  await expect(page.locator('#month-label')).toHaveText('Dey 1405');
  await expect(page.locator('#calendar-title')).toHaveText('Jalali calendar');
  await page.click('#lang-toggle');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
  await expect(page.locator('#app-heading')).toHaveText('کلینیک نوبت‌دهی Zenith');
  await expect(page.locator('#month-label')).toHaveText('دی ۱۴۰۵');

  // Theme toggle flips data-theme on <html>.
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme ?? '');
  await page.click('#theme-toggle');
  await expect.poll(theme).toBe('light');
  await page.click('#theme-toggle');
  await expect.poll(theme).toBe('dark');

  expect(diags.pageErrors).toEqual([]);
});
