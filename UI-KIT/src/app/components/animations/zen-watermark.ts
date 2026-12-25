import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-watermark-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-watermark</h1>
        <p class="text-slate-600 dark:text-slate-400">افزودن واترمارک متنی غیرتعاملی روی بخش‌های حساس</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-watermark</code> لایه متنی مورب با
        <code class="font-mono" dir="ltr">pointer-events: none</code> روی المان قرار می‌دهد تا مانع کلیک یا تعامل کاربر نشود.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center gap-3">
          <label for="wm-label" class="text-xs font-medium text-slate-700 dark:text-slate-300">متن واترمارک:</label>
          <input
            id="wm-label"
            type="text"
            [value]="watermarkText()"
            (input)="onTextChange($event)"
            class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#27272A] bg-white dark:bg-[#18181B] text-slate-900 dark:text-slate-100 text-xs"
          />
        </div>
        <div class="relative overflow-hidden rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-8 text-center">
          <span
            aria-hidden="true"
            class="pointer-events-none select-none absolute inset-0 flex items-center justify-center -rotate-12 text-2xl font-bold tracking-widest text-rose-500/20"
            dir="ltr"
          >
            {{ watermarkText() }}
          </span>
          <p class="relative text-sm text-slate-700 dark:text-slate-300">محتوای محرمانه و قابل کلیک در زیر لایه واترمارک</p>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="درج لایه واترمارک در DOM پس از فراخوانی apply در کلاینت انجام می‌شود."
        a11yNote="لایه واترمارک با user-select: none و pointer-events: none تنظیم می‌شود تا ناوبری و انتخاب متن اصلی مختل نشود."
        edgeNote="اگر موقعیت CSS المان میزبان static باشد، به‌طور خودکار به relative تغییر می‌یابد."
      />
    </div>
  `,
})
export class ZenWatermarkDoc {
  readonly watermarkText = signal('CONFIDENTIAL');

  readonly htmlExample = `<div zen-watermark="CONFIDENTIAL" data-zen-color="rgba(239,68,68,0.12)">
  محتوای حساس سازمانی
</div>

<script type="module">
  import { ZenWatermark } from 'zenith/directives/zen-watermark';
  ZenWatermark.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-watermark', kind: 'Attribute', type: 'string', defaultValue: "'CONFIDENTIAL'", description: 'متن واترمارک نمایش‌داده‌شده در مرکز المان.' },
    { name: 'data-zen-color', kind: 'Attribute', type: 'CSS color', defaultValue: "'rgba(0,0,0,0.1)'", description: 'رنگ و شفافیت متن واترمارک.' },
    { name: 'ZenWatermark.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'افزودن لایه واترمارک ایمن با textContent روی المان‌های [zen-watermark].' },
  ];

  onTextChange(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (input) {
      this.watermarkText.set(input.value);
    }
  }
}
