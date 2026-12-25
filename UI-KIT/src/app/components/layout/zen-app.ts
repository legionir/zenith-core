import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-app-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-app</h1>
        <p class="text-slate-600 dark:text-slate-400">ریشه اصلی اپلیکیشن با مدیریت تم (روشن/تاریک) و جهت صفحه (RTL/LTR)</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        کامپوننت <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-app&gt;</code> کانتینر پایه کل برنامه است که
        کلاس‌های تم و جهت راست‌به‌چپ یا چپ‌به‌راست را روی سند یا ریشه اعمال می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش تنظیمات کانتینر</h2>
          <div class="flex gap-2">
            <button type="button" (click)="rtlMode.set(!rtlMode())" class="px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-[#27272A] text-slate-700 dark:text-slate-200">
              جهت: {{ rtlMode() ? 'RTL' : 'LTR' }}
            </button>
          </div>
        </div>
        <div [attr.dir]="rtlMode() ? 'rtl' : 'ltr'" class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-4 text-xs text-slate-800 dark:text-slate-200">
          {{ rtlMode() ? 'چیدمان راست‌چین فعال است' : 'Left-to-right layout active' }}
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="در رندر اولیه SSR دستکاری documentElement تنها در محیط مرورگر انجام می‌شود تا تداخلی با hydration ایجاد نشود."
        a11yNote="اتریبیوت rtl مقدار dir استاندارد مرورگر را تنظیم می‌کند تا صفحه‌خوان‌ها و ترتیب Tab با جهت صفحه هم‌خوان بمانند."
        edgeNote="برای جلوگیری از تداخل با روتر میزبان، از یک نمونه <zen-app> در بالاترین لایه برنامه استفاده کنید."
      />
    </div>
  `,
})
export class ZenAppDoc {
  readonly rtlMode = signal(true);

  readonly htmlExample = `<zen-app theme="dark" rtl="true">
  <router-outlet></router-outlet>
</zen-app>

<script type="module">
  import { ZenApp } from '@zenith/components';
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'theme', kind: 'Attribute', type: "'light' | 'dark' | 'system'", defaultValue: "'dark'", description: 'تنظیم تم فعال برنامه و افزودن کلاس متناظر.' },
    { name: 'rtl', kind: 'Attribute', type: "'true' | 'false'", defaultValue: "'true'", description: 'تعیین جهت‌دهی راست‌به‌چپ برای متون فارسی و عربی.' },
    { name: 'default slot', kind: 'Slot', type: 'HTML', defaultValue: '-', description: 'محتوای اصلی اپلیکیشن یا خروجی روتر.' },
  ];
}
