import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-truncate-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-truncate</h1>
        <p class="text-slate-600 dark:text-slate-400">کوتاه‌سازی متن چندخطی با سه‌نقطه (Line Clamp)</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-truncate</code> تعداد خطوط نمایش متن را محدود کرده و
        بقیه متن را به‌صورت خودکار با <code class="font-mono" dir="ltr">text-overflow: ellipsis</code> خلاصه می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-medium text-slate-700 dark:text-slate-300">تعداد خطوط:</span>
          @for (count of [1, 2, 3]; track count) {
            <button
              type="button"
              (click)="lines.set(count)"
              class="px-3 py-1 rounded-lg text-xs border transition-colors"
              [class.bg-indigo-600]="lines() === count"
              [class.text-white]="lines() === count"
              [class.border-indigo-600]="lines() === count"
              [class.border-slate-300]="lines() !== count"
              [class.dark:border-[#27272A]]="lines() !== count"
            >
              {{ count }} خط
            </button>
          }
        </div>
        <p
          class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed rounded-xl bg-slate-50 dark:bg-[#18181B] p-4 border border-slate-200 dark:border-[#27272A] overflow-hidden"
          style="display: -webkit-box; -webkit-box-orient: vertical;"
          [style.-webkit-line-clamp]="lines()"
        >
          این یک متن نمونه نسبتا طولانی است که برای نمایش عملکرد کوتاه‌سازی خودکار چندخطی در کارت‌ها، لیست محصولات، پیش‌نمایش مقالات و جداول داده‌ای بدون بهم ریختن چیدمان راست‌چین و چپ‌چین استفاده می‌شود.
        </p>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="پس از اجرای apply استایل‌های -webkit-line-clamp به‌صورت مستقیم روی المان اعمال می‌شوند و بدون نیاز به رصد اسکرول عمل می‌کند."
        a11yNote="متن کامل همچنان در DOM باقی می‌ماند و برای صفحه‌خوان‌ها یا ویژگی title قابل دسترس است."
        edgeNote="برای عملکرد صحیح، المان هدف نباید ارتفاع ثابت کوچک‌تر از ارتفاع خطوط داشته باشد."
      />
    </div>
  `,
})
export class ZenTruncateDoc {
  readonly lines = signal(2);

  readonly htmlExample = `<p zen-truncate="2">
  متن بسیار طولانی که پس از دو خط با سه‌نقطه کوتاه می‌شود.
</p>

<script type="module">
  import { ZenTruncate } from 'zenith/directives/zen-truncate';
  ZenTruncate.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-truncate', kind: 'Attribute', type: 'number (string)', defaultValue: "'1'", description: 'تعداد خطوط مجاز پیش از کوتاه شدن متن.' },
    { name: 'ZenTruncate.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'اعمال استایل‌های Line Clamp به تمام المان‌های [zen-truncate] درون root.' },
  ];
}
