import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-currency-input-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-currency-input&gt;</h1>
        <p class="text-slate-400">فیلد تخصصی مبالغ عددی و ارزی همراه با جداساز سه‌رقمی پویا (toLocaleString) به صورت آنی، حفظ مقدار خالص عددی و هماهنگ با زبان شیرین فارسی</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده درگاه پرداخت آنلاین ریال و تومان</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Interactive Playground Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">فرم تسویه‌حساب بانکی</h3>
            
            <zen-currency-input 
              id="playground-currency"
              label="مبلغ درخواستی جهت انتقال پایانه" 
              placeholder="یک مبلغی وارد کنید..." 
              [attr.currency]="currencyType()"
              [attr.value]="numericValue()"
              (input)="onAmountInput($event)"
              required>
            </zen-currency-input>

            <div class="flex items-center gap-4 pt-2 justify-between">
              <div class="flex items-center gap-2">
                <button 
                  (click)="setCurrency('تومان')" 
                  [class]="'px-3 py-1 text-[11px] rounded transition-all cursor-pointer select-none ' + (currencyType() === 'تومان' ? 'bg-indigo-600 text-white font-semibold' : 'border border-[#27272A] text-slate-400 hover:text-slate-200')">
                  تومان
                </button>
                <button 
                  (click)="setCurrency('ریال')" 
                  [class]="'px-3 py-1 text-[11px] rounded transition-all cursor-pointer select-none ' + (currencyType() === 'ریال' ? 'bg-indigo-600 text-white font-semibold' : 'border border-[#27272A] text-slate-400 hover:text-slate-200')">
                  ریال
                </button>
              </div>

              <button 
                (click)="resetPlayground()" 
                class="px-3 py-1 border border-[#27272A] text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer rounded select-none">
                پاکسازی کل مقدار
              </button>
            </div>
          </div>

          <!-- Submitted Status Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>نمایشگر داده‌های خام (API)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 font-mono">Backend View</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs space-y-2">
                <p class="text-slate-400">Raw Number Value: <span class="text-indigo-400 font-bold">"{{ numericValue() }}"</span></p>
                <p class="text-slate-400">Selected Currency: <span class="text-slate-300">"{{ currencyType() }}"</span></p>
                <p class="text-slate-500 text-[10px] border-t border-[#27272A] pt-2 mt-2 leading-relaxed">
                  نکته: مقدار خام بدون کاما (همچون <code class="bg-[#18181B] px-1 py-0.5 rounded text-[#10B981]">{{ numericValue() || '0' }}</code>) فورا ارجاع داده می‌شود تا آماده ارسال به سرور باشد.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های ورودی (zen-currency-input Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع داده‌ای</th>
                <th class="p-3">مقدار پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">برچسب بالایی هماهنگ منطبق بر فرم‌های رسمی مالی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">currency</td>
                <td class="p-3">string</td>
                <td class="p-3">'تومان'</td>
                <td class="p-3">واحد پول مورد کاربردی درج شده به عنوان برچسب کمکی سمت جپ فیلد (تومان، ریال، دلار و کانتینری)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'۰'</td>
                <td class="p-3">متن راهنمای خاکستری رنگ کم رنگ</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">رشته خام عددی (بدون جدا کننده کاما) همگام با بایندینگ بیدرنگ</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی ورودی و کتمان از تراکنش</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Methods -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">متدهای جاوااسکریپت (Methods)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">نام تابع</th>
                <th class="p-3">خروجی</th>
                <th class="p-3">توضیحات عملکردی</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">validate()</td>
                <td class="p-3 font-mono text-xs">boolean</td>
                <td class="p-3">بررسی وضعیت وارد شدن مقدار در صورت ستاره‌دار بودن (Required) و صدور رنگ خطا</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">reset()</td>
                <td class="p-3 font-mono text-xs">void</td>
                <td class="p-3">خالی کردن المان عددی و لغو تمامی فیلدهای اخطاری فعال</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده اعلانی ساده (HTML)</h2>
        <zen-code-block language="html">
          &lt;zen-currency-input label="مبلغ پرداختی" currency="تومان" value="1500000"&gt;&lt;/zen-currency-input&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenCurrencyInputDoc {
  numericValue = signal('2500000');
  currencyType = signal('تومان');

  onAmountInput(event: Event) {
    const target = event.target as HTMLInputElement | null;
    this.numericValue.set(target?.value || '');
  }

  setCurrency(type: string) {
    this.currencyType.set(type);
  }

  resetPlayground() {
    this.numericValue.set('');
    const el = document.getElementById('playground-currency') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
