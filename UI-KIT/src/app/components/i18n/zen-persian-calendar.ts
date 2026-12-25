import { ChangeDetectionStrategy, Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { JalaliDate } from '@zenith/index';

@Component({
  selector: 'app-zen-persian-calendar-doc',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-persian-calendar-doc-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2 font-sans">تقویم هجری شمسی (JalaliDate)</h1>
        <p class="text-slate-600 dark:text-slate-400 font-sans">کلاس تقویم شمسی برای تبدیل دوسویه میلادی و شمسی، محاسبات تاریخ، تشخیص تعطیلات رسمی و فرمت‌بندی</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-6">
          <h3 class="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 pb-3 border-b border-slate-200 dark:border-[#27272A]">
            <mat-icon class="text-sm">calendar_month</mat-icon>
            موتور محاسبات تقویم شمسی
          </h3>

          <div class="space-y-3">
            <label for="jalali-greg-input" class="block text-xs text-slate-600 dark:text-slate-400 font-medium">انتخاب تاریخ میلادی جهت تبدیل فوری:</label>
            <input
              id="jalali-greg-input"
              type="date"
              [value]="selectedGregorian()"
              (change)="onGregorianChange($event)"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-mono text-left"
              dir="ltr"
            />
          </div>

          <div class="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
            <div class="flex justify-between items-center text-xs text-slate-400">
              <span>تاریخ تبدیل شده (شمسی):</span>
              <span class="text-emerald-400 font-bold font-mono" dir="ltr">{{ jalaliFormatted() }}</span>
            </div>
            <div class="flex justify-between items-center text-xs text-slate-400">
              <span>روز / ماه / سال مجزا:</span>
              <span class="text-indigo-400 font-medium font-mono" dir="ltr">
                {{ jalaliDate()?.day }} / {{ jalaliDate()?.month }} / {{ jalaliDate()?.year }}
              </span>
            </div>
            <div class="flex justify-between items-center text-xs text-slate-400">
              <span>وضعیت تعطیلی / جمعه:</span>
              <span
                class="px-2 py-0.5 text-[10px] rounded font-bold"
                [class]="isHoliday() ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-300'">
                {{ isHoliday() ? 'تعطیل رسمی یا جمعه' : 'روز کاری عادی' }}
              </span>
            </div>
          </div>

          <div class="space-y-3 pt-4 border-t border-slate-200 dark:border-[#27272A]">
            <h4 class="text-xs font-bold text-slate-700 dark:text-slate-300">عملیات زمانی:</h4>
            <div class="grid grid-cols-3 gap-2 text-center">
              <button
                type="button"
                (click)="manipulateDate(7, 'day')"
                class="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all flex flex-col items-center gap-1">
                <span class="text-[10px] text-slate-400">۷ روز بعد</span>
                <span class="font-bold font-mono text-indigo-400" dir="ltr">{{ formatOffset(7, 'day') }}</span>
              </button>
              <button
                type="button"
                (click)="manipulateDate(1, 'month')"
                class="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all flex flex-col items-center gap-1">
                <span class="text-[10px] text-slate-400">۱ ماه بعد</span>
                <span class="font-bold font-mono text-indigo-400" dir="ltr">{{ formatOffset(1, 'month') }}</span>
              </button>
              <button
                type="button"
                (click)="manipulateDate(-12, 'month')"
                class="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all flex flex-col items-center gap-1">
                <span class="text-[10px] text-slate-400">۱ سال قبل</span>
                <span class="font-bold font-mono text-indigo-400" dir="ltr">{{ formatOffset(-1, 'year') }}</span>
              </button>
            </div>
          </div>

          <div class="space-y-3 pt-4 border-t border-slate-200 dark:border-[#27272A]">
            <label for="jalali-parse-input" class="block text-xs text-slate-600 dark:text-slate-400 font-medium">پارس و اعتبارسنجی رشته شمسی:</label>
            <div class="flex gap-2">
              <input
                id="jalali-parse-input"
                type="text"
                #customStringInput
                value="1404/05/20"
                class="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono text-left"
                dir="ltr"
              />
              <button
                type="button"
                (click)="parseCustomString(customStringInput.value)"
                class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center">
                پارس کردن
              </button>
            </div>

            @if (parsedStrResult()) {
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 flex justify-between items-center">
                <span>میلادی معادل:</span>
                <span class="font-mono text-emerald-400 font-semibold" dir="ltr">{{ parsedStrResult() }}</span>
              </div>
            }
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
              <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">description</mat-icon>
              کدهای مرجع استفاده (JalaliDate)
            </h3>
            <zen-code-block [code]="tsCheatCode" language="typescript"></zen-code-block>
          </div>
        </div>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="محاسبات JalaliDate بر پایه الگوریتم ریاضی خالص انجام می‌شود و برای SSR نیازی به Intl مرورگر ندارد."
        edgeNote="برای پارس رشته‌های ورودی، پیش از فراخوانی parse از معتبر بودن قالب YYYY/MM/DD اطمینان حاصل کنید."
      />
    </div>
  `
})
export class ZenPersianCalendarDoc implements OnInit {
  readonly selectedGregorian = signal('2026-06-15');
  readonly baseJalaliDate = signal<JalaliDate | null>(null);
  readonly parsedStrResult = signal<string | null>(null);

  readonly jalaliDate = computed(() => {
    const rawGStr = this.selectedGregorian();
    if (!rawGStr) return null;
    const parts = rawGStr.split('-');
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    return JalaliDate.fromGregorian(d);
  });

  readonly jalaliFormatted = computed(() => {
    const jal = this.jalaliDate();
    return jal ? jal.format('jYYYY/jMM/jDD') : '';
  });

  readonly isHoliday = computed(() => {
    const jal = this.jalaliDate();
    return jal ? jal.isHoliday() : false;
  });

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'JalaliDate.fromGregorian(date)', kind: 'Method', type: 'JalaliDate', defaultValue: '-', description: 'تبدیل شیء Date جاوااسکریپت به تقویم شمسی' },
    { name: 'JalaliDate.parse(str)', kind: 'Method', type: 'JalaliDate', defaultValue: '-', description: 'پارس رشته تاریخ شمسی (مثلاً 1404/05/20)' },
    { name: 'jalali.format(pattern)', kind: 'Method', type: 'string', defaultValue: "'jYYYY/jMM/jDD'", description: 'خروجی فرمت‌شده با الگوهای jYYYY/jMM/jDD' },
    { name: 'jalali.add(value, unit)', kind: 'Method', type: 'JalaliDate', defaultValue: '-', description: 'افزودن روز، ماه یا سال به تاریخ شمسی' },
    { name: 'jalali.isHoliday()', kind: 'Method', type: 'boolean', defaultValue: 'false', description: 'تشخیص جمعه و تعطیلات رسمی تقویم ایران' }
  ];

  readonly tsCheatCode = `import { JalaliDate } from '@zenith/index';

const jalali = JalaliDate.fromGregorian(new Date());
console.log(jalali.format('jYYYY/jMM/jDD'));

const day = JalaliDate.parse('1404/05/20');
console.log(day.toGregorian());

const nextWeek = jalali.add(7, 'day');
const isFree = nextWeek.isHoliday();`;

  ngOnInit() {
    this.baseJalaliDate.set(JalaliDate.now());
  }

  onGregorianChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    if (value) {
      this.selectedGregorian.set(value);
    }
  }

  formatOffset(value: number, unit: 'day' | 'month' | 'year'): string {
    const jal = this.jalaliDate();
    return jal ? jal.add(value, unit).format('jYYYY/jMM/jDD') : '';
  }

  manipulateDate(value: number, unit: 'day' | 'month' | 'year') {
    const jal = this.jalaliDate();
    if (!jal) return;
    const greg = jal.add(value, unit).toGregorian();
    const y = greg.getFullYear();
    const m = String(greg.getMonth() + 1).padStart(2, '0');
    const d = String(greg.getDate()).padStart(2, '0');
    this.selectedGregorian.set(`${y}-${m}-${d}`);
  }

  parseCustomString(val: string) {
    try {
      const greg = JalaliDate.parse(val).toGregorian();
      this.parsedStrResult.set(greg.toDateString());
    } catch (e: unknown) {
      const err = e as Error;
      this.parsedStrResult.set(`خطا در پردازش: ${err?.message || String(e)}`);
    }
  }
}
export default ZenPersianCalendarDoc;
