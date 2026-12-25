import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-count-up-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-count-up</h1>
        <p class="text-slate-600 dark:text-slate-400">انیمیشن شمارش نرم اعداد هنگام ورود به محدوده دید</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-count-up</code> عدد هدف را با منحنی شتاب
        <code class="font-mono" dir="ltr">easeOutQuart</code> از صفر تا مقدار نهایی شمارش می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش شمارنده</h2>
          <div class="flex gap-2">
            <button type="button" (click)="run(1250)" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white">شمارش تا 1,250</button>
            <button type="button" (click)="run(9840)" class="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-[#27272A] text-slate-700 dark:text-slate-200">شمارش تا 9,840</button>
          </div>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-6 text-center">
          <span class="text-3xl font-bold font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">{{ currentCount().toLocaleString() }}</span>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="در رندر اولیه مقدار پایه داخل تگ نمایش داده می‌شود و شمارش با requestAnimationFrame تنها در مرورگر آغاز می‌شود."
        a11yNote="برای اعداد زنده بهتر است از aria-live='off' یا ثبت مقدار نهایی در aria-label استفاده شود تا صفحه‌خوان‌ها در هر فریم قطع نشوند."
        edgeNote="اگر IntersectionObserver پشتیبانی نشود یا عدد نامعتبر باشد، از مقدار fallback صفر استفاده می‌شود."
      />
    </div>
  `,
})
export class ZenCountUpDoc {
  readonly currentCount = signal(1250);

  readonly htmlExample = `<span zen-count-up="1500" data-zen-duration="2000">0</span>

<script type="module">
  import { ZenCountUp } from 'zenith/directives/zen-count-up';
  ZenCountUp.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-count-up', kind: 'Attribute', type: 'string (integer)', defaultValue: "'0'", description: 'عدد مقصد که شمارش باید به آن برسد.' },
    { name: 'data-zen-duration', kind: 'Attribute', type: 'string (ms)', defaultValue: "'2000'", description: 'مدت زمان کامل شدن شمارش به میلی‌ثانیه.' },
    { name: 'ZenCountUp.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'راه‌اندازی ناظر نمایش روی تمام المان‌های [zen-count-up] داخل root.' },
  ];

  run(target: number): void {
    this.currentCount.set(target);
  }
}
