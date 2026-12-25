import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-zoom-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-zoom</h1>
        <p class="text-slate-600 dark:text-slate-400">بزرگنمایی نرم المان‌ها هنگام عبور نشانگر (Hover)</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-zoom</code> بدون نیاز به تعریف کلاس‌های اضافی،
        انیمیشن <code class="font-mono" dir="ltr">transform: scale(...)</code> را هنگام ورود و خروج ماوس تنظیم می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش ضریب بزرگنمایی</h2>
          <span class="text-xs font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">scale({{ zoomed() ? factor() : 1 }})</span>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            (click)="zoomed.set(!zoomed())"
            class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {{ zoomed() ? 'بازگشت به اندازه اصلی' : 'اعمال بزرگنمایی' }}
          </button>
          <div
            class="px-5 py-3 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] text-xs font-medium text-slate-800 dark:text-slate-200 transition-transform duration-300"
            [style.transform]="zoomed() ? 'scale(' + factor() + ')' : 'scale(1)'"
          >
            کارت قابل بزرگنمایی
          </div>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده‌های mouseenter و mouseleave تنها در محیط مرورگر و پس از اجرای apply اضافه می‌شوند."
        a11yNote="پیشنهاد می‌شود برای تعامل کیبورد روی لینک‌ها یا دکمه‌ها، افکت فوکوس مشابه (:focus-visible) را همراه کنید."
        edgeNote="از overflow-hidden روی کانتینر والد استفاده کنید تا بزرگنمایی از کادر کارت بیرون نزند."
      />
    </div>
  `,
})
export class ZenZoomDoc {
  readonly zoomed = signal(false);
  readonly factor = signal(1.08);

  readonly htmlExample = `<img src="banner.webp" alt="بنر محصول" zen-zoom="1.1" />

<script type="module">
  import { ZenZoom } from 'zenith/directives/zen-zoom';
  ZenZoom.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-zoom', kind: 'Attribute', type: 'number (string)', defaultValue: "'1.1'", description: 'ضریب بزرگنمایی المان هنگام قرار گرفتن ماوس روی آن.' },
    { name: 'ZenZoom.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'اتصال transition و رویدادهای بزرگنمایی به تمام المان‌های [zen-zoom].' },
  ];
}
