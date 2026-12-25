import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { ZenA11yChecker, A11yIssue } from '@zenith/index';

@Component({
  selector: 'app-zen-a11y-checker-doc',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2 font-sans">بررسی دسترسی‌پذیری (ZenA11yChecker)</h1>
        <p class="text-slate-600 dark:text-slate-400 font-sans">موتور بومی بررسی انطباق وب‌سایت با کدهای بهینه و استانداردهای WCAG 2.1</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-6">
          <h3 class="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
            <mat-icon class="text-sm">analytics</mat-icon>
            محیط تست تعاملی کد و خطایابی دسترسی (A11y Sandbox)
          </h3>

          <div class="space-y-4">
            <label for="a11y-html-input" class="block text-xs text-slate-600 dark:text-slate-400">کد HTML آزمایشی جهت ممیزی:</label>
            <textarea
              id="a11y-html-input"
              #htmlCodeInput
              rows="6"
              style="font-family: monospace; direction: ltr;"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-indigo-300 font-mono outline-none focus:border-indigo-500/50 transition-colors"
              placeholder="<!-- کدهای HTML تستر -->"><div>
  <img src="banner.png">
  <button class="icon-only-btn"><span class="material-icons">home</span></button>
  <input type="text" placeholder="نام کاربری" />
  <div id="duplicate-row">اول</div>
  <div id="duplicate-row">دوم</div>
</div></textarea>

            <div class="flex gap-2">
              <button
                type="button"
                (click)="runSandboxAudit(htmlCodeInput.value)"
                class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1">
                <mat-icon class="text-xs">search</mat-icon>
                شروع آنالیز فوری
              </button>
              <button
                type="button"
                (click)="exportReport()"
                [disabled]="issues().length === 0"
                class="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1">
                <mat-icon class="text-xs">download</mat-icon>
                گزارش HTML
              </button>
            </div>
          </div>

          @if (issues().length > 0) {
            <div class="space-y-3.5">
              <span class="block text-xs font-semibold text-rose-500 dark:text-rose-400">تعداد {{ issues().length }} مورد خطا شناسایی شد:</span>
              <div class="max-h-[220px] overflow-y-auto space-y-2 pr-1">
                @for (issue of issues(); track issue.rule + ':' + issue.target) {
                  <div class="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-1.5 text-xs text-right">
                    <div class="flex justify-between items-center">
                      <span class="font-bold text-slate-300">قانون: {{ issue.rule }}</span>
                      <span
                        [class]="issue.severity === 'critical' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'"
                        class="px-2 py-0.5 rounded text-[9px] font-bold">
                        {{ issue.severity === 'critical' ? 'بحرانی' : 'متوسط' }}
                      </span>
                    </div>
                    <p class="text-slate-400 text-[11px] leading-relaxed">{{ issue.message }}</p>
                    <code class="block text-left text-[10px] text-pink-400 bg-black/40 p-1 rounded font-mono truncate" dir="ltr" [title]="issue.target">{{ issue.target }}</code>
                  </div>
                }
              </div>
            </div>
          } @else if (hasChecked()) {
            <div class="bg-emerald-950/20 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 p-4 rounded-xl text-center text-xs">
              خروجی تمیز است! کدهای شما هیچ خطای ممیزی دسترسی‌پذیری نداشتند.
            </div>
          }
        </div>

        <div class="space-y-6">
          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
              <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
              مثال کدنویسی و اجرای ممیزی دسترسی‌پذیری
            </h3>
            <zen-code-block [code]="a11ySnippet" language="typescript"></zen-code-block>
          </div>
        </div>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="متد ZenA11yChecker.check در صورت نبود document با آرایه خالی برمی‌گردد تا در SSR خطا ایجاد نشود."
        a11yNote="بررسی خودکار alt تصاویر، برچسب دکمه‌ها، فیلدهای فرم، شناسه‌های یکتا و ترتیب سلسله‌مراتبی تیترها (H1-H6)."
      />
    </div>
  `
})
export class ZenA11yCheckerDoc {
  readonly issues = signal<A11yIssue[]>([]);
  readonly hasChecked = signal(false);

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenA11yChecker.check(root?)', kind: 'Method', type: 'Promise<A11yIssue[]>', defaultValue: 'document.body', description: 'اسکن درخت DOM و بازگرداندن لیست خطاهای دسترسی‌پذیری' },
    { name: 'ZenA11yChecker.report(options)', kind: 'Method', type: 'Promise<void>', defaultValue: '-', description: 'تولید گزارش ساختاریافته (HTML/JSON) و ذخیره آخرین خروجی' },
    { name: 'A11yIssue', kind: 'API', type: '{ rule, severity, message, target }', defaultValue: '-', description: 'ساختار داده هر خطای کشف‌شده همراه با شدت و المان هدف' }
  ];

  readonly a11ySnippet = `import { ZenA11yChecker } from '@zenith/index';

const issues = await ZenA11yChecker.check(document.body);
console.log('ممیزی‌ها:', issues);

await ZenA11yChecker.report({
  format: 'html',
  output: 'a11y-report.html'
});`;

  async runSandboxAudit(rawHtml: string) {
    if (!rawHtml) return;
    const mockContainer = document.createElement('div');
    mockContainer.innerHTML = rawHtml;
    const res = await ZenA11yChecker.check(mockContainer);
    this.issues.set(res);
    this.hasChecked.set(true);
  }

  async exportReport() {
    await ZenA11yChecker.report({
      format: 'html',
      output: 'a11y-report.html'
    });
    const latestHtml = localStorage.getItem('zen_a11y_latest_report');
    if (latestHtml) {
      const blob = new Blob([latestHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'zenith-a11y-report.html';
      a.click();
      URL.revokeObjectURL(url);
    }
  }
}
export default ZenA11yCheckerDoc;
