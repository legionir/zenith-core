# کتاب آشپزی Zenith (Cookbook — ۱۰ الگوی کاربردی) (`#104`)

این مجموعه شامل **۱۰ دستورالعمل (Recipe) آمادهٔ اجرا** برای سناریوهای واقعی در پروژه‌های تجاری با فریم‌ورک Zenith است.

---

## ۱. اعتبارسنجی فرم واکنشی با `@zenith/form` و `@zenith/schema`

```ts test-run
import { createForm, defineRule } from '@zenith/form';
import { s } from '@zenith/schema';

// قواعد رشته‌ای (`'required|email'`) یا قاعدهٔ سفارشی با پیام فارسی
defineRule('phone', (value) => ({
  valid: /^09\d{9}$/.test(String(value)),
  error: 'شمارهٔ موبایل نامعتبر است',
}));

export const userSchema = s.object({
  email: s.string(),
  password: s.string(),
});

export const loginForm = createForm({
  initialValues: { email: '', password: '' },
  rules: {
    email: 'required|email',
    password: 'required|min:8',
  },
});

// دسترسی واکنشی به مقادیر و خطاها (بدون کپی)
export const emailError = () => loginForm.errors.get().email ?? null;
export const emailValue = () => loginForm.values.get().email;
```

---

## ۲. احراز هویت امن + محافظ مسیر (`@zenith/auth` + `@zenith/router`)

```ts test
import { auth, configureAuth } from '@zenith/auth';
import { beforeEach } from '@zenith/router';

configureAuth({
  endpoints: { login: '/api/auth/login', refresh: '/api/auth/refresh', me: '/api/auth/me' },
  loginPath: '/login', // مسیر ریدایرکتِ گارد
  autoRefresh: true,
});

beforeEach((to) => {
  // auth.isAuthenticated یک ReadonlySignal<boolean> است و با .get() خوانده می‌شود
  if (to.startsWith('/dashboard') && !auth.isAuthenticated.get()) {
    return '/login'; // برگرداندن رشته ⇒ ریدایرکت با replace
  }
  return true;
});
```

---

## ۳. رندر سمت سرور (SSR) و جریان Web `ReadableStream` (`@zenith/ssr`)

```ts test
import { renderToString, renderToReadableStream } from '@zenith/ssr';

// رندر رشته‌ای با timeout و کش قالب (#91) — فرم توصیه‌شده: (html, { state, ...options })
export async function handleSSRRequest(url: string) {
  return await renderToString('<div id="app"><h1 zen-text="$title"></h1></div>', {
    state: { title: 'فروشگاه زنیت' },
    route: url,
    timeout: 5000,
    cacheTemplates: true,
  });
}

// رندر جریانی با پشتیبانی از backpressure و AbortSignal (#91)
export function handleStreamRequest(reqSignal: AbortSignal): ReadableStream<Uint8Array> {
  return renderToReadableStream(
    {
      html: '<div id="app"><p zen-text="$welcome"></p></div>',
      state: { welcome: 'خوش آمدید' },
    },
    { route: '/', signal: reqSignal, chunkSize: 1024 },
  );
}
```

---

## ۴. لیست مجازی ۱۰۰٬۰۰۰ ردیفه با پشتیبانی افقی و RTL (`@zenith/virtual-list`)

```ts test
import { createVirtualList } from '@zenith/virtual-list';

export function mountLargeList(container: HTMLElement) {
  const items = Array.from({ length: 100_000 }, (_, i) => ({
    id: i,
    title: `ردیف شماره ${i + 1}`,
  }));

  return createVirtualList({
    container,
    items,
    itemSize: 40,
    overscan: 5,
    renderItem: (item) => {
      const row = document.createElement('div');
      row.textContent = item.title;
      return row;
    },
  });
}
```

---

## ۵. جدول داده با مرتب‌سازی، فیلتر و صفحه‌بندی (`@zenith/data-table`)

```ts test
import { createDataTable } from '@zenith/data-table';

export const ordersTable = createDataTable({
  data: [
    { id: 101, customer: 'سارا احمدی', total: 450000 },
    { id: 102, customer: 'علی رضایی', total: 1200000 },
  ],
  columns: [
    { key: 'id', title: 'شناسه', sortable: true },
    { key: 'customer', title: 'مشتری', sortable: true, filterable: true },
    { key: 'total', title: 'مبلغ (تومان)', sortable: true },
  ],
  pagination: { enabled: true, pageSize: 10 }, // صفحه‌بندی با اندازهٔ صفحه
  sorting: { enabled: true }, // مرتب‌سازی سمت کلاینت روی ستون‌های sortable
});
```

---

## ۶. عملیات CRUD خوش‌بینانه (`@zenith/crud` + `@zenith/resource`)

