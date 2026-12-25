import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-sortable-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-sortable</h1>
        <p class="text-slate-600 dark:text-slate-400">مرتب‌سازی فرزندان لیست با Drag &amp; Drop و رویداد بازگشتی</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-sortable</code> فرزندان مستقیم لیست را قابل کشیدن کرده
        و هنگام رهاسازی ترتیب جدید را به تابع <code class="font-mono" dir="ltr">zen-on-sort</code> گزارش می‌دهد.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش ترتیب آیتم‌ها</h2>
          <button type="button" (click)="reverse()" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white">معکوس کردن ترتیب</button>
        </div>
        <ul class="space-y-2 text-xs">
          @for (item of items(); track item) {
            <li class="px-3 py-2 rounded-lg border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] text-slate-800 dark:text-slate-200">
              {{ item }}
            </li>
          }
        </ul>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده‌های drag و تغییر ترتیب DOM پس از فراخوانی apply در مرورگر متصل می‌شوند."
        a11yNote="در کنار جابجایی کشیدنی، دکمه‌های انتقال به بالا و پایین برای کاربران صفحه‌خوان و موبایل ضروری است."
        edgeNote="فرزندان لیست باید به‌صورت مستقیم داخل المان دارای zen-sortable قرار گیرند."
      />
    </div>
  `,
})
export class ZenSortableDoc {
  readonly items = signal(['آیتم اول', 'آیتم دوم', 'آیتم سوم']);

  readonly htmlExample = `<ul zen-sortable zen-on-sort="handleSort">
  <li>آیتم ۱</li>
  <li>آیتم ۲</li>
</ul>

<script type="module">
  import { ZenSortable } from 'zenith/directives/zen-sortable';
  ZenSortable.apply(document.body, {
    handleSort: ({ items }) => console.log('ترتیب جدید:', items.length),
  });
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-sortable', kind: 'Attribute', type: 'boolean attribute', defaultValue: "''", description: 'لیست والد که فرزندان مستقیم آن قابل جابجایی می‌شوند.' },
    { name: 'zen-on-sort', kind: 'Attribute', type: 'string (method key)', defaultValue: 'undefined', description: 'نام متد context جهت دریافت { list, items } پس از رهاسازی.' },
    { name: 'zen-sortable-dragging', kind: 'CSS Token', type: 'CSS class', defaultValue: 'toggled on drag', description: 'کلاس اضافه‌شده به آیتم در حال جابجایی همراه با opacity: 0.4.' },
    { name: 'ZenSortable.apply(root, context?)', kind: 'Method', type: '(root: HTMLElement, context?: Record<string, unknown>) => void', defaultValue: '-', description: 'اتصال قابلیت مرتب‌سازی به لیست‌های [zen-sortable].' },
  ];

  reverse(): void {
    this.items.set([...this.items()].reverse());
  }
}
