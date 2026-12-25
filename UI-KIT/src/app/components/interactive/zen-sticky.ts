import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-sticky-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-sticky</h1>
        <p class="text-slate-600 dark:text-slate-400">تشخیص وضعیت چسبیده‌شدن المان‌های sticky و اعمال کلاس سفارشی</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-sticky</code> با قراردادن یک المان ناظر (Sentinel)
        پیش از المان چسبنده، هنگام چسبیدن کلاس <code class="font-mono" dir="ltr">zen-stuck-class</code> را اعمال می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">شبیه‌سازی وضعیت Stuck</h2>
          <button type="button" (click)="stuck.set(!stuck())" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white">
            {{ stuck() ? 'حالت عادی' : 'حالت Stuck' }}
          </button>
        </div>
        <div
          class="p-3 rounded-xl border text-xs transition-all"
          [class.shadow-md]="stuck()"
          [class.border-indigo-500]="stuck()"
          [class.bg-indigo-50]="stuck()"
          [class.dark:bg-indigo-950/30]="stuck()"
          [class.border-slate-200]="!stuck()"
          [class.dark:border-[#27272A]]="!stuck()"
        >
          وضعیت فعلی: {{ stuck() ? 'چسبیده (zen-is-stuck فعال)' : 'در جریان عادی صفحه' }}
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="درج sentinel و اتصال IntersectionObserver تنها در محیط مرورگر و پس از فراخوانی apply انجام می‌شود."
        a11yNote="از ارتفاع زیاد المان‌های sticky در صفحه موبایل (375px) خودداری کنید تا محتوای اصلی پوشانده نشود."
        edgeNote="برای عملکرد position: sticky هیچ‌یک از والدین نباید overflow: hidden داشته باشد."
      />
    </div>
  `,
})
export class ZenStickyDoc {
  readonly stuck = signal(false);

  readonly htmlExample = `<header zen-sticky data-zen-top="0" zen-stuck-class="shadow-md">
  نوار بالای صفحه
</header>

<script type="module">
  import { ZenSticky } from 'zenith/directives/zen-sticky';
  ZenSticky.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-sticky', kind: 'Attribute', type: 'boolean attribute', defaultValue: "''", description: 'تنظیم position: sticky و رصد زمان چسبیدن المان.' },
    { name: 'data-zen-top', kind: 'Attribute', type: 'string (px)', defaultValue: "'0'", description: 'فاصله از بالای کانتینر بر حسب پیکسل.' },
    { name: 'zen-stuck-class', kind: 'Attribute', type: 'string (CSS classes)', defaultValue: "'zen-is-stuck'", description: 'کلاس یا کلاس‌های اضافه‌شده هنگام چسبیدن المان.' },
    { name: 'ZenSticky.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'راه‌اندازی تمام المان‌های [zen-sticky] داخل root.' },
  ];
}
