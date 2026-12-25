import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-appear-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-appear</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش انیمیشنی المان‌ها هنگام ورود به محدوده دید (Scroll Reveal)</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-appear</code> با استفاده از
        <code class="font-mono" dir="ltr">IntersectionObserver</code> المان را در ورود به ناحیه دید با کلاس انیمیشنی دلخواه ظاهر می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش تعاملی</h2>
          <button
            type="button"
            (click)="replay()"
            class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
          >
            اجرای مجدد انیمیشن
          </button>
        </div>
        <div
          class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-6 text-center transition-all duration-500"
          [class.opacity-0]="!visible()"
          [class.translate-y-3]="!visible()"
          [class.opacity-100]="visible()"
          [class.translate-y-0]="visible()"
        >
          <p class="text-sm font-medium text-slate-900 dark:text-slate-100">المان با افکت ورود ظاهر شد</p>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">نحوه استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="در اجرای SSR المان‌ها از IntersectionObserver عبور نمی‌کنند و تنها در مرورگر توسط ZenAppear.apply متصل می‌شوند."
        a11yNote="برای کاربران حساس به حرکت (prefers-reduced-motion)، انیمیشن‌ها باید با مدت کوتاه یا غیرفعال‌سازی CSS همراه باشند."
        edgeNote="المان پس از اولین نمایش از observer خارج (unobserve) می‌شود تا پردازش اضافی در اسکرول ایجاد نشود."
      />
    </div>
  `,
})
export class ZenAppearDoc {
  readonly visible = signal(true);

  readonly htmlExample = `<div zen-appear="zen-fade-in" data-zen-delay="200">
  محتوای انیمیشن دار
</div>

<script type="module">
  import { ZenAppear } from 'zenith/directives/zen-appear';
  ZenAppear.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-appear', kind: 'Attribute', type: 'string', defaultValue: "'zen-fade-in'", description: 'نام کلاس CSS که هنگام ورود المان به viewport به آن اضافه می‌شود.' },
    { name: 'data-zen-delay', kind: 'Attribute', type: 'string (ms)', defaultValue: 'undefined', description: 'تاخیر شروع انیمیشن بر حسب میلی‌ثانیه روی animationDelay.' },
    { name: 'ZenAppear.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'اتصال IntersectionObserver به تمام المان‌های دارای zen-appear درون root.' },
  ];

  replay(): void {
    this.visible.set(false);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => this.visible.set(true), 120);
    } else {
      this.visible.set(true);
    }
  }
}
