import { ChangeDetectionStrategy, Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { ZenNumberFormat } from '@zenith/index';

@Component({
  selector: 'app-zen-number-format-doc',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-number-format-doc-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2 font-sans">فرمت‌دهی و بومی‌سازی اعداد (ZenNumberFormat)</h1>
        <p class="text-slate-600 dark:text-slate-400 font-sans">تبدیل اعداد به حروف فارسی، جداسازی ارقام مالی (ریال و تومان) و تبدیل دوسویه ارقام فارسی و لاتین</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-6">
          <h3 class="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 pb-3 border-b border-slate-200 dark:border-[#27272A]">
            <mat-icon class="text-sm">analytics</mat-icon>
            کارگاه تعاملی فرمت‌های عددی
          </h3>

          <div class="space-y-4">
            <div class="space-y-2">
              <label for="num-raw-input" class="block text-xs text-slate-600 dark:text-slate-400 font-medium">مقدار عددی خام:</label>
              <input
                id="num-raw-input"
                type="number"
                [value]="rawNumber()"
                (input)="onNumberChange($event)"
                placeholder="مثلاً 1234567"
                class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-mono text-left"
                dir="ltr"
              />
            </div>

            <div class="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>واحد نمایش نرخ مالی:</span>
              <div class="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800">
                <button
                  type="button"
                  (click)="selectedCurrency.set('IRR')"
                  [class]="selectedCurrency() === 'IRR' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'"
                  class="px-2.5 py-1 rounded text-[10px] transition-all">ریال (IRR)</button>
                <button
                  type="button"
                  (click)="selectedCurrency.set('IRT')"
                  [class]="selectedCurrency() === 'IRT' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'"
                  class="px-2.5 py-1 rounded text-[10px] transition-all">تومان (IRT)</button>
              </div>
            </div>

            <div class="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2.5">
              <div class="flex justify-between items-center text-xs text-slate-400">
                <span>نمایش مالی:</span>
                <span class="text-emerald-400 font-bold">{{ formattedCurrency() }}</span>
              </div>
              <div class="flex justify-between items-center text-xs text-slate-400">
                <span>جداکننده‌های ۳ رقمی:</span>
                <span class="text-slate-200 font-bold font-mono">{{ formattedNumber() }}</span>
              </div>
              <div class="flex justify-between items-center text-xs text-slate-400">
                <span>تبدیل به حروف فارسی:</span>
                <span class="text-indigo-400 font-bold">{{ spelledString() }}</span>
              </div>
            </div>
          </div>

          <div class="space-y-4 pt-4 border-t border-slate-200 dark:border-[#27272A]">
            <label for="num-mixed-input" class="block text-xs font-bold text-slate-700 dark:text-slate-300">تبدیل ارقام بومی به لاتین و بالعکس:</label>
            <input
              id="num-mixed-input"
              type="text"
              #mixedInput
              value="تلفن 09121234567 در سال 1403"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-sans"
            />
            <div class="grid grid-cols-2 gap-2 text-center">
              <button
                type="button"
                (click)="convertDigits(mixedInput.value, 'toFarsi')"
                class="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all">
                ارقام فارسی شود
              </button>
              <button
                type="button"
                (click)="convertDigits(mixedInput.value, 'toLatin')"
                class="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all">
                ارقام لاتین شود
              </button>
            </div>
            @if (digitOutput()) {
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 flex justify-between items-center">
                <span>نتیجه:</span>
                <span class="text-emerald-400 font-bold font-mono">{{ digitOutput() }}</span>
              </div>
            }
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
              <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
              کدهای راهنمای استفاده (ZenNumberFormat)
            </h3>
            <zen-code-block [code]="cheatCode" language="typescript"></zen-code-block>
          </div>
        </div>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="تمامی متدهای ZenNumberFormat توابع خالص بدون نیاز به DOM هستند و روی Node SSR خروجی یکسان با مرورگر تولید می‌کنند."
        edgeNote="برای اعداد بسیار بزرگ (بیش از Number.MAX_SAFE_INTEGER) یا رشته‌های ورودی با ارقام عربی، ابتدا نرمال‌سازی به ارقام لاتین انجام می‌شود."
      />
    </div>
  `
})
export class ZenNumberFormatDoc {
  readonly rawNumber = signal(1234567);
  readonly selectedCurrency = signal('IRR');
  readonly digitOutput = signal<string | null>(null);

  readonly formattedNumber = computed(() => ZenNumberFormat.format(this.rawNumber(), 'fa-IR'));
  readonly formattedCurrency = computed(() => ZenNumberFormat.currency(this.rawNumber(), this.selectedCurrency(), 'fa'));
  readonly spelledString = computed(() => ZenNumberFormat.toWords(this.rawNumber(), 'fa'));

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenNumberFormat.format(num, locale?)', kind: 'Method', type: 'string', defaultValue: "'fa-IR'", description: 'فرمت‌دهی سه‌رقمی عدد بر اساس لوکال انتخابی' },
    { name: 'ZenNumberFormat.currency(num, code, locale?)', kind: 'Method', type: 'string', defaultValue: "'IRR'", description: 'فرمت‌دهی مبلغ به همراه پسوند ریال یا تومان' },
    { name: 'ZenNumberFormat.toWords(num, locale?)', kind: 'Method', type: 'string', defaultValue: "'fa'", description: 'تبدیل عدد به حروف فارسی خوانا برای فاکتور و چک' },
    { name: 'ZenNumberFormat.toFarsiDigits(str)', kind: 'Method', type: 'string', defaultValue: '-', description: 'تبدیل ارقام لاتین داخل رشته به ارقام فارسی' },
    { name: 'ZenNumberFormat.toLatinDigits(str)', kind: 'Method', type: 'string', defaultValue: '-', description: 'تبدیل ارقام فارسی و عربی داخل رشته به لاتین جهت ارسال به سرور' }
  ];

  readonly cheatCode = `import { ZenNumberFormat } from '@zenith/index';

ZenNumberFormat.format(1234567, 'fa-IR');      // '۱٬۲۳۴٬۵۶۷'
ZenNumberFormat.currency(45000, 'IRT', 'fa');  // '۴۵٬۰۰۰ تومان'
ZenNumberFormat.toWords(500, 'fa');            // 'پانصد'
ZenNumberFormat.toFarsiDigits('1403/3/15');    // '۱۴۰۳/۳/۱۵'
ZenNumberFormat.toLatinDigits('۱۴۰۳');         // '1403'`;

  onNumberChange(event: Event) {
    const value = parseFloat((event.target as HTMLInputElement).value);
    this.rawNumber.set(isNaN(value) ? 0 : value);
  }

  convertDigits(val: string, mode: 'toFarsi' | 'toLatin') {
    this.digitOutput.set(
      mode === 'toFarsi' ? ZenNumberFormat.toFarsiDigits(val) : ZenNumberFormat.toLatinDigits(val)
    );
  }
}
export default ZenNumberFormatDoc;
