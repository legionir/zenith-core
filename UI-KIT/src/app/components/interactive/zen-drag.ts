import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-drag-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-drag</h1>
        <p class="text-slate-600 dark:text-slate-400">فعال‌سازی قابلیت کشیدن (Drag) با HTML5 Drag &amp; Drop API</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-drag</code> ویژگی
        <code class="font-mono" dir="ltr">draggable="true"</code> را روی المان فعال کرده و شناسه داده را در
        <code class="font-mono" dir="ltr">dataTransfer</code> قرار می‌دهد.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش وضعیت</h2>
        <div
          draggable="true"
          (dragstart)="dragging.set(true)"
          (dragend)="dragging.set(false)"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] text-xs font-medium text-slate-900 dark:text-slate-100 cursor-grab"
          [class.opacity-50]="dragging()"
        >
          <span>کارت قابل کشیدن (task-123)</span>
          <span class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">{{ dragging() ? 'dragging' : 'idle' }}</span>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="اتریبیوت draggable و شنونده‌های dragstart/dragend در مرورگر اعمال می‌شوند."
        a11yNote="برای دسترس‌پذیری کامل، جابجایی آیتم‌ها را از طریق کیبورد (دکمه‌های بالا/پایین یا انتقال) نیز فراهم کنید."
        edgeNote="در موبایل و مرورگرهای لمسی، HTML5 Drag محدود است و استفاده از Pointer Events یا zen-swipe توصیه می‌شود."
      />
    </div>
  `,
})
export class ZenDragDoc {
  readonly dragging = signal(false);

  readonly htmlExample = `<div zen-drag="task-123" class="task-card">کارت وظیفه</div>

<script type="module">
  import { ZenDrag } from 'zenith/directives/zen-drag';
  ZenDrag.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-drag', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'مقدار متنی ارسالی در dataTransfer هنگام شروع کشیدن (text/plain).' },
    { name: 'zen-dragging', kind: 'CSS Token', type: 'CSS class', defaultValue: 'applied on dragstart', description: 'کلاس موقت اضافه‌شده به المان در حین کشیدن همراه با opacity: 0.5.' },
    { name: 'ZenDrag.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'آماده‌سازی تمام المان‌های [zen-drag] داخل root.' },
  ];
}
