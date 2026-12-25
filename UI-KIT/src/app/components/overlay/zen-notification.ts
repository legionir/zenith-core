import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenNotificationManager } from '@zenith/core';

@Component({
  selector: 'app-zen-notification-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">اعلان سیستم (Push Notification)</h1>
        <p class="text-slate-400">یک روش نمایش غنی برای اعلان پیام‌ها و ارجاعات سیستمی با پشتیبانی از آواتار کاربر، دکمه‌های واکنش سریع و جهات چندگانه ورود</p>
      </div>

      <!-- Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-3 text-right">ارسال زنده اطلاعیه سیستمی</h3>
        <p class="text-xs text-slate-500 mb-4 text-right">با زدن کلیدهای زیر، اعلان هوشمندی در گوشه‌ها شبیه‌سازی شده ظاهر می‌شود.</p>

        <div class="flex flex-wrap gap-2.5">
          <button (click)="triggerAvatarNotification()" class="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-md shadow-indigo-500/10">
            دریافت پیام جدید (همراه با عکس)
          </button>
          
          <button (click)="triggerSystemNotification()" class="px-4 py-2 text-sm font-medium bg-[#27272A] hover:bg-[#3F3F46] text-slate-100 border border-[#3F3F46] rounded-xl transition-all shadow-sm">
            هشدار سیستمی جدید
          </button>
        </div>
      </div>

      <!-- Docs Code -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد فراخوانی برنامه‌نویسی شده (Programmatic)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه اعلامی (HTML Tag)</h3>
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
                <td class="py-2.5 font-mono text-xs text-indigo-400">title</td>
                <td class="py-2.5">عنوان اصلی اعلان (مانند پیام جدید یا هشدار وب‌سایت).</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">message</td>
                <td class="py-2.5">بدنه پیام یا جزییات کامل تری که نمایش داده می‌شود.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">icon</td>
                <td class="py-2.5">آیکون شاخص اعلان (بر مبنای Material-Icons).</td>
                <td class="py-2.5 text-xs">"notifications"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">avatar</td>
                <td class="py-2.5">آدرس تصویر فرستنده پیام جهت نمایش دایره‌ای آواتار.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">duration</td>
                <td class="py-2.5">مدت زمان باز بودن کادر اعلان بر حسب میلی‌ثانیه قبل از بستن خودکار (مقدار 0 عدم خروج خودکار را تنظیم می‌کند).</td>
                <td class="py-2.5 text-xs">6000</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">position</td>
                <td class="py-2.5">مکان تراز بندی: top-right, top-left, bottom-right, bottom-left</td>
                <td class="py-2.5 text-xs">"top-right"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">action-text</td>
                <td class="py-2.5">در صورت تنظیم، دکمه اقدام سریع با متن مشخص شده در اعلان قرار می‌گیرد.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenNotificationDoc {
  tsExample = `
import { NotificationManager } from '@zenith/core';

// نمایش اعلان همراه با دکمه اقدام
NotificationManager.show({
  title: 'پیام از طرف علی کریمی',
  message: 'سلام، پروژه‌ای که صحبت کردیم آماده بررسی است.',
  avatar: 'https://picsum.photos/seed/user/100/100',
  icon: 'chat',
  duration: 6000,
  position: 'top-right',
  actionText: 'مشاهده گفتگو',
  onAction: () => {
    console.log('انتقال به پیام‌ها...');
  }
});
`;

  htmlExample = `
<zen-notification
  id="system-notif"
  title="به‌روزرسانی امنیتی"
  message="سشن کاربری شما رو به پایان است لطفا وارد سیستم شوید."
  icon="security"
  duration="0"
  position="top-left"
  action-text="ورود مجدد">
</zen-notification>
`;

  triggerAvatarNotification() {
    const globalWindow = window as unknown as {
      NotificationManager: {
        show(opts: {
          title: string;
          message: string;
          avatar: string;
          icon: string;
          duration: number;
          position: string;
          actionText: string;
          onAction?: () => void;
        }): void;
      }
    };

    if (globalWindow.NotificationManager) {
      globalWindow.NotificationManager.show({
        title: 'پیام جدید از طرف سارا امینی',
        message: 'همکار گرامی، پیش‌نویس طرح پیشنهادی سال جدید در پنل قرار داده شد.',
        avatar: 'https://picsum.photos/seed/sara/100/100',
        icon: 'chat',
        duration: 7000,
        position: 'top-right',
        actionText: 'پاسخ دادن',
        onAction: () => {
          ZenNotificationManager.show('کادر پاسخگویی سریع باز شد!', 'info');
        }
      });
    }
  }

  triggerSystemNotification() {
    const globalWindow = window as unknown as {
      NotificationManager: {
        show(opts: {
          title: string;
          message: string;
          icon: string;
          duration: number;
          position: string;
          actionText?: string;
        }): void;
      }
    };

    if (globalWindow.NotificationManager) {
      globalWindow.NotificationManager.show({
        title: 'هشدار فضای ذخیره‌سازی ابری',
        message: 'فقط ظرفیت کمتر از ۵٪ از سرور کلود شما باقی مانده است، لطفا حجم کاربری را ارتقا دهید.',
        icon: 'cloud_queue',
        duration: 6000,
        position: 'top-left'
      });
    }
  }
}