```ts test
import { createResource } from '@zenith/resource';
import { registerCrudActions } from '@zenith/crud';

// ثبت Resource در رجیستری @zenith/resource (همین نام در data-resource و zen-resource استفاده می‌شود)
export const products = createResource<Array<Record<string, unknown>>>('products', {
  url: '/api/products',
});

// اکشن‌های crudList / crudCreate / crudUpdate / crudDelete / crudRefresh /
// crudBulkDelete / crudSmartDelete هنگام import ماژول @zenith/crud ثبت می‌شوند؛
// این تابع برای سازگاری API است و کار دیگری انجام نمی‌دهد.
registerCrudActions();

export function optimisticUpdate(id: number, patch: Record<string, unknown>) {
  // به‌روزرسانی خوش‌بینانه روی Resource (در صورت شکست HTTP به snapshot برمی‌گردد)
  return products.updateOptimistic(id, patch);
}
```

نمونهٔ HTML برای دکمه‌ها: `<button zen-action="crudDelete" data-resource="products" data-id="1">حذف</button>` (اکشن‌های CRUD برای دریافت شناسه/بدنه از `data-resource`، `data-id`، `data-body` و `data-ids` استفاده می‌کنند).

---

## ۷. تقویم جلالی رسمی و فرمت‌بندی دوجهته (`@zenith/jalali` + `@zenith/i18n`)

```ts test
import { toJalaliParts, formatJalali, addMonths } from '@zenith/jalali';
import { formatCurrency, isolateBidi, applyDocumentDirection } from '@zenith/i18n';

applyDocumentDirection('fa-IR'); // تنظیم lang="fa-IR" و dir="rtl"
const nextMonth = addMonths(toJalaliParts(new Date()), 1); // ماه جلالی بعدی
export const invoiceDate = formatJalali(nextMonth, 'DD MMMM YYYY');
export const invoiceTotal = formatCurrency(1850000, { locale: 'fa-IR', currency: 'IRT' });
export const supportPhone = isolateBidi('+98 21 8877 6655', 'ltr');
```

---

## ۸. اعلان‌ها و دیالوگ‌های دسترس‌پذیر WCAG 2.2 AA (`@zenith/notifications`)

```ts test
import { toasts, showConfirm, renderAccessibleToast, notificationsAPI } from '@zenith/notifications';

export async function confirmDelete() {
  // نام canonical دیالوگ تأیید showConfirm است (confirm قدیمی deprecated است)
  const accepted = await showConfirm({
    title: 'حذف رکورد',
    message: 'آیا از حذف این رکورد اطمینان دارید؟',
    confirmText: 'بله، حذف شود',
    cancelText: 'انصراف',
  });
  if (accepted) {
    toasts.success('رکورد با موفقیت حذف شد.');
    const latest = notificationsAPI.getNotifications().at(-1);
    if (latest) renderAccessibleToast(latest); // خروجی: HTMLElement با role/aria-live
  }
}
```

---

## ۹. مدیریت متمرکز خطا با مرز خطا (`@zenith/error-boundary` + `@zenith/errors`)

```ts test
import { onError, showFallback } from '@zenith/error-boundary';

export const unsubscribeErrorLog = onError((err) => {
  // ارسال ساختاریافته به سامانهٔ مانیتورینگ (کد، دسته، source)
  void err.code;
});

function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!,
  );
}

// نمایش fallback دسترس‌پذیر روی یک المان
export function renderFallback(el: HTMLElement, message: string) {
  // توجه: showFallback رشته را به‌صورت HTML خام در el.innerHTML می‌گذارد؛
  // هر مقدار پویا (مثل message) را escape کنید یا المان را با DOM API بسازید.
  showFallback(el, `<div role="alert">خطایی رخ داد: ${escapeHtml(message)}</div>`);
}
```

---

## ۱۰. تست‌نویسی واحد و DOM برای کامپوننت‌ها (`@zenith/testing`)

```ts test-dom
import { createTestHarness } from '@zenith/testing';
import { render } from '@zenith/testing';

export function verifyCounterRender() {
  const test = createTestHarness(); // root ایزوله + dispose خودکار
  const count = test.signal(5);

  let rendered = 0;
  test.effect(() => {
    count.get();
    rendered++;
  });

  count.set(6);
  test.flush(); // flushSync زمان‌بند

  // render یک قالب HTML-First را در container ایزوله mount می‌کند
  // (فرم توصیه‌شده: render({ template, state }))
  const result = render({
    template: '<span id="val" zen-text="$count"></span>',
    state: { count },
  });
  const text = result.query('#val')?.textContent;

  result.unmount();
  test.dispose();
  return { text, rendered }; // { text: "6", rendered: 2 }
}
```
