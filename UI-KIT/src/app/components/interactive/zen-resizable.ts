import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-resizable-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-resizable</h1>
        <p class="text-slate-600 dark:text-slate-400">تغییر اندازه دستی پنل‌ها توسط کاربر (Resizable Panels)</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-resizable</code> یک دستگیره تغییر سایز در گوشه پایین-راست
        به المان اضافه کرده و عرض و ارتفاع را با کشیدن تغییر می‌دهد.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش ابعاد پنل</h2>
          <button type="button" (click)="wide.set(!wide())" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white">
            تغییر عرض ({{ wide() ? '320px' : '220px' }})
          </button>
        </div>
        <div
          class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-4 text-xs text-slate-700 dark:text-slate-300 transition-all max-w-full"
          [style.width.px]="wide() ? 320 : 220"
        >
          عرض فعلی پنل: {{ wide() ? '320px' : '220px' }}
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="درج دستگیره .zen-resize-handle و اندازه‌گیری getComputedStyle تنها در سمت مرورگر انجام می‌شود."
        a11yNote="برای پنل‌های کلیدی، امکان تغییر اندازه با کلیدهای جهت‌نما یا تنظیمات پیش‌فرض را اضافه کنید."
        edgeNote="شنونده‌های موقت document برای mousemove و mouseup پس از mouseup حذف می‌شوند تا نشت حافظه رخ ندهد."
      />
    </div>
  `,
})
export class ZenResizableDoc {
  readonly wide = signal(false);

  readonly htmlExample = `<div zen-resizable class="w-64 h-48 border rounded-xl p-4">
  پنل قابل تغییر اندازه
</div>

<script type="module">
  import { ZenResizable } from 'zenith/directives/zen-resizable';
  ZenResizable.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-resizable', kind: 'Attribute', type: 'boolean attribute', defaultValue: "''", description: 'فعال‌سازی دستگیره تغییر عرض و ارتفاع در گوشه المان.' },
    { name: 'zen-resize-handle', kind: 'CSS Token', type: 'CSS class', defaultValue: '12x12 handle', description: 'کلاس دستگیره ایجادشده با نشانگر se-resize.' },
    { name: 'ZenResizable.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'اتصال قابلیت تغییر اندازه به تمام المان‌های [zen-resizable] درون root.' },
  ];
}
