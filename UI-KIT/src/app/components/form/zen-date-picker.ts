import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, AfterViewInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-date-picker-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-date-picker&gt;</h1>
        <p class="text-slate-400">فیلد انتخاب تاریخ پیشرفته (Interactive Popover Calendar Picker) با طراحی روان، ناوبری ماه‌ها و تاریخ شمسی/میلادی همراه با خروجی استاندارد، پشتیبانی از حالت غیرفعال و اعتبارسنجی خودکار</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">تقویم تعاملی انتخاب موعد سررسید تسویه‌حساب</span>
          <span class="text-xs text-slate-500 font-mono">Animated Date Picker Popover</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">زمان شروع بازه پرداخت پایدار</h3>
            
            <zen-date-picker 
              id="playground-datepicker"
              label="تاریخ موعد" 
              placeholder="یک تاریخ تفصیلی انتخاب نمایید..." 
              required
              [attr.value]="selectedDate()"
              (change)="onChange($event)">
            </zen-date-picker>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button 
                (click)="setToToday()" 
                class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs transition-colors cursor-pointer select-none">
                تنظیم بر روی امروز
              </button>
              <button 
                (click)="resetPlayground()" 
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاک کردن تاریخ
              </button>
            </div>
          </div>

          <!-- Output Log Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>رویداد تغییر تاریخ (ISO Format Output)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">State View</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs space-y-3">
                <p class="text-slate-400">ISO Date string: <span class="text-indigo-400 font-bold">"{{ selectedDate() }}"</span></p>
                <div class="border-t border-[#27272A] pt-2 mt-2">
                  <p class="text-[10px] text-slate-500 leading-relaxed">
                    با کلیک و انتخاب یک روز از تقویم، رویداد استاندارد <code class="bg-[#18181B] px-1 py-0.5 rounded text-[#10B981]">change</code> با مقدار فرمت‌دهی شده صادر خواهد شد.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 font-sans">ویژگی‌های کانتینر گزینشی (zen-date-picker Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع کاراکتر</th>
                <th class="p-3">پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">'انتخاب تاریخ'</td>
                <td class="p-3">برچسب متنی زیبای بالای درگاه تقویم</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'انتخاب کنید...'</td>
                <td class="p-3">پوشش متنی خاکستری رنگ در زمان خالی بودن وضعیت فیلد</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">رشته تاریخ انتخاب شده به صورت استاندارد لایه‌ای</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی فیلد انتخابگر جهت ممانعت از باز شدن جدول تقویم</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Usage Instructions -->
      <div class="my-8 space-y-4">
        <h2 class="text-lg font-semibold text-slate-100 mb-2">طرز استفاده در قالب کدهای Zenith</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <zen-code-block language="html">
&lt;zen-date-picker 
  label="تاریخ شروع دوره" 
  placeholder="تاریخ مورد نظر را وارد یا انتخاب نمایید" 
  required
  value="2026-06-15"&gt;
&lt;/zen-date-picker&gt;
          </zen-code-block>
        </div>
      </div>

    </div>
  `
})
export class ZenDatePickerDoc implements AfterViewInit {
  selectedDate = signal('2026-06-15');

  ngAfterViewInit() {
    this.updateElementValue();
  }

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    this.selectedDate.set(detail?.value || '');
  }

  setToToday() {
    const today = new Date();
    const formatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    this.selectedDate.set(formatted);
    this.updateElementValue();
  }

  private updateElementValue() {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('playground-datepicker') as (HTMLElement & { value?: string }) | null;
    if (el) {
      el.value = this.selectedDate();
    }
  }

  resetPlayground() {
    this.selectedDate.set('');
    const el = document.getElementById('playground-datepicker') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
