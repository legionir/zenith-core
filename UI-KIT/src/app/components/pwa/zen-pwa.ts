import { Component, OnDestroy } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenPWA } from '@zenith/pwa';
import { Zen, ZenNotificationManager } from '@zenith/core';

@Component({
  selector: 'app-zen-pwa-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-pwa-doc-container">
      <!-- Header -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">مدیریت برنامه‌های وب پیشرونده (ZenPWA)</h1>
        <p class="text-slate-400">یک واسط مدیریتی یکپارچه جهت پیاده‌سازی و کنترل کامل چرخه عمر اپلیکیشن‌های وب پیشرونده (PWA). شامل پایش بیدرنگ وضعیت دسترسی به نصب، راه‌اندازی شبیه‌ساز به‌روزرسانی سرویس واکر و بارگذاری مجدد هوشمند نرم‌افزار.</p>
      </div>

      <!-- Playground Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <!-- Status Panel -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="text-xs uppercase tracking-wider text-indigo-400 font-bold font-sans">وضعیت سخت‌افزاری PWA</span>
              <div class="flex items-center gap-1.5 text-xs">
                @if (isSWSupported) {
                  <span class="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span class="text-emerald-400 font-sans">Service Worker مجهز</span>
                } @else {
                  <span class="inline-block w-2 h-2 rounded-full bg-rose-500"></span>
                  <span class="text-rose-400 font-sans">عدم پشتیبانی مرورگر</span>
                }
              </div>
            </div>

            <h3 class="text-base font-semibold text-slate-200 mb-2">۱. پایش فرآیند ثبات و بستر PWA</h3>
            <p class="text-xs text-slate-400 mb-6 font-sans">بررسی کنید که آیا بستر اجرایی فعلی قابلیت رجیستر و کنترل آفلاین را دارد یا خیر و پکیج نصب را راه‌اندازی کنید.</p>

            <div class="space-y-3 font-sans">
              <!-- SW Status Rows -->
              <div class="flex justify-between items-center p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl">
                <span class="text-xs text-slate-400 font-bold">وضعیت نصب مرورگری:</span>
                <span class="text-xs font-mono font-bold" [class.text-emerald-400]="installStatus === 'نصب شده'" [class.text-amber-400]="installStatus !== 'نصب شده'">
                  {{ installStatus }}
                </span>
              </div>

              <div class="flex justify-between items-center p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl">
                <span class="text-xs text-slate-400 font-bold">بنر نصب سفارشی (Install Prompt):</span>
                @if (hasInstallPrompt) {
                  <span class="text-xs text-emerald-400 font-bold flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    آماده برای نصب
                  </span>
                } @else {
                  <span class="text-xs text-slate-500 font-bold">در انتظار محرک مرورگر</span>
                }
              </div>
            </div>

            <!-- Fake installation prompt simulation banner -->
            @if (showCustomBanner) {
              <div class="mt-4 p-4 bg-indigo-950/30 border border-indigo-500/30 rounded-xl animate-fadeIn flex flex-col sm:flex-row justify-between items-center gap-3">
                <div class="text-right">
                  <h4 class="text-xs font-bold text-slate-150">اپلیکیشن را روی گوشی یا دسکتاپ بر خود ذخیره کنید!</h4>
                  <p class="text-[10px] text-indigo-300 font-sans mt-0.5">افزودن مستقیم به صفحه خانگی جهت بارگذاری بسیار پرسرعت.</p>
                </div>
                <div class="flex gap-2 shrink-0">
                  <button (click)="installPWA()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] font-bold transition-transform active:scale-95">نصب مستقیم</button>
                  <button (click)="showCustomBanner = false" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold transition-transform active:scale-95">بعداً</button>
                </div>
              </div>
            }

            <!-- Logs Terminal -->
            @if (logs.length > 0) {
              <div class="mt-4 bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 font-mono text-[11px] text-slate-300 space-y-1.5 max-h-36 overflow-y-auto text-left" dir="ltr">
                @for (log of logs; track log) {
                  <div class="flex gap-2">
                    <span class="text-indigo-400 font-bold">[{{ log.time }}]</span>
                    <span class="text-slate-200">{{ log.text }}</span>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Controls -->
          <div class="flex flex-wrap gap-2 pt-6">
            <button 
              (click)="registerServiceWorker()" 
              [disabled]="!isSWSupported"
              class="flex-1 min-w-[130px] bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all active:scale-95 font-sans disabled:opacity-40">
              ⚙️ رجیستری Service Worker
            </button>
            <button 
              (click)="simulateInstallBanner()" 
              class="bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/30 text-amber-300 py-2.5 px-4 rounded-xl text-xs font-bold transition-all active:scale-95 font-sans">
              شبیه‌سازی دریافت فرخوان نصب
            </button>
          </div>
        </div>

        <!-- Updates Panel -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <span class="text-xs uppercase tracking-wider text-rose-400 font-bold font-sans">به‌روزرسانی و مانیتورینگ بیست‌میدانی</span>
            <h3 class="text-base font-semibold text-slate-200 mb-2 mt-4 text-right">۲. هندلینگ آپدیت‌های در جریان (SW Updates)</h3>
            <p class="text-xs text-slate-400 mb-6 font-sans">به‌طور مداوم تغییرات سورس کد را بررسی کرده و درصورت یافت شدن نسخه جدید، با تایید آگاهانه کاربر، فایل به روزرسانی را اعمال و سیستم را مجددا بارگذاری کنید.</p>

            <div class="p-6 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-4 font-sans">
              <div class="relative inline-flex items-center justify-center p-3 bg-slate-900 border border-slate-800 rounded-2xl text-rose-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 animate-spin duration-1000" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0L3.3 15.3c1.554-1.554 4.09-2.5 6.7-2.5 3.321 0 6.134 1.5 8 3.8m-2.28-7.6a9 9 0 1 0-11 9.9l1.27-2.4" />
                </svg>
              </div>
              <div class="space-y-1">
                <span class="text-xs font-semibold text-slate-200 block">مکانیزم بارگذاری مجدد بایلینیک</span>
                <p class="text-[10px] text-slate-500 leading-normal max-w-xs mx-auto">رویداد سنکرون‌سازی زمانی اجرا خواهد شد که تگ skipping-waiting از مرورگر جهت نوسازی وب‌کش صادر شود.</p>
              </div>
            </div>
          </div>

          <!-- Simulation Actions -->
          <div class="space-y-3 pt-6 font-sans">
            <button 
              (click)="simulateSWUpdate()" 
              class="w-full bg-rose-600 hover:bg-rose-500 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-lg shadow-rose-600/10">
              شبیه‌سازی دریافت نسخه جدید (Release Update)
            </button>
            <p class="text-[10px] text-slate-500 leading-normal text-center">
              با فشردن کلید فوق، رویداد فرضی <code class="font-mono text-rose-400">zen:pwa:update</code> در کل اتوبوس داده سیستم صادر و شلوبین تأیید نمایان می‌شود.
            </p>
          </div>
        </div>

      </div>

      <!-- Dialog model modal -->
      @if (showUpdateModal) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div class="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 text-right space-y-4 shadow-2xl font-sans">
            <div class="flex items-center gap-2 text-rose-400">
              <span class="text-lg">🔄</span>
              <h4 class="text-sm font-bold text-slate-100">ارتقای نرم‌افزار به نسخه جدید</h4>
            </div>
            <p class="text-xs text-slate-400 leading-relaxed">یک نسخه کاملاً جدید از اپلیکیشن آماده بارگذاری است. توسعه‌دهندگان Zenith تغییرات مفیدی در پلتفرم اعمال کرده‌اند. آیا مایلید صفحه فوراً بروزرسانی شود؟</p>
            <div class="flex gap-2 justify-end pt-2">
              <button (click)="applyPWAUpdate()" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-transform active:scale-95">بله، بروزرسانی شود</button>
              <button (click)="showUpdateModal = false" class="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition-transform active:scale-95">انصراف</button>
            </div>
          </div>
        </div>
      }

      <!-- Live Demo Code documentation -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی نحوه کار با ZenPWA (TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

    </div>
  `
})
export class ZenPWADoc implements OnDestroy {
  isSWSupported = false;
  installStatus = 'آماده برای دریافت';
  hasInstallPrompt = false;
  showCustomBanner = false;
  showUpdateModal = false;
  logs: { time: string; text: string }[] = [];
  
  private unsubscribeUpdate: (() => void) | null = null;

  constructor() {
    this.isSWSupported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
    if (this.isSWSupported) {
      this.addLog('پشتیبانی کامل از Service Worker در محیط جاری احراز شد.');
    }

    // Subscribe to Zen event update
    this.unsubscribeUpdate = Zen.on('zen:pwa:update', () => {
      this.addLog('رویداد "zen:pwa:update" با فاز مثبت در EventBus صادر گشت.', 'info');
      this.showUpdateModal = true;
    });
  }

  tsExample = `
import { ZenPWA } from '@zenith/pwa';
import { Zen } from '@zenith/core';

// ۱. راه‌اندازی و ثبت سرویس‌ورکر
async function bootstrapPWA() {
  const success = await ZenPWA.init('/sw.js');
  if (success) {
    console.log('سرویس‌ورکر با موفقیت رجیستر و کنترل شد.');
  }
}

// ۲. مانیتور بنر نصب دستیار
ZenPWA.onInstallAvailable(() => {
  // نمایش بنر نصب سفارشی به کاربر جهت افزایش تعامل
  showMyCustomInstallButton();
});

// ۳. عملکرد دکمه کلیک نصب کاربر
async function clickInstallHandler() {
  const outcome = await ZenPWA.promptInstall();
  console.log('نتیجه نصب:', outcome); // 'accepted' | 'dismissed'
}

// ۴. فرآیند پایش به‌روزرسانی نسخه جدید به صورت بیدرنگ
Zen.on('zen:pwa:update', () => {
  // اطلاع‌رسانی دلنشین به کاربر
  const confirmed = confirm('نسخه جدید بارگذاری شد. اعمال شود؟');
  if (confirmed) {
    ZenPWA.applyUpdate();
  }
});
`;

  addLog(text: string, type: 'info' | 'success' = 'success') {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    this.logs.unshift({ time: timeStr, text: `[${type.toUpperCase()}] ${text}` });
    if (this.logs.length > 25) {
      this.logs.pop();
    }
  }

  async registerServiceWorker() {
    this.addLog('آغاز فرآیند دستی ریجستری Service Worker...');
    try {
      const success = await ZenPWA.init('/sw.js');
      if (success) {
        this.addLog('سرویس‌ورکر واقعی با آدرس /sw.js با موفقیت ثبت شد.');
      } else {
        this.addLog('ثبت سرویس‌ورکر انجام نشد. پشتیبانی مرورگر را بررسی کنید.');
      }
    } catch (err) {
      this.addLog(`خطا در مقداردهی PWA: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  simulateInstallBanner() {
    this.addLog('شروه شبیه‌سازی سیگنال beforeinstallprompt از مرورگر...');
    this.hasInstallPrompt = true;
    this.showCustomBanner = true;
    this.addLog('بنر اعلان نصب سفارشی با انیمیشن دلنشین فعال گشت.');
  }

  async installPWA() {
    this.addLog('کاربر دکمه "نصب مستقیم" را فشرد. فراخوانی promptInstall...');
    const result = await ZenPWA.promptInstall(); // Will return dismissed since it's mock
    this.addLog(`نتیجه درخواست نصب سیستم وب: ${result}`);
    this.showCustomBanner = false;
    this.hasInstallPrompt = false;
    this.installStatus = result === 'accepted' ? 'نصب شده' : 'رد شده توسط کاربر';
    if (result === 'accepted') {
      ZenNotificationManager.show('اپلیکیشن با موفقیت روی دستگاه نصب شد.', 'success');
    }
  }

  simulateSWUpdate() {
    this.addLog('شبیه‌سازی انتشار بروزرسانی جدید در هاد ریموت سرمور...');
    // Emit Zen PWA update
    Zen.emit('zen:pwa:update');
  }

  applyPWAUpdate() {
    this.showUpdateModal = false;
    this.addLog('کاربر تایید به روزرسانی را صادر کرد. در حال ریفلش و فراخوانی applyUpdate...');
    setTimeout(() => {
      ZenPWA.applyUpdate();
      this.addLog('نوسازی وب‌کش با skipping value انجام پذیرفت.');
    }, 800);
  }

  ngOnDestroy() {
    if (this.unsubscribeUpdate) {
      this.unsubscribeUpdate();
    }
  }
}
