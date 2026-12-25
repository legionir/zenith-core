import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-masonry-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-masonry</h1>
        <p class="text-slate-600 dark:text-slate-400">چیدمان شبکه‌ای آجری (Masonry) برای کارت‌ها و گالری‌های با ارتفاع متغیر</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        کامپوننت <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-masonry&gt;</code> با تکیه بر
        <code class="font-mono" dir="ltr">CSS column-count</code> آیتم‌های با ارتفاع متفاوت را بدون فاصله خالی اضافه کنار هم می‌چیند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش تعاملی</h2>
          <div class="flex gap-2">
            @for (col of ['2', '3']; track col) {
              <button type="button" (click)="columns.set(col)" class="px-3 py-1 rounded-lg text-xs border" [class.bg-indigo-600]="columns() === col" [class.text-white]="columns() === col" [class.border-indigo-600]="columns() === col">
                {{ col }} ستون
              </button>
            }
          </div>
        </div>
        <zen-masonry [attr.columns]="columns()" gap="0.75rem">
          <div class="h-16 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-3 text-xs text-slate-700 dark:text-slate-300">کارت کوتاه</div>
          <div class="h-28 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-3 text-xs text-slate-700 dark:text-slate-300">کارت بلندتر</div>
          <div class="h-20 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-3 text-xs text-slate-700 dark:text-slate-300">کارت متوسط</div>
          <div class="h-24 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-3 text-xs text-slate-700 dark:text-slate-300">کارت نمونه</div>
        </zen-masonry>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="چیدمان چندستونه مبتنی بر CSS استاندارد است و بدون نیاز به اندازه‌گیری جاوااسکریپت عمل می‌کند."
        a11yNote="توجه داشته باشید پیمایش صفحه‌خوان به‌صورت ستونی (بالا به پایین در هر ستون) انجام می‌شود."
        edgeNote="برای جلوگیری از شکستن یک کارت بین دو ستون، ویژگی break-inside: avoid به‌طور خودکار تنظیم می‌شود."
      />
    </div>
  `,
})
export class ZenMasonryDoc {
  readonly columns = signal('3');

  readonly htmlExample = `<zen-masonry columns="3" gap="1.5rem">
  <div style="height: 100px">تصویر</div>
  <div style="height: 250px">متن طولانی</div>
  <div style="height: 150px">کارت محصول</div>
</zen-masonry>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'columns', kind: 'Attribute', type: 'number (string)', defaultValue: "'3'", description: 'تعداد ستون‌های شبکه آجری.' },
    { name: 'gap', kind: 'Attribute', type: 'CSS length', defaultValue: "'1rem'", description: 'فاصله افقی بین ستون‌ها و حاشیه پایینی هر کارت.' },
    { name: 'updateChildren()', kind: 'Method', type: '() => void', defaultValue: '-', description: 'بروزرسانی چیدمان و فاصله فرزندان پس از افزودن داینامیک المان‌ها.' },
  ];
}
