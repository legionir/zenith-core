import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { zenScheduler } from '@zenith/core/zen-scheduler';

@Component({
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-scheduler-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-6">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenScheduler — زمان‌بند به‌روزرسانی DOM</h1>
        <p class="text-slate-600 dark:text-slate-400">ابزاری قدرتمند برای دسته‌بندی تغییرات DOM و جلوگیری از Layout Thrashing</p>
      </div>

      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] flex flex-wrap items-center justify-between gap-3">
        <button type="button" (click)="runBatch()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium cursor-pointer">
          اجرای دسته‌ای Read &rarr; Write
        </button>
        <span class="text-xs font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">{{ batchLog() }}</span>
      </div>

      <zen-doc-api-table title="جدول API کلاس ZenScheduler" [rows]="apiRows" />

      <div class="space-y-3">
        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="snippet" language="typescript" />
      </div>

      <zen-doc-notes
        ssrNote="در نبود requestAnimationFrame در Node/SSR از fallback ایمن setTimeout/صف‌بندی بدون خطا استفاده می‌شود."
        edgeNote="تمامی وظایف read پیش از وظایف write در فریم بعد اجرا می‌شوند تا محاسبه چیدمان (reflow) به حداقل برسد."
      />
    </div>
  `,
})
export class ZenSchedulerDoc {
  readonly batchLog = signal('در انتظار زمان‌بندی...');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zenScheduler.read(task)', kind: 'Method', type: 'void', defaultValue: '—', description: 'افزودن وظیفه خواندن اندازه‌های DOM به صف فاز اول' },
    { name: 'zenScheduler.write(task)', kind: 'Method', type: 'void', defaultValue: '—', description: 'افزودن وظیفه اعمال تغییرات DOM به صف فاز دوم' },
  ];

  readonly snippet = `import { zenScheduler } from '@zenith/core/zen-scheduler';

zenScheduler.read(() => {
  const width = element.offsetWidth;
  zenScheduler.write(() => {
    element.style.width = width * 2 + 'px';
  });
});`;

  runBatch(): void {
    const order: string[] = [];
    zenScheduler.read(() => {
      order.push('read');
      zenScheduler.write(() => {
        order.push('write');
        this.batchLog.set(`executed: ${order.join(' -> ')}`);
      });
    });
  }
}
