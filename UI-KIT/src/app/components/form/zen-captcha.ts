import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-captcha-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-captcha&gt;</h1>
        <p class="text-slate-400">فیلد اعتبارسنجی کد امنیتی کلاینت-ساید (Client-side Security Verification Captcha) برای دفع ربات‌ها و اسپم‌ها همراه با رندر سریع بوم با نویز‌های پیکسلی، خمیدگی کلمات و دکمه بازتولید بر پایه قالب بومی</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">تنه گرافیکی دریافت توکن امنیتی سیستم ثبت‌نام</span>
          <span class="text-xs text-slate-500 font-mono">Anti-SPAM Vector Captcha Box</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4 flex flex-col justify-between">
            <div>
              <h3 class="text-xs font-semibold text-slate-400 mb-4 font-sans text-right">درگاه امنیتی ورود</h3>
              
              <zen-captcha 
                id="playground-captcha"
                label="کد تایید زیر را عینا تایپ کنید" 
                placeholder="کد تصویر مقابل..."
                required
                (change)="onChange($event)">
              </zen-captcha>
            </div>

            <div class="flex items-center gap-2 pt-4 justify-end">
              <button
                type="button"
                (click)="verifyCode()"
                class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-slate-100 rounded text-xs transition-colors cursor-pointer select-none font-sans font-medium flex items-center gap-1">
                <span>بررسی صحت کد</span>
                <span class="material-icons text-xs">verified_user</span>
              </button>
              <button
                type="button"
                (click)="resetPlayground()"
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                تغییر کد تصویری
              </button>
            </div>
          </div>

          <!-- Output Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 flex flex-col justify-between space-y-4 min-h-[220px]">
            <div class="space-y-4">
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>نتیجه اعتبارسنجی کلاینت (Validation Monitor)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">Captcha State</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs flex flex-col items-center justify-center min-h-[120px] relative text-center">
                @if (validationStatus() === 'success') {
                  <span class="material-icons text-emerald-500 text-3xl mb-2 animate-bounce">check_circle</span>
                  <p class="text-emerald-400 font-sans text-xs leading-relaxed">کد امنیتی صحیح می‌باشد! اجازه ورود صادر گردید.</p>
                } @else if (validationStatus() === 'error') {
                  <span class="material-icons text-rose-500 text-3xl mb-2 animate-pulse">error</span>
                  <p class="text-rose-400 font-sans text-xs leading-relaxed">کد امنیتی اشتباه است. تصویر مجدد بارگذاری شد، امتحان کنید.</p>
                } @else {
                  <span class="material-icons text-slate-600 text-3xl mb-2">lock</span>
                  <p class="text-slate-500 font-sans text-xs leading-relaxed">کاراکترهای تصادفی بالا را وارد کرده و بر روی کلید "بررسی صحت کد" کلیک نمایید.</p>
                }
              </div>
            </div>

            @if (captchaValue()) {
              <div class="border-t border-[#27272A]/80 pt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>نوشته کاربر: "{{ captchaValue() }}"</span>
                <span>کد هدف: "{{ targetCode() }}"</span>
              </div>
            }
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 font-sans">جدول ویژگی‌های کانتینر تصویر (zen-captcha Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع کاراکتر</th>
                <th class="p-3">پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیحات تکمیلی کامپوننت</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">'کد امنیتی'</td>
                <td class="p-3">برچسب متنی اصلی نمایش داده شده بالای کانتینر چپتر</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'کد بالا را وارد کنید...'</td>
                <td class="p-3">متن راهنمای کمرنگ دور فیلد متنی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">رشته کاراکترهای پاسخ فعلی وارد شده توسط کاربر کلاینت</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی ورودی متنی و دکمه رفرش بوم طرح</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Usage Instructions -->
      <div class="my-8 space-y-4">
        <h2 class="text-lg font-semibold text-slate-100 mb-2">طرز قرار دادن تگ امنیتی درون Zenith</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="رندر تصویر کپچا روی عنصر <canvas> تنها پس از اتصال در مرورگر انجام می‌شود."
        a11yNote="دکمه بازتولید کد تصویری دارای aria-label و عنوان واضح برای کنترل با کیبورد است؛ برای عملیات حیاتی سرور، اعتبارسنجی سم‌سایت سرور نیز الزامی است."
        edgeNote="این کپچای کلاینت-ساید جهت جلوگیری از اسپم فرم‌های ساده طراحی شده و متد validate() صحت مقدار فعلی را برمی‌گرداند."
      />
    </div>
  `
})
export class ZenCaptchaDoc {
  readonly htmlSnippet = `<zen-captcha
  label="تاییدیه هویت انسانی"
  placeholder="پاسخ را اینجا بنویسید..."
  required>
</zen-captcha>`;
  captchaValue = signal('');
  targetCode = signal('');
  validationStatus = signal<'idle' | 'success' | 'error'>('idle');

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string; code?: string }>).detail;
    this.captchaValue.set(detail?.value || '');
    this.targetCode.set(detail?.code || '');
  }

  verifyCode() {
    const el = document.getElementById('playground-captcha') as (HTMLElement & { validate?: () => boolean }) | null;
    if (el?.validate) {
      const isValid = el.validate();
      if (isValid) {
        this.validationStatus.set('success');
      } else {
        this.validationStatus.set('error');
        // Clear status after some seconds
        setTimeout(() => {
          this.validationStatus.set('idle');
        }, 3000);
      }
    }
  }

  resetPlayground() {
    this.validationStatus.set('idle');
    this.captchaValue.set('');
    this.targetCode.set('');
    const el = document.getElementById('playground-captcha') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
