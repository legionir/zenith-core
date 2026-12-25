import { Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenAuth, AuthenticateResult } from '@zenith/services';

@Component({
  selector: 'app-zen-auth-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">احراز هویت بیومتریک (ZenAuth)</h1>
        <p class="text-slate-400">یک واسط یکپارچه و امن بیومتریک محلی مبتنی بر استاندارد WebAuthn و سیستم‌های بومی تشخیص اثر انگشت (Touch ID) و تشخیص چهره (Face ID). این سرویس برای استفاده در مرورگرهای دسکتاپ و موبایل طراحی شده و مجهز به سیستم دیالوگ شبیه‌ساز پس‌زمینه در محیط‌های سندباکس و فریم‌هاست.</p>
      </div>

      <!-- Interactive Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2">۱. کارگاه تعاملی تایید هویت (Live Demo)</h3>
        <p class="text-xs text-slate-400 mb-6">با کلیک روی دکمه زیر، درخواست احراز هویت بیومتریک را صادر کنید تا دیالوگ امن آن باز شود.</p>
        
        <div class="flex flex-col items-center justify-center py-8 bg-slate-950/40 rounded-xl border border-slate-800/80">
          <button 
            (click)="triggerAuth()" 
            class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-lg hover:shadow-indigo-500/20 active:scale-95">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" class="inline">
              <path d="M12 2a10 10 0 0 0-3.1 19.5" />
              <path d="M12 11h.01" />
              <path d="M12 7a5 5 0 0 0-4 8" />
              <path d="M12 3a9 9 0 0 0-7.3 14" />
              <path d="M16 11h.01" />
              <path d="M16 15a5 5 0 0 1-4 4" />
              <path d="M20 11h.01" />
              <path d="M20 15a9 9 0 0 1-7.3 8" />
            </svg>
            شروع احراز هویت زیستی
          </button>

          @if (authStatus) {
            <div class="mt-6 p-4 rounded-xl max-w-xs w-full text-center text-xs border transition-all animate-fadeIn"
                 [class.bg-emerald-500/10]="authSuccess"
                 [class.border-emerald-500/30]="authSuccess"
                 [class.text-emerald-400]="authSuccess"
                 [class.bg-rose-500/10]="!authSuccess"
                 [class.border-rose-500/30]="!authSuccess"
                 [class.text-rose-400]="!authSuccess">
              <div class="font-semibold text-sm mb-1">
                {{ authSuccess ? '✓ عملیات با موفقیت تایید شد' : '✗ خطا در احراز هویت' }}
              </div>
              <div class="font-mono mt-1 text-[10px] text-slate-400">
                جزئیات: {{ authStatus }}
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Docs Code - API Usage -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">نحوه استفاده از سرویس (TypeScript)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <!-- Methods table -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 mt-6">
        <h3 class="text-base font-semibold text-slate-250 mb-3 text-right">متدها و توابع (API Methods)</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs">
                <th class="pb-2 font-semibold">متد / نوع خروجی</th>
                <th class="pb-2 font-semibold">توضیحات و رفتار شناختی</th>
                <th class="pb-2 font-semibold">پارامتر ورودی</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">ZenAuth.isAvailable() => Promise&lt;boolean&gt;</td>
                <td class="py-2.5">بررسی وجود سیستم امنیتی اثر انگشت/تشخیص‌ چهره بومی روی مرورگر/دستگاه جاری.</td>
                <td class="py-2.5 text-xs">-</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">ZenAuth.authenticate(options) => Promise&lt;AuthenticateResult&gt;</td>
                <td class="py-2.5">تولید هویت محلی؛ در صورت عدم امکان دسترسی مستقیم، دیالوگ کاستوم و فیلتر شده شبیه‌سازی را باز می‌کند.</td>
                <td class="py-2.5 font-mono text-xs text-indigo-300">{{ '{ reason?: string, fallback?: "pin" | "password" }' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenAuthDoc {
  authStatus = '';
  authSuccess = false;

  tsExample = `
import { ZenAuth } from '@zenith/services';

async function performSecureOperation() {
  // ۱. بررسی دسترسی به سخت‌افزار
  if (await ZenAuth.isAvailable()) {
    
    // ۲. شروع فرآیند احراز هویت زیستی
    const result = await ZenAuth.authenticate({
      reason: 'جهت تایید تراکنش انتقال به حساب توسعه‌دهنده به مبلغ ۵۰۰,۰۰۰ تومان',
      fallback: 'pin' // در صورت عدم دسترسی به حسگر، رمز عبور یا PIN دریافت می‌شود
    });

    if (result.success) {
      console.log('احراز هویت با موفقیت انجام شد!');
    } else if (result.error === 'user-cancel') {
      console.warn('کاربر عملیات را لغو کرد.');
    } else {
      console.error('خطای احراز هویت:', result.error);
    }
  }
}
`;

  async triggerAuth() {
    this.authStatus = 'در حال ارتباط با سخت‌افزار...';
    try {
      const result: AuthenticateResult = await ZenAuth.authenticate({
        reason: 'تایید هویت نمونه در کارگاه مستندات فنی',
        fallback: 'pin'
      });

      this.authSuccess = result.success;
      if (result.success) {
        this.authStatus = 'شناسه اثر انگشت تایید شد (success: true)';
      } else {
        this.authStatus = `ناموفق یا انصراف کاربر (error: ${result.error})`;
      }
    } catch (err: unknown) {
      this.authSuccess = false;
      this.authStatus = `وقوع خطا در زیرساخت: ${err instanceof Error ? err.message : String(err)}`;
    }
  }
}
