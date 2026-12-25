import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-phone-input-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-phone-input&gt;</h1>
        <p class="text-slate-400">فیلد تخصصی دریافت شماره تلفن‌های همراه (Mobile Input Context) مجهز به برچسب کدملی کشورها، پاکسازی خودکار فواصل غیرعددی و به همراه اعتبارسنجی خودکار اپراتورهای مخابراتی ایران</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده درگاه ورود پیامکی</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL/LTR</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">ثبت نام همراه با احراز هویت پیامکی</h3>
            
            <zen-phone-input 
              id="playground-phone"
              label="شماره تلفن همراه" 
              placeholder="۰۹xxxxxxxx" 
              country-code="+98"
              [attr.value]="phoneValue()"
              (input)="onPhoneInput($event)"
              required>
            </zen-phone-input>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button 
                (click)="triggerManualValidate()" 
                class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs transition-colors cursor-pointer select-none">
                اعتبارسنجی زنده شماره همراه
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

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs space-y-2">
                <p class="text-slate-400">Value: <span class="text-emerald-400 font-bold">"{{ phoneValue() }}"</span></p>
                <p class="text-slate-400">Length: <span class="text-indigo-400">{{ phoneValue().length }} digits</span></p>
                <p class="text-slate-500 text-[10px] border-t border-[#27272A] pt-2 mt-2 leading-relaxed">
                  نکته: موتور اعتبارسنجی داخلی ساختار شماره همراه وارد شده را از منظر پیش شماره اپراتورهای ایران (<code class="bg-[#18181B] px-1 py-0.5 rounded text-[#10B981]">09</code>) و داشتن دقیق ۱۱ رقم بررسی و تصدیق می‌نماید.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های کانتینر ورودی (zen-phone-input Attributes)</h2>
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
                <td class="p-3">برچسب متنی فوقانی فیلد تلفن همراه</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">country-code</td>
                <td class="p-3">string</td>
                <td class="p-3">'+98'</td>
                <td class="p-3">پیش شماره نشان ملی و کدمجلس شماره موبایل (مثلا +98 یا +1 یا +44)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'۰۹xxxxxxxxx'</td>
                <td class="p-3">راهنمای نوشتاری خاکستری رنگ کم رنگ</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">رشته عددی شامل شماره همراه بدون فواصل</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی ورودی به منظور ممانعت کاربری</td>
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
                <td class="p-3">کارآزمایی عمیق الگوهای شبکه همراه ایران با فرمت <code class="bg-[#18181B] px-1 py-0.5 rounded text-[#10B981]">09*********</code> و شلیک کادر و توضیح خطا در صورت نامعتبر بودن</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">reset()</td>
                <td class="p-3 font-mono text-xs">void</td>
                <td class="p-3">خالی کردن المان ورودی و رفع تمامی خطاهای فیلد</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده اعلانی ساده (HTML)</h2>
        <zen-code-block language="html">
          &lt;zen-phone-input label="شماره همراه" required&gt;&lt;/zen-phone-input&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenPhoneInputDoc {
  phoneValue = signal('09121234567');

  onPhoneInput(event: Event) {
    const target = event.target as HTMLInputElement | null;
    this.phoneValue.set(target?.value || '');
  }

  triggerManualValidate() {
    const el = document.getElementById('playground-phone') as (HTMLElement & { validate?: () => boolean }) | null;
    el?.validate?.();
  }

  resetPlayground() {
    this.phoneValue.set('');
    const el = document.getElementById('playground-phone') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
