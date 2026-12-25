import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-typewriter-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-typewriter</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش متنی با افکت تایپ ماشین‌تحریر هنگام ورود به صفحه</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-typewriter</code> متن تعیین‌شده را کاراکتر به کاراکتر با سرعت قابل تنظیم نمایش می‌دهد.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش</h2>
          <button type="button" (click)="restart()" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white">تکرار افکت</button>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-4 font-mono text-sm text-slate-900 dark:text-slate-100 min-h-12" dir="ltr">
          {{ shownText() }}
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="با بررسی پشتیبانی IntersectionObserver تنها در مرورگر تایپ تدریجی را اجرا می‌کند."
        a11yNote="برای متون طولانی بهتر است متن کامل را در aria-label نگه دارید تا خوانش صفحه‌خوان قطعه‌قطعه نشود."
        edgeNote="اتریبیوت zen-typewriter پس از شروع تایپ حذف می‌شود تا از اجرای تکراری در اسکرول جلوگیری شود."
      />
    </div>
  `,
})
export class ZenTypewriterDoc {
  readonly shownText = signal('Welcome to Zenith UI Kit');

  readonly htmlExample = `<div zen-typewriter="Welcome to Zenith" data-zen-speed="50"></div>

<script type="module">
  import { ZenTypewriter } from 'zenith/directives/zen-typewriter';
  ZenTypewriter.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-typewriter', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'متن نهایی که کاراکتر به کاراکتر نمایش داده می‌شود.' },
    { name: 'data-zen-speed', kind: 'Attribute', type: 'string (ms)', defaultValue: "'50'", description: 'فاصله زمانی بین چاپ هر کاراکتر بر حسب میلی‌ثانیه.' },
    { name: 'ZenTypewriter.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'اتصال IntersectionObserver به المان‌های تایپ شونده درون root.' },
  ];

  restart(): void {
    const full = 'Welcome to Zenith UI Kit';
    this.shownText.set('');
    if (typeof window !== 'undefined') {
      window.setTimeout(() => this.shownText.set(full), 150);
    } else {
      this.shownText.set(full);
    }
  }
}
