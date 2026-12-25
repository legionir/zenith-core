// scripts/verify-demos.mjs — end-to-end verification of the three demo apps.
//
// Drives the built demos on the local demo server with Playwright and checks
// the main flows (filters, dialogs, server-side validation rules, toasts and
// mobile overflow). Exits non-zero if any assertion fails.
//
// Usage: node scripts/verify-demos.mjs [baseUrl]
//   baseUrl defaults to http://localhost:4320
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = (process.argv[2] || 'http://localhost:4320').replace(/\/$/, '');
mkdirSync('audit-reports', { recursive: true });

const failures = [];
function check(label, condition, detail) {
  if (condition) {
    console.log(`  PASS  ${label}`);
  } else {
    console.log(`  FAIL  ${label}${detail !== undefined ? ` :: ${JSON.stringify(detail)}` : ''}`);
    failures.push(label);
  }
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

async function openPage(name) {
  const page = await context.newPage();
  const errors = { console: [], page: [] };
  page.on('console', (m) => {
    if (m.type() === 'error') errors.console.push(m.text());
  });
  page.on('pageerror', (err) => errors.page.push(err.message));
  await page.goto(`${base}/${name}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  return { page, errors };
}

const rows = (page, tableId) =>
  page.evaluate((id) => document.querySelectorAll(`#${id} tbody tr`).length, tableId);

const text = (page, selector) =>
  page.evaluate((sel) => document.querySelector(sel)?.innerText?.replace(/\s+/g, ' ').trim() ?? '', selector);

const attr = (page, selector, name) =>
  page.evaluate(([sel, a]) => document.querySelector(sel)?.getAttribute(a) ?? null, [selector, name]);

async function waitCount(page, expectedText, timeout = 3000) {
  await page.waitForFunction(
    (expected) => document.getElementById('result-count')?.textContent?.includes(expected),
    expectedText,
    { timeout },
  ).catch(() => {});
  await page.waitForTimeout(250);
}

async function pickSelect(page, scopeSel, value) {
  await page.locator(`${scopeSel} .zen-select-trigger`).click();
  await page.waitForTimeout(120);
  await page.locator(`${scopeSel} [data-value="${value}"]`).click();
  await page.waitForTimeout(120);
}

async function waitToast(page, includes, timeout = 2500) {
  await page
    .waitForFunction(
      (needle) => [...document.querySelectorAll('zen-toast')].some((t) => t.innerText.includes(needle)),
      includes,
      { timeout },
    )
    .catch(() => {});
  return page.evaluate(
    () => [...document.querySelectorAll('zen-toast')].map((t) => t.innerText.replace(/\s+/g, ' ')).join(' | '),
  );
}

async function closeDialog(page, id) {
  await page.locator(`#${id} .close-btn`).click();
  await page.waitForTimeout(350);
}

async function checkMobile(page, name, label) {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(400);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`${label} mobile overflow <= 1px`, overflow <= 1, overflow);
  await page.screenshot({ path: `audit-reports/demo-${name}-mobile.png`, fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
}

// ===========================================================================
// 1) clinic-desk — regression smoke
// ===========================================================================
console.log('\n== clinic-desk ==');
{
  const { page, errors } = await openPage('clinic-desk');
  const cards = await page.evaluate(() => document.querySelectorAll('zen-stat-card').length);
  check('4 stat cards', cards === 4, cards);
  check('8 appointments on first page', (await rows(page, 'appointments-table')) === 8, await rows(page, 'appointments-table'));
  await page.click('[data-status="canceled"]');
  await waitCount(page, 'نوبت');
  check('canceled filter shows 1 appointment', (await rows(page, 'appointments-table')) === 1, await rows(page, 'appointments-table'));
  await page.click('[data-status="all"]');
  await waitCount(page, 'نوبت');
  check('clinic no console errors', errors.console.length === 0, errors.console);
  check('clinic no page errors', errors.page.length === 0, errors.page);
  await checkMobile(page, 'clinic-desk', 'clinic-desk');
  await page.close();
}

// ===========================================================================
// 2) inventory-board
// ===========================================================================
console.log('\n== inventory-board ==');
{
  const { page, errors } = await openPage('inventory-board');

  const cards = await page.evaluate(() =>
    [...document.querySelectorAll('zen-stat-card')].map((c) => c.innerText.replace(/\s+/g, ' ').trim()),
  );
  check('4 stat cards', cards.length === 4, cards);
  check('12 products total', (await text(page, '#result-count')).includes('۱۲'), await text(page, '#result-count'));
  check('8 products on first page', (await rows(page, 'products-table')) === 8, await rows(page, 'products-table'));

  // Status filters.
  await page.click('[data-stock-status="low"]');
  await waitCount(page, 'کالا');
  check('low filter shows 3 products', (await rows(page, 'products-table')) === 3, await rows(page, 'products-table'));
  await page.click('[data-stock-status="out"]');
  await waitCount(page, 'کالا');
  check('out filter shows 2 products', (await rows(page, 'products-table')) === 2, await rows(page, 'products-table'));
  await page.click('[data-stock-status="all"]');
  await waitCount(page, 'کالا');
  check('all filter restores 12 products', (await text(page, '#result-count')).includes('۱۲'), await text(page, '#result-count'));

  // Category filter.
  await page.selectOption('#category-filter', 'electronics');
  await waitCount(page, 'کالا');
  check('electronics category shows 3 products', (await rows(page, 'products-table')) === 3, await rows(page, 'products-table'));
  await page.selectOption('#category-filter', '');
  await waitCount(page, 'کالا');

  // Kardex dialog for product #2 (ELC-TNR-85A, stock 6, min 8, 2 seeded movements).
  await page.locator('[data-action="card"][data-id="2"]').click();
  await page.waitForTimeout(700);
  const summary = await text(page, '#card-summary');
  check('card summary shows SKU', summary.includes('ELC-TNR-85A'), summary.slice(0, 80));
  check('card summary shows stock 6', summary.includes('موجودی: ۶'), summary.slice(0, 160));
  check('QR label canvas rendered', await page.evaluate(() => !!document.querySelector('#card-summary zen-qr-code canvas')));
  let timelineItems = await page.evaluate(() => document.querySelectorAll('#card-movements zen-timeline-item').length);
  check('kardex timeline shows 2 movements', timelineItems === 2, timelineItems);
  const timelineTime = await attr(page, '#card-movements zen-timeline-item', 'time');
  check('timeline time is Jalali date only', /^[۰-۹]{4}\/[۰-۹]{2}\/[۰-۹]{2}$/.test(timelineTime || ''), timelineTime);

  // Movement out larger than stock → server 409.
  await pickSelect(page, '#m-direction', 'out');
  await pickSelect(page, '#m-reason', 'sale');
  await page.fill('#m-quantity >> input', '999');
  await page.click('#submit-movement');
  await page.waitForTimeout(700);
  const overErr = await text(page, '#movement-error');
  check('out > stock shows 409 error', overErr.includes('موجودی کافی نیست'), overErr);
  check('quantity field marked invalid', (await attr(page, '#m-quantity', 'error')) !== null, await attr(page, '#m-quantity', 'error'));

  // Valid out movement (2 of 6 → 4).
  await page.fill('#m-quantity >> input', '2');
  await pickSelect(page, '#m-reason', 'sale');
  await page.fill('#m-note >> input', 'فروش تست');
  await page.click('#submit-movement');
  const toastMove = await waitToast(page, 'گردش موجودی ثبت شد');
  await page.waitForTimeout(600);
  check('movement success toast', toastMove.includes('گردش موجودی ثبت شد'), toastMove);
  const summary2 = await text(page, '#card-summary');
  check('stock updated to 4', summary2.includes('موجودی: ۴'), summary2.slice(0, 160));
  timelineItems = await page.evaluate(() => document.querySelectorAll('#card-movements zen-timeline-item').length);
  check('kardex timeline grows to 3 movements', timelineItems === 3, timelineItems);
  const firstMoveDesc = await attr(page, '#card-movements zen-timeline-item', 'description');
  check('new movement description includes balance & note', /موجودی پس از گردش: ۴/.test(firstMoveDesc || '') && (firstMoveDesc || '').includes('فروش تست'), firstMoveDesc);
  await page.screenshot({ path: 'audit-reports/demo-inventory-board-card.png', fullPage: true });
  await closeDialog(page, 'product-card-dialog');

  // New product dialog — duplicate SKU rejected by mock server (409).
  await page.click('#new-product');
  await page.waitForTimeout(350);
  check('dialog heading is "کالای جدید"', (await page.evaluate(() => document.querySelector('#product-dialog h3')?.textContent)) === 'کالای جدید');
  await page.fill('#p-name >> input', 'کالای آزمایشی');
  await page.fill('#p-sku >> input', 'OFF-A4-500');
  await pickSelect(page, '#p-category', 'office');
  await pickSelect(page, '#p-unit', 'بسته');
  await page.fill('#p-price >> input', '15000');
  await page.fill('#p-stock >> input', '3');
  await page.fill('#p-min >> input', '1');
  await page.click('#submit-product');
  await page.waitForTimeout(700);
  const dupErr = await text(page, '#product-form-error');
  check('duplicate SKU shows server error', dupErr.includes('ثبت شده'), dupErr);
  check('SKU field marked invalid', (await attr(page, '#p-sku', 'error')) !== null, await attr(page, '#p-sku', 'error'));
  await page.screenshot({ path: 'audit-reports/demo-inventory-board-product-dialog.png', fullPage: true });

  await page.fill('#p-sku >> input', 'TST-001');
  await page.fill('#p-name >> input', 'کالای آزمایشی');
  await page.click('#submit-product');
  const toastCreate = await waitToast(page, 'کالای جدید با موفقیت ثبت شد');
  await page.waitForTimeout(500);
  check('create product toast', toastCreate.includes('کالای جدید با موفقیت ثبت شد'), toastCreate);
  check('count becomes 13 products', (await text(page, '#result-count')).includes('۱۳'), await text(page, '#result-count'));

  // Edit product #1 — SKU & stock are locked.
  await page.locator('[data-action="edit"][data-id="1"]').click();
  await page.waitForTimeout(350);
  check('edit heading is "ویرایش کالا"', (await page.evaluate(() => document.querySelector('#product-dialog h3')?.textContent)) === 'ویرایش کالا');
  check('SKU disabled on edit', (await attr(page, '#p-sku', 'disabled')) !== null);
  check('stock disabled on edit', (await attr(page, '#p-stock', 'disabled')) !== null);
  await page.fill('#p-name >> input', 'کاغذ A4 (بستهٔ ۵۰۰ برگی) — ویرایش');
  await page.fill('#p-price >> input', '1900000');
  await page.click('#submit-product');
  const toastEdit = await waitToast(page, 'تغییرات کالا ذخیره شد');
  check('edit product toast', toastEdit.includes('تغییرات کالا ذخیره شد'), toastEdit);
  await page.waitForTimeout(400);
  check('edited name visible in table', (await text(page, '#products-table tbody')).includes('ویرایش'), (await text(page, '#products-table tbody')).slice(0, 100));

  // Delete product #1 via confirm dialog.
  await page.locator('[data-action="delete"][data-id="1"]').click();
  await page.waitForSelector('.js-confirm-btn', { timeout: 3000 });
  await page.waitForTimeout(250);
  await page.locator('.js-confirm-btn').click();
  const toastDelete = await waitToast(page, 'کالا حذف شد');
  await page.waitForTimeout(500);
  check('delete product toast', toastDelete.includes('کالا حذف شد'), toastDelete);
  check('count back to 12 products', (await text(page, '#result-count')).includes('۱۲'), await text(page, '#result-count'));

  check('inventory no console errors', errors.console.length === 0, errors.console);
  check('inventory no page errors', errors.page.length === 0, errors.page);
  await page.screenshot({ path: 'audit-reports/demo-inventory-board-desktop.png', fullPage: true });
  await checkMobile(page, 'inventory-board', 'inventory-board');
  await page.close();
}

// ===========================================================================
// 3) tickets-desk
// ===========================================================================
console.log('\n== tickets-desk ==');
{
  const { page, errors } = await openPage('tickets-desk');

  const cards = await page.evaluate(() => document.querySelectorAll('zen-stat-card').length);
  check('4 stat cards', cards === 4, cards);
  check('9 tickets total', (await text(page, '#result-count')).includes('۹'), await text(page, '#result-count'));
  check('8 tickets on first page', (await rows(page, 'tickets-table')) === 8, await rows(page, 'tickets-table'));

  // Priority filter.
  await page.selectOption('#priority-filter', 'urgent');
  await waitCount(page, 'تیکت');
  check('urgent priority shows 2 tickets', (await rows(page, 'tickets-table')) === 2, await rows(page, 'tickets-table'));
  await page.selectOption('#priority-filter', '');
  await waitCount(page, 'تیکت');

  // Closed tickets: only closed tickets show delete and are read-only.
  await page.click('[data-ticket-status="closed"]');
  await waitCount(page, 'تیکت');
  check('closed filter shows 1 ticket', (await rows(page, 'tickets-table')) === 1, await rows(page, 'tickets-table'));
  const closedRow = await text(page, '#tickets-table tbody tr');
  check('closed row has delete action', closedRow.includes('حذف'), closedRow.slice(0, 120));
  await page.locator('[data-action="view"][data-id="1007"]').click();
  await page.waitForFunction(() => document.querySelectorAll('#ticket-detail zen-timeline-item').length === 3, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(300);
  let detailItems = await page.evaluate(() => document.querySelectorAll('#ticket-detail zen-timeline-item').length);
  check('closed ticket timeline shows creation + 2 replies', detailItems === 3, detailItems);
  const closedDetail = await text(page, '#ticket-detail');
  check('closed notice shown', closedDetail.includes('این تیکت بسته شده است'), closedDetail.slice(0, 80));
  await page.click('#save-ticket');
  await page.waitForTimeout(600);
  const closedSaveErr = await text(page, '#ticket-error');
  check('save on closed ticket shows 409 error', closedSaveErr.includes('قابل ویرایش نیست'), closedSaveErr);
  await page.fill('#r-body', 'تلاش برای پاسخ');
  await page.click('#send-reply');
  await page.waitForTimeout(600);
  const closedReplyErr = await text(page, '#r-error');
  check('reply on closed ticket shows 409 error', closedReplyErr.includes('قابل پاسخ‌دهی نیست'), closedReplyErr);
  await page.screenshot({ path: 'audit-reports/demo-tickets-desk-closed.png', fullPage: true });
  await closeDialog(page, 'ticket-dialog');

  // Back to all, open ticket 1001 (open, unassigned).
  await page.click('[data-ticket-status="all"]');
  await waitCount(page, 'تیکت');
  await page.locator('[data-action="view"][data-id="1001"]').click();
  await page.waitForFunction(() => document.querySelectorAll('#ticket-detail zen-timeline-item').length >= 1, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(300);
  detailItems = await page.evaluate(() => document.querySelectorAll('#ticket-detail zen-timeline-item').length);
  check('open ticket timeline shows creation only', detailItems === 1, detailItems);
  const firstTime = await attr(page, '#ticket-detail zen-timeline-item', 'time');
  check('ticket timeline time is Jalali date only', /^[۰-۹]{4}\/[۰-۹]{2}\/[۰-۹]{2}$/.test(firstTime || ''), firstTime);

  // in_progress without assignee → 422.
  await pickSelect(page, '#t-status', 'in_progress');
  await page.click('#save-ticket');
  await page.waitForTimeout(700);
  const assigneeErr = await text(page, '#ticket-error');
  check('in_progress without assignee shows 422 error', assigneeErr.includes('کارشناس مسئول را انتخاب کنید'), assigneeErr);
  check('assignee field marked invalid', (await attr(page, '#t-assignee', 'error')) !== null, await attr(page, '#t-assignee', 'error'));

  // Assign first agent and save.
  await pickSelect(page, '#t-assignee', '1');
  await page.click('#save-ticket');
  const toastSave = await waitToast(page, 'تیکت به‌روزرسانی شد');
  await page.waitForTimeout(500);
  check('save ticket toast', toastSave.includes('تیکت به‌روزرسانی شد'), toastSave);
  const detailAfterSave = await text(page, '#ticket-detail');
  check('detail shows assignee نگار کریمی', detailAfterSave.includes('نگار کریمی'), detailAfterSave.slice(0, 160));
  check('detail shows in_progress badge', detailAfterSave.includes('در حال بررسی'), detailAfterSave.slice(0, 80));

  // Reply keeps in_progress and adds timeline item.
  await page.fill('#r-body', 'سلام، بررسی شروع شد.');
  await page.click('#send-reply');
  const toastReply = await waitToast(page, 'پاسخ ارسال شد');
  await page.waitForTimeout(500);
  check('reply toast', toastReply.includes('پاسخ ارسال شد'), toastReply);
  detailItems = await page.evaluate(() => document.querySelectorAll('#ticket-detail zen-timeline-item').length);
  check('timeline grows to 2 items after reply', detailItems === 2, detailItems);
  const secondTitle = await attr(page, '#ticket-detail zen-timeline-item:nth-of-type(2)', 'title');
  check('reply timeline item mentions author', (secondTitle || '').includes('نگار کریمی'), secondTitle);
  await page.screenshot({ path: 'audit-reports/demo-tickets-desk-detail.png', fullPage: true });
  await closeDialog(page, 'ticket-dialog');

  // Reply on an open ticket (1003, unassigned) starts work & assigns the author.
  await page.locator('[data-action="view"][data-id="1003"]').click();
  await page.waitForFunction(() => document.querySelectorAll('#ticket-detail zen-timeline-item').length >= 1, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(300);
  await page.fill('#r-body', 'در حال بررسی ایمیل‌های ارسالی هستیم.');
  await page.click('#send-reply');
  const toastReply2 = await waitToast(page, 'پاسخ ارسال شد');
  await page.waitForTimeout(600);
  check('reply on open ticket toast', toastReply2.includes('پاسخ ارسال شد'), toastReply2);
  const afterReplyOpen = await text(page, '#ticket-detail');
  check('open ticket moves to in_progress on reply', afterReplyOpen.includes('در حال بررسی'), afterReplyOpen.slice(0, 80));
  check('open ticket gets assignee on reply', afterReplyOpen.includes('نگار کریمی'), afterReplyOpen.slice(0, 160));
  const statsText = await text(page, '#stats');
  const openStat = await page.evaluate(() => document.querySelectorAll('#stats zen-stat-card')[0]?.getAttribute('value'));
  check('open-ticket stat drops to 1', openStat === '۱', { openStat, statsText: statsText.slice(0, 120) });
  await closeDialog(page, 'ticket-dialog');

  // New ticket — client validation then success.
  await page.click('#new-ticket');
  await page.waitForTimeout(350);
  await page.click('#submit-new-ticket');
  await page.waitForTimeout(200);
  const newErr = await text(page, '#new-ticket-error');
  check('empty new ticket shows form error', newErr.includes('خطاهای مشخص‌شده'), newErr);
  const invalidFields = await page.evaluate(() =>
    [...document.querySelectorAll('#new-ticket-dialog [error]')].map((e) => e.id).sort(),
  );
  check('empty new ticket marks title/customer/category/priority', ['n-category', 'n-customer', 'n-priority', 'n-title'].every((id) => invalidFields.includes(id)), invalidFields);
  check('empty new ticket shows description error', await page.evaluate(() => !document.getElementById('n-desc-error').hidden));

  await page.fill('#n-title >> input', 'خطا در ورود به حساب کاربری');
  await page.fill('#n-customer >> input', 'سارا تهرانی');
  await page.fill('#n-phone >> input', '۰۹۱۲۵۵۵۴۴۳۳');
  await pickSelect(page, '#n-category', 'technical');
  await pickSelect(page, '#n-priority', 'medium');
  await page.fill('#n-desc', 'هنگام ورود با پیام «نام کاربری یا رمز عبور نامعتبر است» مواجه می‌شوم در حالی که رمز را بازنشانی کرده‌ام.');
  const normalizedPhone = await page.evaluate(() => document.getElementById('n-phone').value);
  await page.click('#submit-new-ticket');
  const toastNew = await waitToast(page, 'تیکت جدید ثبت شد');
  await page.waitForTimeout(600);
  check('new ticket toast', toastNew.includes('تیکت جدید ثبت شد'), toastNew);
  check('count becomes 10 tickets', (await text(page, '#result-count')).includes('۱۰'), await text(page, '#result-count'));
  check('new ticket phone normalized to Latin digits', /^\d{11}$/.test(normalizedPhone), normalizedPhone);

  // Delete the only closed ticket (1007) via confirm.
  await page.click('[data-ticket-status="closed"]');
  await waitCount(page, 'تیکت');
  check('closed filter still shows 1 ticket', (await rows(page, 'tickets-table')) === 1, await rows(page, 'tickets-table'));
  await page.locator('[data-action="delete"][data-id="1007"]').click();
  await page.waitForSelector('.js-confirm-btn', { timeout: 3000 });
  await page.waitForTimeout(250);
  await page.locator('.js-confirm-btn').click();
  const toastDel = await waitToast(page, 'تیکت حذف شد');
  await page.waitForTimeout(500);
  check('delete closed ticket toast', toastDel.includes('تیکت حذف شد'), toastDel);
  const emptyClosed = await text(page, '#tickets-table tbody');
  check(
    'closed filter now shows empty state',
    emptyClosed.includes('داده‌ای برای نمایش وجود ندارد') && (await page.locator('#tickets-table [data-action="delete"]').count()) === 0,
    emptyClosed,
  );
  await page.click('[data-ticket-status="all"]');
  await waitCount(page, 'تیکت');
  check('count becomes 9 tickets after delete', (await text(page, '#result-count')).includes('۹'), await text(page, '#result-count'));

  check('tickets no console errors', errors.console.length === 0, errors.console);
  check('tickets no page errors', errors.page.length === 0, errors.page);
  await page.screenshot({ path: 'audit-reports/demo-tickets-desk-desktop.png', fullPage: true });
  await checkMobile(page, 'tickets-desk', 'tickets-desk');
  await page.close();
}

await context.close();
await browser.close();

console.log(`\n${failures.length ? `FAILED (${failures.length}): ${failures.join('; ')}` : 'ALL DEMO CHECKS PASSED'}`);
process.exit(failures.length ? 1 : 0);
