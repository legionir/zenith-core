import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { ZenNotificationService } from '@zenith/angular';
import { validateZenField } from '@zenith/dx';

@Component({
  selector: 'app-zen-page-state-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-page-state&gt; — مدیریت وضعیت صفحه</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش یکپارچه حالت‌های loading، loaded، empty و error همراه با رویداد تلاش مجدد.</p>
      </div>

      <div class="flex flex-wrap gap-2">
        @for (s of states; track s) {
          <button
            type="button"
            (click)="state.set(s)"
            [class]="state() === s ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-[#27272A] text-slate-800 dark:text-slate-200'"
            class="px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer"
          >
            {{ s }}
          </button>
        }
      </div>

      <zen-page-state
        [attr.state]="state()"
        empty-title="داده‌ای برای نمایش وجود ندارد"
        empty-subtitle="فیلترهای جستجو را تغییر دهید."
        error-title="خطا در دریافت اطلاعات از سرور"
        (zen-retry)="onRetry()"
      >
        <div class="p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm">
          محتوای اصلی صفحه با موفقیت بارگذاری شده است.
        </div>
      </zen-page-state>

      <zen-doc-api-table title="جدول API کامپوننت zen-page-state" [rows]="apiRows" />

      <zen-code-block [code]="snippet" language="html" />

      <zen-doc-notes
        ssrNote="اسلات محتوای اصلی و وضعیت اولیه در SSR رندر می‌شوند و تغییر وضعیت با سیگنال یا صفت state بدون فلش رخ می‌دهد."
        a11yNote="وضعیت بارگذاری و خطا با متن توصیفی خوانا و دکمه تلاش مجدد استاندارد رندر می‌شود."
        edgeNote="هنگام جابه‌جایی به حالت error و کلیک روی تلاش مجدد، شنونده قبلی تکرار نشده و حافظه حفظ می‌شود."
      />
    </div>
  `,
})
export class ZenPageStateDoc {
  private readonly notifications = inject(ZenNotificationService);
  readonly states: readonly ('loading' | 'loaded' | 'empty' | 'error')[] = ['loading', 'loaded', 'empty', 'error'];
  readonly state = signal<'loading' | 'loaded' | 'empty' | 'error'>('loaded');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'state', kind: 'Attribute', type: "'loading' | 'loaded' | 'empty' | 'error'", defaultValue: "'loaded'", description: 'وضعیت کنونی صفحه برای نمایش اسکلت، محتوا، خالی یا خطا' },
    { name: 'empty-title / empty-subtitle', kind: 'Attribute', type: 'string', defaultValue: '—', description: 'متن عنوان و زیرعنوان در حالت empty' },
    { name: 'error-title', kind: 'Attribute', type: 'string', defaultValue: '—', description: 'عنوان خطا در حالت error' },
    { name: 'zen-retry', kind: 'Event', type: 'CustomEvent<void>', defaultValue: '—', description: 'انتشار هنگام کلیک روی دکمه تلاش مجدد' },
  ];
  readonly snippet = `<zen-page-state
  state="error"
  error-title="خطا در بارگذاری"
  (zen-retry)="reload()">
  <div>محتوای اصلی</div>
</zen-page-state>`;

  onRetry(): void {
    this.state.set('loading');
    this.notifications.info('در حال تلاش مجدد...');
    setTimeout(() => this.state.set('loaded'), 600);
  }
}

@Component({
  selector: 'app-zen-dx-overview-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ابزارهای توسعه‌دهنده (Zenith DX)</h1>
        <p class="text-slate-600 dark:text-slate-400">مجموعه ابزارهای ساخت فرم، لیست قابل جستجو، مودال‌های Promise-based، چیدمان و سفارشی‌سازی تم.</p>
      </div>

      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181b]/40 space-y-3">
        <div class="text-sm font-semibold text-slate-900 dark:text-slate-100">تست زنده اعتبارسنجی validateZenField</div>
        <div class="flex flex-wrap gap-2 items-center">
          <input
            type="text"
            [value]="sampleEmail()"
            (input)="onInput($event)"
            placeholder="example@domain.com"
            dir="ltr"
            aria-label="ایمیل آزمایشی"
            class="px-3 py-2 rounded-lg border border-slate-300 dark:border-[#27272A] bg-white dark:bg-[#09090B] text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-indigo-500"
          />
          <span class="text-xs" [class]="validationError() ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'">
            {{ validationError() || 'معتبر است' }}
          </span>
        </div>
      </div>

      <zen-doc-api-table title="جدول API بسته @zenith/dx" [rows]="apiRows" />

      <zen-code-block [code]="snippet" language="typescript" />

      <zen-doc-notes
        ssrNote="توابع validateZenField و scorePasswordStrength کاملاً خالص هستند و موتورهای DOM تنها هنگام اجرا در مرورگر گره می‌سازند."
        a11yNote="مودال‌های ساخته شده با ZenModalSystem دارای کلید Escape و پاکسازی شنونده هنگام بستن هستند."
        edgeNote="اعتبارسنجی الگوها (pattern:) با try/catch محافظت شده است تا در صورت regex نامعتبر برنامه کرش نکند."
      />
    </div>
  `,
})
export class ZenDxOverviewDoc {
  readonly sampleEmail = signal('');
  readonly validationError = signal<string | null>(null);
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'validateZenField(val, rules)', kind: 'Method', type: 'string | null', defaultValue: 'null', description: 'ارزیابی قوانین required، minLength، maxLength و pattern' },
    { name: 'scorePasswordStrength(pwd)', kind: 'Method', type: '{ score: number; label: string }', defaultValue: '—', description: 'امتیازدهی ۰ تا ۴ برای قدرت گذرواژه' },
    { name: 'ZenLayoutEngine / ZenThemeProvider', kind: 'API', type: 'DX Helper', defaultValue: '—', description: 'ساخت شِل چیدمان و مدیریت متغیرهای تم در زمان اجرا' },
    { name: 'ZenFormFactory / ZenListFactory / ZenModalSystem', kind: 'API', type: 'Factory', defaultValue: '—', description: 'تولید سریع فرم، لیست قابل فیلتر و مودال‌های تایید' },
  ];
  readonly snippet = `import {
  ZenLayoutEngine,
  ZenModalSystem,
  ZenThemeProvider,
  ZenFormFactory,
  ZenListFactory
} from '@zenith/dx';`;

  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.sampleEmail.set(value);
    const err = validateZenField(value, 'required|pattern:^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$');
    this.validationError.set(err);
  }
}
