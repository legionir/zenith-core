import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-drop-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-drop</h1>
        <p class="text-slate-600 dark:text-slate-400">تعریف ناحیه دریافت (Drop Zone) و خواندن داده کشیده‌شده</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-drop</code> در کنار
        <code class="font-mono" dir="ltr">zen-drag</code> کار کرده و هنگام رها کردن آیتم، داده <code class="font-mono" dir="ltr">droppedData</code> را تحویل می‌دهد.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">شبیه‌سازی رهاسازی</h2>
        <div class="flex flex-wrap items-center gap-3">
          <button type="button" (click)="lastDropped.set('task-123')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white">
            شبیه‌سازی Drop با task-123
          </button>
          <span class="text-xs font-mono text-emerald-700 dark:text-emerald-400" dir="ltr">droppedData = {{ lastDropped() }}</span>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده‌های dragover، dragleave و drop تنها پس از اجرای apply در مرورگر متصل می‌شوند."
        a11yNote="برای نواحی رهاسازی وضعیت بصری مشخص با کلاس zen-drag-over و برچسب aria-dropeffect در نظر بگیرید."
        edgeNote="اگر کاربر آیتمی بیرون از المان‌های zen-drag رها کند، مقدار droppedData ممکن است خالی یا undefined باشد."
      />
    </div>
  `,
})
export class ZenDropDoc {
  readonly lastDropped = signal('none');

  readonly htmlExample = `<div zen-drop="dropItem" class="kanban-column">ستون هدف</div>

<script type="module">
  import { ZenDrop } from 'zenith/directives/zen-drop';
  const ctx = {
    dropItem: ({ droppedData }) => console.log('Received ID:', droppedData),
  };
  ZenDrop.apply(document.body, ctx);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-drop', kind: 'Attribute', type: 'string (method key)', defaultValue: "''", description: 'نام متد داخل context برای دریافت { droppedData, originalEvent }.' },
    { name: 'zen-drag-over', kind: 'CSS Token', type: 'CSS class', defaultValue: 'toggled on dragover', description: 'کلاس اضافه‌شده هنگام عبور آیتم کشیده‌شده از روی ناحیه هدف.' },
    { name: 'ZenDrop.apply(root, context)', kind: 'Method', type: '(root: HTMLElement, context: Record<string, unknown>) => void', defaultValue: '-', description: 'راه‌اندازی نواحی رهاسازی داخل root.' },
  ];
}
