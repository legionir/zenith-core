import { Component, OnInit, OnDestroy } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDevice } from '@zenith/services';

@Component({
  selector: 'app-zen-device-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-device-doc-container">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">اطلاعات دستگاه و سنسورها (ZenDevice)</h1>
        <p class="text-slate-400">یک واسط کاربردی پیشرفته جهت ردگیری اطلاعات حیاتی سیستم‌عاملی و سخت‌افزاری کاربر؛ مانند ارائه‌ موقعیت جغرافیایی زنده، ردیاب وضعیت باتری، سرعت و نرخ ترافیک شبکه، سیستم بیدار نگهداشتن نمایشگر (Screen Wake Lock)، و ردیاب شتاب‌سنج تکان‌دادن فیزیکی دستگاه (Shake Detection).</p>
      </div>

      <!-- Live Dashboard Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Info Cards -->
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
            <h3 class="text-base font-semibold text-slate-200 mb-4 text-right">۱. مشخصات عمومی دستگاه جاری (Static Attributes)</h3>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-sans" dir="rtl">
              <div class="flex items-center justify-between p-3.5 bg-slate-950/40 rounded-xl border border-slate-800">
                <span class="text-slate-400 font-sans">وضعیت اتصال به اینترنت:</span>
                <span class="font-bold flex items-center gap-1.5" [class.text-emerald-400]="isOnline" [class.text-rose-400]="!isOnline">
                  <span class="w-1.5 h-1.5 rounded-full" [class.bg-emerald-400]="isOnline" [class.bg-rose-400]="!isOnline"></span>
                  {{ isOnline ? 'متصل به شبکه' : 'آفلاین' }}
                </span>
              </div>

              <div class="flex items-center justify-between p-3.5 bg-slate-950/40 rounded-xl border border-slate-800">
                <span class="text-slate-400 font-sans">جهت‌گیری نمایشگر:</span>
                <span class="font-bold text-slate-200 font-sans">
                  {{ orientation === 'portrait' ? 'عمودی (Portrait)' : 'افقی (Landscape)' }}
                </span>
              </div>

              <div class="flex items-center justify-between p-3.5 bg-slate-950/40 rounded-xl border border-slate-800">
                <span class="text-slate-400 font-sans">سیستم‌عامل iOS:</span>
                <span class="font-bold font-sans" [class.text-indigo-400]="isIOS" [class.text-slate-500]="!isIOS">
                  {{ isIOS ? 'بله' : 'خیر' }}
                </span>
              </div>

              <div class="flex items-center justify-between p-3.5 bg-slate-950/40 rounded-xl border border-slate-800">
                <span class="text-slate-400 font-sans">سیستم‌عامل Android:</span>
                <span class="font-bold font-sans" [class.text-indigo-400]="isAndroid" [class.text-slate-500]="!isAndroid">
                  {{ isAndroid ? 'بله' : 'خیر' }}
                </span>
              </div>

              <div class="flex items-center justify-between p-3.5 bg-slate-950/40 rounded-xl border border-slate-800 sm:col-span-2">
                <span class="text-slate-400 font-sans">نرم‌افزار به‌صورت PWA نصب شده؟</span>
                <span class="font-bold font-sans" [class.text-emerald-400]="isPWA" [class.text-slate-400]="!isPWA">
                  {{ isPWA ? 'بله (Standalone)' : 'خیر (Browser Mode)' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Dynamic Sensors (Battery, Connection, Wake Lock) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">

            <!-- Battery & Network -->
            <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-4">
              <h3 class="text-xs uppercase tracking-wider text-slate-400 font-bold mb-2">سنسورهای سیستمی (Dynamic Inputs)</h3>
              
              <!-- Battery -->
              <div class="space-y-1">
                <div class="flex justify-between text-xs text-slate-300 font-sans">
                  <span>شارژ باتری دستگاه:</span>
                  <span class="font-mono font-bold">{{ batteryLevel || 'درحال خواندن...' }}</span>
                </div>
                <div class="w-full h-2 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
                  <div class="h-full bg-emerald-500 transition-all duration-500" [style.width]="batteryLevel"></div>
                </div>
                <div class="text-[10px] text-slate-500 leading-none">
                  {{ batteryCharging ? 'باتری متصل به شارژر است' : 'استفاده از نیروی باتری آزاد' }}
                </div>
              </div>

              <!-- Network Speed -->
              <div class="border-t border-[#27272A]/50 pt-3 space-y-1">
                <div class="flex justify-between text-xs text-slate-300 font-sans">
                  <span>نوع شبکه ارتباطی:</span>
                  <span class="font-mono text-indigo-400 uppercase font-bold">{{ networkType }}</span>
                </div>
                <div class="flex justify-between text-xs text-slate-300 font-sans">
                  <span>تخمین پهنای باند دانلینک:</span>
                  <span class="font-mono text-slate-200">{{ networkDownlink }} Mbps</span>
                </div>
              </div>

              <!-- Geolocation request -->
              <div class="border-t border-[#27272A]/50 pt-3">
                <button 
                  (click)="fetchLocation()" 
                  class="w-full flex items-center justify-center gap-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 hover:text-indigo-300 py-1.5 rounded-xl font-medium text-xs transition-colors">
                  📍 به‌روزرسانی موقعیت GPS
                </button>
                @if (latLongString) {
                  <div class="text-left font-mono text-[10px] text-slate-400 mt-2 text-center" dir="ltr">
                    {{ latLongString }}
                  </div>
                }
              </div>
            </div>

            <!-- Wake Lock -->
            <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h3 class="text-xs uppercase tracking-wider text-slate-400 font-bold mb-2">جلوگیری از خاموشی صفحه (Wake Lock)</h3>
                <p class="text-xs text-slate-400 leading-relaxed font-sans mb-4">برای زمان‌های مطالعه، اجرای ویدیو یا صفحات نقشه تعاملی که مایلید مانع قفل شدن و خاموشی خودکار صفحه نمایش شوید.</p>
              </div>

              <div class="space-y-2">
                @if (!wakeLocked) {
                  <button 
                    (click)="enableWakeLock()" 
                    class="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/30 text-indigo-400 py-2.5 rounded-xl font-medium text-xs transition-colors">
                    فعال کردن Wake Lock
                  </button>
                } @else {
                  <button 
                    (click)="disableWakeLock()" 
                    class="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-medium text-xs transition-colors shadow-lg shadow-indigo-500/10">
                    رهاسازی Wake Lock
                  </button>
                }
                <div class="text-center text-[10px]" [class.text-indigo-400]="wakeLocked" [class.text-slate-500]="!wakeLocked">
                  {{ wakeLocked ? '✓ صفحه نمایش همواره روشن می‌ماند' : 'قفل اتوماتیک صفحه مجاز است' }}
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- Shake Detector / Motion visualizer -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between text-center relative overflow-hidden">
          <div>
            <h3 class="text-sm font-semibold text-slate-200 text-right mb-1">۲. سنسور تشخیص تکان دستگاه (Shake Detection)</h3>
            <p class="text-xs text-slate-400 mb-6 text-right">با شبیه‌سازی تکان فیزیکی توسط دکمه زیر یا تکان دادن موبایل خود، رویداد را بسنجید.</p>
            
            <div 
              [class.animate-shake]="shaking" 
              class="w-28 h-28 mx-auto bg-slate-950 border border-slate-800 rounded-2xl flex flex-col items-center justify-center relative transition-transform shadow-inner mt-4">
              
              <!-- Sonar glowing circles on shake -->
              @if (shakeCount > 0) {
                <div class="absolute inset-0 border border-amber-500/30 rounded-2xl animate-ping opacity-75"></div>
              }

              <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12 transition-colors duration-300" [class.text-amber-400]="shaking" [class.text-slate-600]="!shaking" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <rect width="14" height="20" x="5" y="2" rx="2" ry="2"/>
                <path d="M12 18h.01"/>
              </svg>

              @if (shakeCount > 0) {
                <span class="absolute bottom-1 right-2 text-[10px] font-mono text-amber-500 font-bold">SHARES: {{ shakeCount }}</span>
              }
            </div>
          </div>

          <div class="space-y-3 mt-6">
            <button 
              (click)="simulateShake()" 
              class="w-full bg-amber-600/10 hover:bg-amber-600/25 border border-amber-500/30 text-amber-300 py-2.5 rounded-xl font-bold text-xs transition-colors active:scale-95">
              شبیه‌سازی تکان فیزیکی (Simulate)
            </button>
            <p class="text-[10px] text-slate-400 font-sans leading-normal">
              {{ isShakeMonitoring ? 'در حال پایش سنسور شتاب‌سنج...' : 'سنسور شتاب‌سنج متصل نیست' }}
            </p>
          </div>
        </div>

      </div>

      <!-- Live Demo Code documentation -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی ردگیر و پایش وضعیت دستگاه (TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

    </div>
  `
})
export class ZenDeviceDoc implements OnInit, OnDestroy {
  isOnline = true;
  orientation: 'portrait' | 'landscape' = 'portrait';
  isIOS = false;
  isAndroid = false;
  isPWA = false;

  batteryLevel = '';
  batteryCharging = false;
  networkType = 'unknown';
  networkDownlink = 0;
  latLongString = '';
  wakeLocked = false;
  shaking = false;
  shakeCount = 0;
  isShakeMonitoring = false;

  private deviceInstance = new ZenDevice();
  private resizeListener: (() => void) | null = null;
  private onlineListener: (() => void) | null = null;
  private offlineListener: (() => void) | null = null;

  tsExample = `
import { ZenDevice } from '@zenith/services';

// ۱. خواندن خواص ثابت دستگاه جاری
console.log('Online status:', ZenDevice.isOnline);
console.log('Mobile iOS?', ZenDevice.isIOS);
console.log('Responsive direction:', ZenDevice.orientation);

// ۲. پرس‌وجو از موقعیت مکانی بومی GPS
async function retrieveCoords() {
  try {
    const coords = await ZenDevice.getLocation({ accuracy: 'high' });
    console.log('GPS Coords:', coords.latitude, coords.longitude);
  } catch (err) {
    console.error('موقعیت دریافت نشد.', err);
  }
}

// ۳. بیدار ساز امن نمایشگر (Wake Lock)
async function lockScreenWake() {
  await ZenDevice.requestWakeLock();
  // جهت غیرفعال‌سازی:
  // await ZenDevice.releaseWakeLock();
}

// ۴. پایشگر حرکت لرزشی و تکان دادن فیزیکی گوشی به همراه شتاب‌سنج
const device = new ZenDevice();
device.startShakeDetection({
  threshold: 25,
  onShake: () => {
    console.log('دستگاه تکان داده شد!');
  }
});
`;

  ngOnInit() {
    this.refreshStaticStates();
    this.initializeDynamicSensors();
    this.setupListeners();
    this.startShakeSensor();
  }

  private refreshStaticStates() {
    this.isOnline = ZenDevice.isOnline;
    this.orientation = ZenDevice.orientation;
    this.isIOS = ZenDevice.isIOS;
    this.isAndroid = ZenDevice.isAndroid;
    this.isPWA = ZenDevice.isPWA;
  }

  private async initializeDynamicSensors() {
    try {
      const bat = await ZenDevice.getBattery();
      if (bat) {
        this.batteryLevel = `${Math.round(bat.level * 100)}%`;
        this.batteryCharging = bat.charging;
      } else {
        this.batteryLevel = 'نامشخص';
        this.batteryCharging = false;
      }
    } catch {
      this.batteryLevel = 'نامشخص';
      this.batteryCharging = false;
    }

    const net = ZenDevice.getNetworkInfo();
    this.networkType = net?.type ?? 'unknown';
    this.networkDownlink = net?.downlink ?? 0;
  }

  private setupListeners() {
    if (typeof window !== 'undefined') {
      this.resizeListener = () => {
        this.orientation = ZenDevice.orientation;
      };
      window.addEventListener('resize', this.resizeListener);

      this.onlineListener = () => this.isOnline = true;
      this.offlineListener = () => this.isOnline = false;

      window.addEventListener('online', this.onlineListener);
      window.addEventListener('offline', this.offlineListener);
    }
  }

  async fetchLocation() {
    this.latLongString = 'درحال بازخوانی جغرافیایی...';
    try {
      const loc = await ZenDevice.getLocation({ accuracy: 'high' });
      this.latLongString = `Latitude: ${loc.latitude.toFixed(5)} / Longitude: ${loc.longitude.toFixed(5)}`;
    } catch (err: unknown) {
      this.latLongString = `عدم دسترسی (error: ${err instanceof Error ? err.message : String(err)})`;
    }
  }

  async enableWakeLock() {
    await ZenDevice.requestWakeLock();
    this.wakeLocked = true;
  }

  async disableWakeLock() {
    await ZenDevice.releaseWakeLock();
    this.wakeLocked = false;
  }

  private async startShakeSensor() {
    try {
      this.isShakeMonitoring = true;
      await this.deviceInstance.startShakeDetection({
        threshold: 25,
        onShake: () => {
          this.triggerVisualShake();
        }
      });
    } catch (err: unknown) {
      console.warn('[ZenDeviceDoc] Accelerometer is not supported or was blocked:', err);
      this.isShakeMonitoring = false;
    }
  }

  simulateShake() {
    this.triggerVisualShake();
  }

  private triggerVisualShake() {
    if (this.shaking) return;
    this.shaking = true;
    this.shakeCount++;
    setTimeout(() => {
      this.shaking = false;
    }, 400);
  }

  ngOnDestroy() {
    this.deviceInstance.stopShakeDetection();
    if (typeof window !== 'undefined') {
      if (this.resizeListener) window.removeEventListener('resize', this.resizeListener);
      if (this.onlineListener) window.removeEventListener('online', this.onlineListener);
      if (this.offlineListener) window.removeEventListener('offline', this.offlineListener);
    }
    if (this.wakeLocked) {
      ZenDevice.releaseWakeLock();
    }
  }
}
