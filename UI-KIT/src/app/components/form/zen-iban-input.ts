import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-iban-input-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-iban-input&gt;</h1>
        <p class="text-slate-400">فیلد تخصصی دریافت شماره شبا معتبر بانکی ایران (Sheba/IBAN) مجهز به برچسب پیش‌فرض IR، فاصله‌گذاری گروهی ۴ رقمی، رویداد بایندر خام عددی ۲۴ رقمی و اعتبارسنجی خودکار طول شماره شبا</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده درگاه پرداخت الکترونیک</span>
          <span class="text-xs text-slate-500 font-mono">LTR Entry with Space Grouping</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">ثبت پایانه پایا و ساتنا همکاران</h3>
            
            <zen-iban-input 
              id="playground-iban"
              label="شماره شبا مقصد" 
              placeholder="---- ---- ---- ---- ---- ----" 
              [attr.value]="ibanValue()"
              (input)="onIbanInput($event)"
              required>
            </zen-iban-input>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button 
                (click)="triggerManualValidate()" 
                class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs transition-colors cursor-pointer select-none">
                اعتبارسنجی زنده شماره شبا
              </button>
              <button 
                (click)="resetPlayground()" 
                class="px-3 py-1.5 border border-[#27272A] text-slate-400 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاکسازی کل مقدار
              </button>
            </div>
          </div>

          <!-- Output Log Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>نمایشگر داده‌های خام (API)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 font-mono">Payload View</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs space-y-3">
                <p class="text-slate-400">Raw Value: <span class="text-emerald-400 font-bold">"{{ ibanValue() }}"</span></p>
                <p class="text-slate-400">Formatted UI: <span class="text-indigo-400">"IR {{ formattedIban() }}"</span></p>
                <p class="text-slate-400">Length: <span class="text-slate-300">{{ ibanValue().length }} از ۲۴ رقم</span></p>
                <p class="text-slate-500 text-[10px] border-t border-[#27272A] pt-2 mt-2 leading-relaxed">
                  نکته: مقدار ثبت‌شده در مرورگر فاقد کلمه <code class="bg-[#18181B] px-1 py-0.5 rounded text-[#10B981]">IR</code> و فضاهای بین‌الاعدادی است تا برنامه‌نویس به اصطلاح به راحتی آرایه تمیز عددی را به بک‌اند ارسال نماید.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های کانتینر ورودی (zen-iban-input Attributes)</h2>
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
                <td class="p-3">'شماره شبا (IBAN)'</td>
                <td class="p-3">برچسب متنی فوقانی فیلد که به زبان شیرین فارسی نگاشته می‌شود.</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'---- ---- ---- ---- ---- ----'</td>
                <td class="p-3">پلholder با فاصله گروهی ۴ کاراکتری پیش‌فرض</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">رشته عددی شامل ۲۴ رقم شبا بدون حروف لاتین</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی فیلد به منظور ممانعت از پرکردن فرم تسویه‌حساب</td>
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
                <td class="p-3">فیلتر کردن غیر اعدادی و بررسی اجباری بودن و صحت طول ۲۴ رقمی شماره شبا ملی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">reset()</td>
                <td class="p-3 font-mono text-xs">void</td>
                <td class="p-3">پاک کردن کامل مقدار ورودی شبا و بازیابی رنگ‌های مرزی به حالت پیش‌فرض</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده اعلانی ساده (HTML)</h2>
        <zen-code-block language="html">
          &lt;zen-iban-input label="شماره شبا حساب" value="980120000000001234567890" required&gt;&lt;/zen-iban-input&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenIbanInputDoc {
  ibanValue = signal('980120000000001234567890');

  formattedIban() {
    const val = this.ibanValue();
    const matches = val.match(/.{1,4}/g);
    return matches ? matches.join(' ') : val;
  }

  onIbanInput(event: Event) {
    const target = event.target as HTMLInputElement | null;
    this.ibanValue.set(target?.value || '');
  }

  triggerManualValidate() {
    const el = document.getElementById('playground-iban') as (HTMLElement & { validate?: () => boolean }) | null;
    el?.validate?.();
  }

  resetPlayground() {
    this.ibanValue.set('');
    const el = document.getElementById('playground-iban') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
