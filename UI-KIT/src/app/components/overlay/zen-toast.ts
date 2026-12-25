import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenNotificationManager } from '@zenith/core';

@Component({
  selector: 'app-zen-toast-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">اعلان توست شناور (Toast Notification)</h1>
        <p class="text-slate-400">یک کادر پیام متحرک و شناور با نوار عمر فرآیندی پویا، قابلیت فشرده شدن دکمه‌های کنشی و بستن با کلیک</p>
      </div>

      <!-- Live interactive Preview -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-3 text-right">اجرای آزمایشی انواع توست‌ها</h3>
        <p class="text-xs text-slate-500 mb-4 text-right">با زدن هرکدام از کلیدهای نمونه زیر، توست مربوطه در گوشه‌ها ظاهر می‌شود. اگر ماوس را روی توست نگه دارید، تایمر به طور خودکار متوقف (Pause) می‌شود.</p>

        <div class="flex flex-wrap gap-2.5">
          <button (click)="triggerToast('success')" class="px-3.5 py-2 text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl transition-all">
            توست موفقیت (Success)
          </button>
          
          <button (click)="triggerToast('error')" class="px-3.5 py-2 text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl transition-all">
            توست خطا (Error)
          </button>
          
          <button (click)="triggerToast('warning')" class="px-3.5 py-2 text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-xl transition-all">
            توست هشدار (Warning)
          </button>

          <button (click)="triggerToast('info')" class="px-3.5 py-2 text-xs font-semibold bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-xl transition-all">
            توست راهنما (Info)
          </button>

          <button (click)="triggerActionToast()" class="px-3.5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-sm">
            توست دارای عملیات (Action)
          </button>
        </div>
      </div>

      <!-- Code Documentation -->
      <div class="prose prose-invert prose-slate max-w-none text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه فراخوانی برنامه‌نویسی شده (Programmatic)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">روش تعریف تگ اعلامی (Declarative HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <!-- Attributes Table -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 mt-6">
        <h3 class="text-base font-semibold text-slate-250 mb-3 text-right">ویژگی‌ها و صفت‌ها (Attributes)</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs">
                <th class="pb-2 font-semibold">صفت</th>
                <th class="pb-2 font-semibold">توضیحات</th>
                <th class="pb-2 font-semibold">مقدار پیش‌فرض</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">type</td>
                <td class="py-2.5">نوع نمایش قالب اعلان: success, error, warning, info</td>
                <td class="py-2.5 text-xs">info</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">message</td>
                <td class="py-2.5">متن پیام یا اطلاعات اعلان که به کاربر نمایش داده می‌شود.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">duration</td>
                <td class="py-2.5">طول زمان عمر باقی‌مانده اعلان به واحد میلی‌ثانیه قبل از بستن خودکار.</td>
                <td class="py-2.5 text-xs">4000</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">position</td>
                <td class="py-2.5">مکان قرارگیری: top, bottom, top-start, top-end, bottom-start, bottom-end</td>
                <td class="py-2.5 text-xs font-mono">bottom</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">show-progress</td>
                <td class="py-2.5">فعال کردن نوار درصدی عمر زمان سنج که در پایین کادر کم می‌شود.</td>
                <td class="py-2.5 text-xs font-mono">true</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">closable</td>
                <td class="py-2.5">نمایش دکمه دایره با آیکون بستن برای حذف مستقیم توسط کاربر.</td>
                <td class="py-2.5 text-xs">true</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenToastDoc {
  tsExample = `
import { ToastManager } from '@zenith/core';

// متدهای آسان و سریع
ToastManager.success('تغییرات شما با موفقیت ذخیره شد.');
ToastManager.error('بروز خطا در برقراری ارتباط با بانک اطلاعاتی.');
ToastManager.warning('سرعت اینترنت شما برای ادامه عملیات کم است.');

// فراخوانی دستی همراه با کلید عملیات
ToastManager.show({
  type: 'success',
  message: 'فایل با موفقیت حذف شد',
  duration: 5000,
  position: 'bottom-start',
  action: {
    text: 'بازگردانی',
    handler: () => {
      console.log('فایل با موفقیت بازگردانده شد.');
    }
  }
});
`;

  htmlExample = `
<!-- حالت تعریف تگ اعلامی در پرونده های بافت صفحه کامپوننت -->
<zen-toast 
  id="system-toast" 
  type="warning" 
  message="به روزرسانی جدید سیستم آماده نصب است."
  duration="6000"
  show-progress
  closable>
</zen-toast>
`;

  triggerToast(type: 'success' | 'error' | 'warning' | 'info') {
    const defaultMessages = {
      success: 'اطلاعات با موفقیت ذخیره و همگام‌سازی شد.',
      error: 'خطا: امکان بارگذاری خدمات به وجود نیامد.',
      warning: 'دسترسی شما محدود است، لطفا مجدد ثبت‌نام کنید.',
      info: 'آرشیو اطلاعاتی جدید در سیستم بارگذاری شد.'
    };

    const globalWindow = window as unknown as {
      ToastManager: {
        show(opts: {
          type: string;
          message: string;
          duration: number;
          position: string;
        }): void;
      }
    };

    if (globalWindow.ToastManager) {
      globalWindow.ToastManager.show({
        type: type,
        message: defaultMessages[type],
        duration: 4000,
        position: 'top-start'
      });
    }
  }

  triggerActionToast() {
    const globalWindow = window as unknown as {
      ToastManager: {
        show(opts: {
          type: string;
          message: string;
          duration: number;
          position: string;
          action: {
            text: string;
            handler: () => void;
          };
        }): void;
      }
    };

    if (globalWindow.ToastManager) {
      globalWindow.ToastManager.show({
        type: 'success',
        message: 'پیش‌نویس جدید ایمیل ذخیره شد.',
        duration: 6000,
        position: 'bottom-start',
        action: {
          text: 'ویرایش',
          handler: () => {
            ZenNotificationManager.show('دکمه ویرایش فشرده شد!', 'info');
          }
        }
      });
    }
  }
}
