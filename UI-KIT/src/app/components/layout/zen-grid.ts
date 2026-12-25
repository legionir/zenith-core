import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-grid-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-grid / zen-row / zen-col</h1>
        <p class="text-slate-600 dark:text-slate-400">سیستم گرید ۱۲ ستونه پاسخگو بر پایه Flexbox</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        سه کامپوننت <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-grid&gt;</code>،
        <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-row&gt;</code> و
        <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-col&gt;</code> ساختار چیدمان ستونی منعطف را با کنترل شکاف و ترازبندی فراهم می‌کنند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش ستون‌بندی</h2>
          <button type="button" (click)="splitMode.set(!splitMode())" class="px-3 py-1.5 rounded-lg text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
            نسبت ستون‌ها: {{ splitMode() ? '6 / 6' : '8 / 4' }}
          </button>
        </div>
        <zen-grid container="true">
          <zen-row gap="0.75rem">
            <zen-col [attr.span]="splitMode() ? '6' : '8'">
              <div class="rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-950/30 p-3 text-center text-xs font-medium text-indigo-800 dark:text-indigo-200">
                ستون اول (span={{ splitMode() ? 6 : 8 }})
              </div>
            </zen-col>
            <zen-col [attr.span]="splitMode() ? '6' : '4'">
              <div class="rounded-lg border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-3 text-center text-xs font-medium text-slate-700 dark:text-slate-300">
                ستون دوم (span={{ splitMode() ? 6 : 4 }})
              </div>
            </zen-col>
          </zen-row>
        </zen-grid>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="کامپوننت‌های گرید بر پایه استایل‌های Flexbox استاندارد کار کرده و در SSR بدون پرش چیدمان رندر می‌شوند."
        a11yNote="ترتیب دیداری ستون‌ها باید منطبق بر ترتیب منطقی DOM برای پیمایش صفحه‌خوان و Tab باقی بماند."
        edgeNote="در عرض‌های موبایل برای جلوگیری از فشردگی متن، ترکیب span با کلاس‌های واکنش‌گرا توصیه می‌شود."
      />
    </div>
  `,
})
export class ZenGridDoc {
  readonly splitMode = signal(false);

  readonly htmlExample = `<zen-grid container="true">
  <zen-row gap="1rem" align="center" justify="space-between">
    <zen-col span="8">محتوای اصلی</zen-col>
    <zen-col span="4">نوار کناری</zen-col>
  </zen-row>
</zen-grid>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'container (zen-grid)', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'محدودسازی عرض حداکثر و وسط‌چین کردن گرید.' },
    { name: 'gap (zen-row)', kind: 'Attribute', type: 'CSS length', defaultValue: "'1rem'", description: 'فاصله افقی و عمودی بین ستون‌ها.' },
    { name: 'align (zen-row)', kind: 'Attribute', type: 'CSS align-items', defaultValue: "'stretch'", description: 'ترازبندی عمودی فرزندان درون ردیف.' },
    { name: 'justify (zen-row)', kind: 'Attribute', type: 'CSS justify-content', defaultValue: "'flex-start'", description: 'ترازبندی افقی ستون‌ها درون ردیف.' },
    { name: 'span (zen-col)', kind: 'Attribute', type: 'number (1-12)', defaultValue: "'12'", description: 'تعداد ستون‌های اشغال‌شده از مجموع ۱۲ ستون.' },
  ];
}
