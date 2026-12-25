import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-parallax-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-parallax</h1>
        <p class="text-slate-600 dark:text-slate-400">ایجاد افکت اختلاف منظر (Parallax) بر اساس اسکرول صفحه</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-parallax</code> با محاسبه ضریب سرعت نسبت به
        <code class="font-mono" dir="ltr">window.scrollY</code> عمق بصری لایه‌ای ایجاد می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">تست ضریب جابجایی</h2>
          <span class="text-xs font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">speed = {{ speed() }}</span>
        </div>
        <input
          type="range"
          min="0.1"
          max="1"
          step="0.1"
          [value]="speed()"
          (input)="onSpeedInput($event)"
          aria-label="ضریب سرعت پارالاکس"
          class="w-full accent-indigo-600"
        />
        <div class="h-24 overflow-hidden rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] flex items-center justify-center">
          <div
            class="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium transition-transform"
            [style.transform]="'translateY(' + (-speed() * 18) + 'px)'"
          >
            لایه پارالاکس (جابجایی {{ (-speed() * 18).toFixed(1) }}px)
          </div>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده scroll با گزینه passive: true تنها پس از فراخوانی apply در سمت مرورگر ثبت می‌شود."
        a11yNote="برای جلوگیری از سرگیجه کاربران دارای اختلال حرکتی، ضریب پارالاکس را ملایم (بین 0.1 تا 0.5) انتخاب کنید."
        edgeNote="از ویژگی GPU-friendly یعنی transform: translateY استفاده می‌شود تا Layout Thrashing رخ ندهد."
      />
    </div>
  `,
})
export class ZenParallaxDoc {
  readonly speed = signal(0.4);

  readonly htmlExample = `<div zen-parallax="0.5" class="hero-layer">محتوای پس‌زمینه</div>

<script type="module">
  import { ZenParallax } from 'zenith/directives/zen-parallax';
  ZenParallax.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-parallax', kind: 'Attribute', type: 'number (string)', defaultValue: "'0.5'", description: 'ضریب نسبت سرعت جابجایی عمودی المان به اسکرول صفحه.' },
    { name: 'ZenParallax.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'ثبت شنونده اسکرول بهینه‌شده برای المان‌های [zen-parallax] درون root.' },
  ];

  onSpeedInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (input) {
      this.speed.set(parseFloat(input.value) || 0.5);
    }
  }
}
