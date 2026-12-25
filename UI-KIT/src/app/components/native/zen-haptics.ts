import { Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenHaptics } from '@zenith/services';

@Component({
  selector: 'app-zen-haptics-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">بازخورد بیمس (ZenHaptics)</h1>
        <p class="text-slate-400">یک سرویس قدرتمند لرزش سخت‌افزاری (Haptic Feedback) جهت ارائه بازخورد لمسی پویا به کاربر در ازای فشرده شدن کلیدها، وقوع خطاها، موفقیت آمیز بودن فرآیندها یا رخدادهای درون بازی. دارای ساختار مکانیزم الگوی پالس صوتی و لرزشی هماهنگ.</p>
      </div>

      <!-- Live Playground and Visualizer -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Action Buttons -->
        <div class="lg:col-span-2 bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
          <h3 class="text-base font-semibold text-slate-200 mb-1">۱. محرک‌های بازخورد لمسی (Haptic Triggers)</h3>
          <p class="text-xs text-slate-400 mb-6">با فشردن کلیدهای زیر، افکت‌های مختلف موتور لرزش دستگاه همراه خود را تست کنید.</p>
          
          <div class="grid grid-cols-2 gap-3">
            <button 
              (click)="triggerHaptic('light')" 
              class="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition-all hover:bg-slate-800/50 group text-right">
              <span class="text-xs font-bold text-slate-200 group-hover:text-indigo-400">ضربه سبک</span>
              <span class="text-[10px] text-slate-500 font-mono mt-1">vibrate('light')</span>
            </button>

            <button 
              (click)="triggerHaptic('medium')" 
              class="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition-all hover:bg-slate-800/50 group text-right">
              <span class="text-xs font-bold text-slate-200 group-hover:text-indigo-400">ضربه متوسط</span>
              <span class="text-[10px] text-slate-500 font-mono mt-1">vibrate('medium')</span>
            </button>

            <button 
              (click)="triggerHaptic('heavy')" 
              class="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition-all hover:bg-slate-800/50 group text-right">
              <span class="text-xs font-bold text-slate-200 group-hover:text-indigo-400">ضربه شدید</span>
              <span class="text-[10px] text-slate-500 font-mono mt-1">vibrate('heavy')</span>
            </button>

            <button 
              (click)="triggerHaptic('success')" 
              class="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-xl transition-all hover:bg-slate-800/50 group text-right">
              <span class="text-xs font-bold text-emerald-400 group-hover:text-emerald-300">الگوی موفقیت</span>
              <span class="text-[10px] text-slate-500 font-mono mt-1">vibrate('success')</span>
            </button>

            <button 
              (click)="triggerHaptic('warning')" 
              class="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl transition-all hover:bg-slate-800/50 group text-right">
              <span class="text-xs font-bold text-amber-400 group-hover:text-amber-300">الگوی هشدار</span>
              <span class="text-[10px] text-slate-500 font-mono mt-1">vibrate('warning')</span>
            </button>

            <button 
              (click)="triggerHaptic('error')" 
              class="flex flex-col items-center justify-center p-4 bg-slate-900 border border-slate-800 hover:border-rose-500/40 rounded-xl transition-all hover:bg-slate-800/50 group text-right">
              <span class="text-xs font-bold text-rose-400 group-hover:text-rose-300">الگوی رخ دادن خطا</span>
              <span class="text-[10px] text-slate-500 font-mono mt-1">vibrate('error')</span>
            </button>
          </div>

          <button 
            (click)="triggerCustomHaptic()" 
            class="w-full mt-4 flex items-center justify-center gap-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 py-3 rounded-xl font-semibold text-xs transition-all active:scale-98">
            اجرای لرزش سفارشی متناوب: <span class="font-mono text-[10px] bg-slate-950 px-2 py-0.5 rounded text-indigo-400">[100, 50, 150, 50, 200]</span>
          </button>
        </div>

        <!-- Phone Outline Simulator Panel (Visual Feedback) -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <h4 class="text-sm font-semibold text-slate-200 absolute top-4 right-4">۲. شبیه‌ساز تصویری لمس</h4>
          
          <div 
            [class.animate-shake]="isVibrating"
            class="w-24 h-44 rounded-[2rem] border-4 border-slate-800 bg-slate-950 relative flex items-center justify-center transition-transform mt-6">
            <!-- Screen notch -->
            <div class="absolute top-2 w-10 h-3 bg-slate-800 rounded-full"></div>
            
            <!-- Dynamic sonar rings on vibe -->
            @if (isVibrating) {
              <div class="absolute inset-0 rounded-[1.7rem] bg-indigo-500/10 border-2 border-indigo-500/30 animate-ping"></div>
              <div class="absolute inset-2 rounded-[1.5rem] bg-indigo-500/20 border-2 border-indigo-400/40 animate-ping delay-100"></div>
            }

            <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-slate-700 transition-colors" [class.text-indigo-400]="isVibrating" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
              <path d="M11 17a1 1 0 0 1 2 0v2a1 1 0 0 1-2 0z"/>
              <path d="m18 8 2-2"/>
              <path d="m14 4 1-2"/>
              <path d="m20 14 2 1"/>
              <path d="m4 14-2 1"/>
              <path d="m6 6-2-2"/>
              <path d="M18 13a6 6 0 0 0-12 0"/>
            </svg>
          </div>

          <div class="mt-4 text-center">
            <span class="text-xs font-semibold" [class.text-indigo-400]="isVibrating" [class.text-slate-500]="!isVibrating">
              {{ isVibrating ? 'در حال پالس ارتعاشی...' : 'آماده دریافت ورودی' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Docs Code - API Usage -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی در پروژه‌های مختلف (TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <!-- Styles for shaking visual effect -->
      <style>
        @keyframes zen-shake {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          10% { transform: translate(-3px, 3px) rotate(-1deg); }
          20% { transform: translate(3px, -3px) rotate(1deg); }
          30% { transform: translate(-5px, -1px) rotate(0deg); }
          40% { transform: translate(5px, 2px) rotate(1.5deg); }
          50% { transform: translate(-2px, 3px) rotate(-1deg); }
          60% { transform: translate(3px, -2px) rotate(0.5deg); }
          70% { transform: translate(-4px, -1px) rotate(-1deg); }
          80% { transform: translate(4px, 3px) rotate(1deg); }
          90% { transform: translate(-2px, -3px) rotate(0deg); }
        }
        .animate-shake {
          animation: zen-shake 0.35s infinite linear;
        }
      </style>
    </div>
  `
})
export class ZenHapticsDoc {
  isVibrating = false;
  private vibrateTimer: ReturnType<typeof setTimeout> | null = null;

  tsExample = `
import { ZenHaptics } from '@zenith/services';

// ۱. لرزش کوتاه و ضربتی هنگام لمس دکمه لیست یا تب‌ها
function onTabClick() {
  ZenHaptics.vibrate('light');
}

// ۲. وقوع مواردی مانند ورود تراکنش یا خرید موفق
function onPurchaseComplete() {
  ZenHaptics.vibrate('success');
}

// ۳. هشدار یا اشتباه بودن فرم‌ها
function onValidationError() {
  ZenHaptics.vibrate('error');
}

// ۴. ایجاد ارتعاش با فرکانس زمانی متغیر و شخصی‌سازی‌شده (بر حسب میلی‌ثانیه)
function playRetroHapticPattern() {
  // ۱۰۰ میلی‌ثانیه کارکرد، ۵۰ میلی‌ثانیه خاموشی، ۱۵۰ میلی‌ثانیه لرزش نهایی
  ZenHaptics.vibrate([100, 50, 150]);
}
`;

  triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') {
    ZenHaptics.vibrate(type);
    this.sparkSimulator(type === 'heavy' || type === 'error' ? 500 : 250);
  }

  triggerCustomHaptic() {
    const pattern = [100, 50, 150, 50, 200];
    ZenHaptics.vibrate(pattern);
    this.sparkSimulator(600);
  }

  private sparkSimulator(dur: number) {
    if (this.vibrateTimer) {
      clearTimeout(this.vibrateTimer);
    }
    this.isVibrating = true;
    this.vibrateTimer = setTimeout(() => {
      this.isVibrating = false;
    }, dur);
  }
}
