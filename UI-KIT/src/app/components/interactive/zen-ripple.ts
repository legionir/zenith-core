import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-ripple-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-ripple</h1>
        <p class="text-slate-600 dark:text-slate-400">افکت موجی بازخورد کلیک با Web Animations API</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-ripple</code> روی رویداد
        <code class="font-mono" dir="ltr">mousedown</code> دایره موجی در نقطه کلیک تولید کرده و پس از ۵۰۰ میلی‌ثانیه از DOM حذف می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش تعاملی</h2>
        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            (click)="clicks.set(clicks() + 1)"
            class="relative overflow-hidden px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium active:scale-[0.98] transition-all"
          >
            دکمه تعاملی (کلیک: {{ clicks() }})
          </button>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده mousedown و انیمیشن Web Animations API تنها در مرورگر اجرا می‌شوند."
        a11yNote="موج تزئینی با pointer-events: none ایجاد می‌شود و بر رویدادهای کلیک و فوکوس کیبورد تاثیری نمی‌گذارد."
        edgeNote="روی المان میزبان به‌صورت خودکار overflow: hidden و در صورت نیاز position: relative تنظیم می‌شود."
      />
    </div>
  `,
})
export class ZenRippleDoc {
  readonly clicks = signal(0);

  readonly htmlExample = `<button zen-ripple class="px-4 py-2 rounded bg-indigo-600 text-white">
  کلیک کنید
</button>

<script type="module">
  import { ZenRipple } from 'zenith/directives/zen-ripple';
  ZenRipple.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-ripple', kind: 'Attribute', type: 'boolean attribute', defaultValue: "''", description: 'افزودن انیمیشن موجی ۵۰۰ms روی mousedown از مختصات کلیک.' },
    { name: 'ZenRipple.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'اتصال دایرکتیو به تمام دکمه‌ها و المان‌های [zen-ripple].' },
  ];
}
