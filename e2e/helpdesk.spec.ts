// Helpdesk demo (demos/helpdesk) in a real browser: mock API auth/RBAC,
// ticket list (data-table), create (form), detail (virtual-list + suspense),
// reply, close, reports (charts), realtime pill, theme/i18n — plus the
// server-side 401/403/409 enforcement the UI gating must never replace.
// Needs built dists + the e2e server → validation phase.
import { test, expect, type Page } from '@playwright/test';
import { attachDiags, waitReady, type PageDiags } from './helpers';

const READY = '__ZENITH_HELPDESK_READY__';

async function openApp(page: Page): Promise<PageDiags> {
  const diags = attachDiags(page);
  await page.goto('/demos/helpdesk/index.html');
  await waitReady(page, READY, diags);
  return diags;
}

async function login(page: Page, email: string, password: string) {
  await page.fill('#login-email', email);
  await page.fill('#login-password', password);
  await page.click('#login-submit');
}

async function loginManager(page: Page) {
  await login(page, 'manager@example.com', 'manager123');
  await expect(page.locator('#session-bar')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#tickets-tbody tr')).toHaveCount(5, { timeout: 10_000 });
}

test('login shows the ticket list with pagination, filters and search', async ({ page }) => {
  const diags = await openApp(page);
  await expect(page.locator('#login-email')).toBeVisible();
  await expect(page.locator('#view-root')).toBeHidden();
  await loginManager(page);

  await expect(page.locator('#session-user')).toContainText('مدیر پشتیبانی');
  // "Page 1 of 3 — 14 tickets" (params are substituted verbatim, Latin digits).
  await expect(page.locator('#tickets-page')).toContainText('14');
  await expect(page.locator('#tickets-page')).toContainText('3');
  await expect(page.locator('#tickets-tbody tr')).toHaveCount(5);
  const firstId = await page.locator('#tickets-tbody tr').first().getAttribute('data-ticket-id');
  await page.click('#tickets-next');
  await expect(page.locator('#tickets-tbody tr').first()).not.toHaveAttribute(
    'data-ticket-id',
    firstId ?? '',
  );
  await page.click('#tickets-prev');
  await expect(page.locator('#tickets-tbody tr').first()).toHaveAttribute(
    'data-ticket-id',
    firstId ?? '',
  );

  // Column filter (data-table setColumnFilter): the 4 closed tickets fit one page.
  await page.selectOption('#filter-status', 'closed');
  await expect(page.locator('#tickets-tbody tr')).toHaveCount(4);
  await page.click('#clear-filters');
  await expect(page.locator('#tickets-tbody tr')).toHaveCount(5);

  // Global search.
  await page.fill('#ticket-search', 'فاکتور');
  await expect(page.locator('#tickets-tbody tr')).toHaveCount(1);
  await expect(page.locator('#tickets-tbody')).toContainText('#1003');
  await page.click('#clear-filters');
  await expect(page.locator('#tickets-tbody tr')).toHaveCount(5);

  // Sorting toggles aria-sort on the header cell.
  const idHeader = page.locator('thead th').first();
  await expect(idHeader).toHaveAttribute('aria-sort', 'none');
  await idHeader.locator('button').click();
  await expect(idHeader).toHaveAttribute('aria-sort', 'ascending');

  // Realtime (mock WS first-message auth) reaches the open state.
  await expect(page.locator('#realtime-status')).toHaveAttribute('data-status', 'open', {
    timeout: 8_000,
  });

  expect(diags.pageErrors).toEqual([]);
});

test('create → reply → close flow end to end', async ({ page }) => {
  const diags = await openApp(page);
  await loginManager(page);

  await page.click('#new-ticket-button');
  await expect(page.locator('#ticket-subject')).toBeVisible();

  // Empty submit: field validation errors, no navigation.
  await page.click('#new-ticket-submit');
  await expect(page.locator('#ticket-subject-error')).not.toBeEmpty();
  await expect(page.locator('#ticket-body-error')).not.toBeEmpty();
  await expect(page).toHaveURL(/#\/tickets\/new$/);

  const subject = 'مشکل گزارش‌های ماهانه';
  await page.fill('#ticket-subject', subject);
  await page.fill('#ticket-body', 'گزارش ماهانه هنگام دریافت خطای ۵۰۰ برمی‌گرداند.');
  await page.selectOption('#ticket-priority', 'high');
  await page.selectOption('#ticket-category', 'billing');
  await page.fill('#ticket-requester-name', 'سارا محمدی');
  await page.fill('#ticket-requester-email', 'sara@example.com');
  await page.click('#new-ticket-submit');

  // Detail view of the new ticket (id 1015).
  await expect(page).toHaveURL(/#\/tickets\/1015$/);
  await expect(page.locator('#ticket-header')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#ticket-title')).toContainText(subject);
  await expect(page.locator('#ticket-status-badge')).toHaveText('باز');
  await expect(page.locator('#no-replies')).toBeVisible();
  await expect(page.locator('#toasts .zen-toast')).not.toHaveCount(0);

  // Reply (virtual list, newest first).
  const replyText = 'سلام، گزارش شما ثبت شد و در حال بررسی است.';
  await page.fill('#reply-body', replyText);
  await page.click('#reply-submit');
  await expect(page.locator('#message-list .msg-body').first()).toHaveText(replyText, {
    timeout: 10_000,
  });
  await expect(page.locator('#replies-title')).toContainText('1');
  await expect(page.locator('#reply-body')).toHaveValue('');

  // Close (manager-only permission; server re-checks).
  await expect(page.locator('#close-ticket')).toBeVisible();
  await page.click('#close-ticket');
  await expect(page.locator('#closed-notice')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#ticket-status-badge')).toHaveText('بسته');
  await expect(page.locator('#close-ticket')).toHaveCount(0);
  await expect(page.locator('#reply-form')).toBeHidden();

  // Back to the list (hash navigation keeps the in-memory session + mock state).
  await page.evaluate(() => {
    window.location.hash = '#/tickets';
  });
  await expect(page.locator('#ticket-search')).toBeVisible({ timeout: 10_000 });
  await page.fill('#ticket-search', 'گزارش‌های ماهانه');
  await expect(page.locator('#tickets-tbody tr')).toHaveCount(1);
  await expect(page.locator('#tickets-tbody')).toContainText('#1015');
  await expect(page.locator('#tickets-tbody')).toContainText('بسته');

  expect(diags.pageErrors).toEqual([]);
});

test('seeded long thread renders through the virtual list', async ({ page }) => {
  const diags = await openApp(page);
  await loginManager(page);

  // Ticket #1007 has 60 replies: only a small window is mounted, not all 60.
  await page.evaluate(() => {
    window.location.hash = '#/tickets/1007';
  });
  await expect(page.locator('#ticket-header')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#replies-title')).toContainText('60');
  await expect(page.locator('#message-list .msg-item').first()).toBeVisible();
  const mounted = await page.locator('#message-list .msg-item').count();
  expect(mounted).toBeGreaterThan(0);
  expect(mounted).toBeLessThan(20);
  expect(diags.pageErrors).toEqual([]);
});

test('reports view shows stats cards and charts', async ({ page }) => {
  const diags = await openApp(page);
  await loginManager(page);

  await page.click('#nav-reports');
  await expect(page).toHaveURL(/#\/reports$/);
  await expect(page.locator('#stats-grid')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#stats-grid .stat-card')).toHaveCount(5);
  await expect(page.locator('#chart-priority svg')).toHaveCount(1);
  await expect(page.locator('#chart-category svg')).toHaveCount(1);
  // Charts expose a data table for assistive tech.
  await expect(page.locator('#chart-priority table')).toHaveCount(1);

  // Theme + language toggles re-render static labels and direction.
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.click('#lang-toggle');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#nav-reports')).toHaveText('Reports');
  await page.click('#lang-toggle');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa');

  const before = await page.locator('html').getAttribute('data-theme');
  await page.click('#theme-toggle');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', before ?? '');

  expect(diags.pageErrors).toEqual([]);
});

test('agent sees no close/delete buttons and the API refuses with 403/409', async ({ page }) => {
  const diags = await openApp(page);
  await login(page, 'agent@example.com', 'agent123');
  await expect(page.locator('#tickets-tbody tr')).toHaveCount(5, { timeout: 10_000 });

  await page.evaluate(() => {
    window.location.hash = '#/tickets/1001';
  });
  await expect(page.locator('#ticket-header')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#ticket-status-badge')).toHaveText('باز');
  // Manager-only actions are absent from the DOM for an agent.
  await expect(page.locator('#close-ticket')).toHaveCount(0);
  await expect(page.locator('#delete-ticket')).toHaveCount(0);

  const outcomes = await page.evaluate(async () => {
    const loginRes = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'agent@example.com', password: 'agent123' }),
    });
    const { token } = await loginRes.json();
    const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
    const close = await fetch('/api/tickets/1001/close', { method: 'POST', headers });
    const del = await fetch('/api/tickets/1001', { method: 'DELETE', headers });
    const replyClosed = await fetch('/api/tickets/1005/replies', {
      method: 'POST',
      headers,
      body: JSON.stringify({ body: 'روی تیکت بسته' }),
    });
    return { close: close.status, del: del.status, replyClosed: replyClosed.status };
  });
  expect(outcomes).toEqual({ close: 403, del: 403, replyClosed: 409 });

  // An agent may still reply to an open ticket.
  const replyText = 'پاسخ کارشناس از مرورگر';
  await page.fill('#reply-body', replyText);
  await page.click('#reply-submit');
  await expect(page.locator('#message-list .msg-body').first()).toHaveText(replyText, {
    timeout: 10_000,
  });

  expect(diags.pageErrors).toEqual([]);
});

test('wrong password shows an error and logged-out API calls are 401', async ({ page }) => {
  const diags = await openApp(page);
  await login(page, 'manager@example.com', 'wrong');
  await expect(page.locator('#auth-error')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#auth-error')).toContainText('نادرست');
  await expect(page.locator('#login-view')).toBeVisible();

  const loggedOut = await page.evaluate(async () => {
    const tickets = await fetch('/api/tickets');
    const stats = await fetch('/api/stats');
    const me = await fetch('/api/auth/me');
    return { tickets: tickets.status, stats: stats.status, me: me.status };
  });
  expect(loggedOut).toEqual({ tickets: 401, stats: 401, me: 401 });
  expect(diags.pageErrors).toEqual([]);
});

test('logout returns to the login form', async ({ page }) => {
  const diags = await openApp(page);
  await loginManager(page);
  await page.click('#logout-button');
  await expect(page.locator('#login-email')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#view-root')).toBeHidden();
  await expect(page.locator('#session-bar')).toBeHidden();
  expect(diags.pageErrors).toEqual([]);
});
