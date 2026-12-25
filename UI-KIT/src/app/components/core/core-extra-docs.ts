import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { createZenContext, zenMemo } from '@zenith/core';

@Component({
  selector: 'app-zen-context-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenContext — انتقال داده بدون Prop Drilling</h1>
        <p class="text-slate-600 dark:text-slate-400">ارسال واکنش‌پذیر تنظیمات و داده‌ها به عمق درخت کامپوننت‌ها با پشتیبانی از مقدار پیش‌فرض امن برای SSR.</p>
      </div>

      <div class="flex items-center gap-3">
        <button type="button" (click)="cycleRole()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium cursor-pointer">
          تغییر مقدار کانتکست
        </button>
        <span class="text-sm text-slate-700 dark:text-slate-300">نقش فعلی: <strong class="font-mono text-indigo-600 dark:text-indigo-400">{{ role() }}</strong></span>
      </div>

      <zen-doc-api-table title="جدول API ماژول ZenContext" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="در SSR مقدار defaultValue بدون خطای DOM برگردانده می‌شود و provide/consume در درخت DOM مرورگر فعال است."
        a11yNote="تغییر مقدار کانتکست به‌صورت واکنشی مشترکان را به‌روزرسانی می‌کند و کنترل‌های تست دارای focus استاندارد هستند."
        edgeNote="برای جلوگیری از نگهداری مرجع گره‌های حذف‌شده، متد dispose() را در زمان پاکسازی فراخوانی کنید."
      />
    </div>
  `,
})
export class ZenContextDoc {
  private readonly roleCtx = createZenContext<string>('guest');
  readonly role = signal(this.roleCtx.defaultValue);
  private readonly roles = ['guest', 'editor', 'admin'];
  private index = 0;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'createZenContext(defaultVal, id?)', kind: 'Method', type: 'ZenContext<T>', defaultValue: '—', description: 'ساخت یک توکن کانتکست تایپ‌شده با مقدار پیش‌فرض' },
    { name: 'context.provide(el, value)', kind: 'Method', type: '{ update, dispose }', defaultValue: '—', description: 'تزریق مقدار کانتکست روی المان میزبان' },
    { name: 'context.consume(el)', kind: 'Method', type: 'T', defaultValue: 'defaultValue', description: 'یافتن نزدیک‌ترین ارائه‌دهنده در نیاکان یا بازگشت پیش‌فرض' },
  ];

  readonly snippet = `import { createZenContext } from '@zenith/core';

export const ThemeContext = createZenContext<'light' | 'dark'>('dark');
const handle = ThemeContext.provide(hostEl, 'light');
const current = ThemeContext.consume(childEl);
handle.update('dark');
handle.dispose();`;

  cycleRole(): void {
    this.index = (this.index + 1) % this.roles.length;
    this.role.set(this.roles[this.index]);
  }
}

@Component({
  selector: 'app-zen-hydration-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenHydration — هیدراسیون تدریجی</h1>
        <p class="text-slate-600 dark:text-slate-400">راه‌اندازی هوشمند اجزا در زمان مناسب: فوری، هنگام دیده‌شدن، در زمان بیکاری یا پس از اولین تعامل کاربر.</p>
      </div>

      <div class="flex flex-wrap items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214]">
        <button type="button" (click)="selectedStrategy.set('visible')" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs cursor-pointer">
          شبیه‌سازی Visible
        </button>
        <button type="button" (click)="selectedStrategy.set('idle')" class="px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs cursor-pointer">
          شبیه‌سازی Idle
        </button>
        <span class="text-xs font-mono text-emerald-600 dark:text-emerald-400" dir="ltr">strategy: {{ selectedStrategy() }}</span>
      </div>

      <zen-doc-api-table title="جدول API ماژول ZenHydration" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="zenHydrate در SSR بدون خطای IntersectionObserver یا requestIdleCallback خارج شده و منتظر کلاینت می‌ماند."
        edgeNote="تابع لغو بازگشتی، Observer و Listenerهای تعاملی ثبت‌شده را به صورت خودکار آزاد می‌کند."
      />
    </div>
  `,
})
export class ZenHydrationDoc {
  readonly selectedStrategy = signal<'visible' | 'idle'>('visible');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zenHydrate(el, options)', kind: 'Method', type: '() => void', defaultValue: '—', description: 'اجرای هیدراسیون بر اساس استراتژی و بازگرداندن تابع cleanup' },
    { name: 'strategy', kind: 'Property', type: "'immediate' | 'visible' | 'idle' | 'interaction'", defaultValue: "'visible'", description: 'سیاست زمان‌بندی اجرای hydrate' },
  ];
  readonly snippet = `import { zenHydrate } from '@zenith/core';

zenHydrate(widgetEl, {
  strategy: 'visible',
  hydrate: () => import('./heavy-widget').then(m => m.mount(widgetEl))
});`;
}

@Component({
  selector: 'app-zen-memo-core-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenMemo (Core) — حافظه پنهان LRU و TTL</h1>
        <p class="text-slate-600 dark:text-slate-400">ذخیره‌سازی هوشمند نتایج توابع محاسباتی با محدودیت ظرفیت LRU و انقضای زمانی.</p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <button type="button" (click)="compute(12)" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium cursor-pointer">
          محاسبه برای ۱۲
        </button>
        <button type="button" (click)="compute(25)" class="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium cursor-pointer">
          محاسبه برای ۲۵
        </button>
        <span class="text-sm font-mono text-slate-700 dark:text-slate-300" dir="ltr">result: {{ lastResult() }} | misses: {{ calls() }}</span>
      </div>

      <zen-doc-api-table title="جدول API تابع zenMemo" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="zenMemo یک الگوریتم خالص Map/LRU است و بدون هیچ وابستگی مرورگر روی سرور و کلاینت یکسان عمل می‌کند."
        edgeNote="هنگام رسیدن به سقف maxSize، قدیمی‌ترین کلید بر اساس ترتیب استفاده از کش حذف می‌شود."
      />
    </div>
  `,
})
export class ZenMemoCoreDoc {
  readonly calls = signal(0);
  readonly lastResult = signal(0);
  private readonly square = zenMemo(
    (n: number) => {
      this.calls.update((c) => c + 1);
      return n * n;
    },
    { maxSize: 16, ttlMs: 30_000 }
  );

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zenMemo(fn, options?)', kind: 'Method', type: 'MemoizedFn', defaultValue: '—', description: 'تابع حافظه‌دار با پشتیبانی از maxSize و ttlMs' },
    { name: 'maxSize', kind: 'Property', type: 'number', defaultValue: '100', description: 'حداکثر ورودی‌های کش پیش از حذف LRU' },
    { name: 'ttlMs', kind: 'Property', type: 'number', defaultValue: 'Infinity', description: 'عمر معتبر هر رکورد کش به میلی‌ثانیه' },
  ];

  readonly snippet = `import { zenMemo } from '@zenith/core';

const expensive = zenMemo((x: number) => x * x, { maxSize: 64, ttlMs: 10_000 });
expensive(12); // computed
expensive(12); // cached`;

  compute(n: number): void {
    this.lastResult.set(this.square(n));
  }
}
