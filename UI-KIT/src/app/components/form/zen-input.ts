import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-input-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-input&gt;</h1>
        <p class="text-slate-400">فیلد ورودی همه‌منظوره (Input Context) مجهز به برچسب هوشمند، موتور اعتبارسنجی خودکار محلی، نمایش خطاها و ارسال بی‌وقفه رویدادها</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده همراه با بایندینگ دوطرفه هوشمند</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] flex flex-col md:flex-row gap-8 items-center justify-center">
          
          <!-- Sample Box with Multiple Input configurations -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-500 mb-2">پیکربندی‌های مختلف ورودی</h3>
            
            <!-- Standard dynamic binding input -->
            <zen-input 
              label="تست آنلاین (متن ارسالی)" 
              placeholder="چیزی این‌جا بنویسید..." 
              [attr.value]="liveValue()"
              (input)="onInputChange($event)">
            </zen-input>

            <!-- Pre-filled and Disabled input -->
            <zen-input 
              label="شناسه کاربری (غیرقابل ویرایش)" 
              value="user_id_9921_zenith" 
              disabled>
            </zen-input>

            <!-- Custom validation Email field -->
            <zen-input 
              id="validation-test-input"
              label="آدرس ایمیل تاییدشده" 
              type="email" 
              placeholder="example@domain.com" 
              required>
            </zen-input>

            <div class="flex items-center gap-2 pt-2">
              <button 
                (click)="triggerManualValidate()" 
                class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs transition-colors cursor-pointer select-none">
                بررسی صحت ایمیل فوق
              </button>
              <button 
                (click)="resetManualValidate()" 
                class="px-3 py-1.5 border border-[#27272A] text-slate-400 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاکسازی خطاها
              </button>
            </div>
          </div>

          <!-- Dynamic Output Reflection -->
          <div class="w-full max-w-xs border border-[#27272A] bg-[#121214]/60 rounded-lg p-5 space-y-3 flex flex-col justify-center min-h-[160px]">
            <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between">
              <span>مانیتور مقدار پویا</span>
              <span class="text-[10px] bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded-full font-mono">Real-time</span>
            </h4>
            <div class="bg-[#09090B] border border-[#27272A] rounded p-3 select-all overflow-x-auto">
              <p class="text-xs font-mono text-emerald-400">value: "{{ liveValue() }}"</p>
              <p class="text-[10px] font-mono text-slate-500 mt-2">طول رشته:  {{ liveValue().length }} کاراکتر</p>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes documentation -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌ها المان (zen-input Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع کاربری</th>
                <th class="p-3">مقدار پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">برچسب متنی کوتاه هماهنگ به زبان شیرین فارسی در قطب فوقانی فیلد</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">متن پس‌زمینه کم‌رنگ جهت ساختارنمایی رفتار ورودی موردانتظار</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">type</td>
                <td class="p-3">'text' | 'password' | 'email' | 'number'</td>
                <td class="p-3">'text'</td>
                <td class="p-3">ماهیت داده‌ای فیلد اعم از ایمیل، رمزعبور پنهان و اعداد</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">مقدار فعلی و ورودی کاربر (پشتیبانی از بایند متقارن کامپوننت)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">قفل موقت و غیرفعال‌سازی فیلد به منظور ممانعت کاربری</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">required</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">اجبار فیلد به صورت فیلد پرشده الزامی (ستاره‌دار ساختن مربی)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">error</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">پیغام خطای دلخواه به منظور قرمز کردن کادر دور اینپوت به همراه درج توضیح خطا در ذیل آن</td>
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
                <td class="p-3">ارزیابی فرم ورودی به نسبت قوانین الزامی (Required) یا بررسی ساختار آدرس ایمیل و تزریق خودکار فیلد خطا در صورت عدم تطبیق</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">reset()</td>
                <td class="p-3 font-mono text-xs">void</td>
                <td class="p-3">خالی کردن مقدار درون فیلد فیزیکی و ریستارت تمامی پلاک‌های قرمز رنگ خطا</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">نمونه شیوه استفاده در الگوها (HTML)</h2>
        <zen-code-block language="html">
          &lt;zen-input label="آدرس ایمیل" type="email" placeholder="you@domain.com" required&gt;&lt;/zen-input&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenInputDoc {
  liveValue = signal('مقدار اولیه');

  onInputChange(event: Event) {
    const target = event.target as HTMLInputElement | null;
    this.liveValue.set(target?.value || '');
  }

  triggerManualValidate() {
    const el = document.getElementById('validation-test-input') as (HTMLElement & { validate?: () => boolean }) | null;
    el?.validate?.();
  }

  resetManualValidate() {
    const el = document.getElementById('validation-test-input') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
