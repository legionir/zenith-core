import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { zenErrorBoundary } from '@zenith/core/zen-error-boundary';

@Component({
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-error-boundary-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-6">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenErrorBoundary — محدودکننده خطا</h1>
        <p class="text-slate-600 dark:text-slate-400">گرفتن خطاهای ناخواسته و اجرای کدها به صورت کاملاً ایمن</p>
      </div>

      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] flex flex-wrap items-center justify-between gap-3">
        <button type="button" (click)="runSafeTest()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium cursor-pointer">
          شبیه‌سازی خطای کنترل‌شده
        </button>
        <span class="text-xs font-mono text-emerald-600 dark:text-emerald-400" dir="ltr">{{ safeOutput() }}</span>
      </div>

      <zen-doc-api-table title="جدول API کلاس ZenErrorBoundary" [rows]="apiRows" />

      <div class="space-y-3">
        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="snippet" language="typescript" />
      </div>

      <zen-doc-notes
        ssrNote="متد executeSafely در هر دو محیط Node SSR و مرورگر قابل اجراست و شنونده‌های window در SSR نادیده گرفته می‌شوند."
        edgeNote="هنگام استفاده از کامپوننت <zen-error-boundary> خطای رخ‌داده با escapeHtml رندر شده و دکمه تلاش مجدد رویداد zen-retry را ارسال می‌کند."
      />
    </div>
  `,
})
export class ZenErrorBoundaryDoc {
  readonly safeOutput = signal('آماده برای آزمایش');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zenErrorBoundary.catch(cb)', kind: 'Method', type: '() => void', defaultValue: '—', description: 'ثبت هندلر سراسری برای خطاهای ثبت‌شده و بازگرداندن unsubscribe' },
    { name: 'zenErrorBoundary.executeSafely(fn, fallback)', kind: 'Method', type: 'T', defaultValue: 'fallback', description: 'اجرای تابع در بلوک ایمن و بازگرداندن مقدار جایگزین هنگام بروز خطا' },
  ];

  readonly snippet = `import { zenErrorBoundary } from '@zenith/core/zen-error-boundary';

const unsubscribe = zenErrorBoundary.catch((error) => {
  console.error('[Zenith Error]:', error.message);
});

const safeResult = zenErrorBoundary.executeSafely(() => {
  throw new Error('Something went wrong!');
}, 'Default Value');`;

  runSafeTest(): void {
    const result = zenErrorBoundary.executeSafely<string>(() => {
      throw new Error('Simulated runtime fault');
    }, 'Fallback Value Restored');
    this.safeOutput.set(result ?? 'Fallback Value Restored');
  }
}
