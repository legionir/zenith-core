import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDevPanel, ZenDevRegistry } from '@zenith/index';

@Component({
  selector: 'app-zen-dev-panel-doc',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock],
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-dev-panel-doc-container">
      <!-- Header -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2 font-sans">پنل توسعه زنده (ZenDevPanel)</h1>
        <p class="text-slate-400 font-sans">یک ابزار قدرتمند بومی که به صورت مستقیم وضعیت برنامه‌ها، رویدادهای گذرگاه رویداد، درخواست‌های شبکه و ممیزی دسترسی‌پذیری را در مرورگر مانیتور می‌کند.</p>
      </div>

      <!-- Quick Banner Info -->
      <div class="p-4 bg-indigo-950/20 border border-indigo-500/15 rounded-2xl flex items-start gap-3 text-slate-300 font-sans">
        <mat-icon class="text-indigo-400 mt-1">info</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm">💡 فعال‌سازی خودکار پنل نمونه در صفحه جاری!</p>
          <p class="text-xs text-slate-400 leading-relaxed">به محض ورود به این بخش، دکمه شناور <code class="bg-[#1e1b4b] text-indigo-400 px-1 py-0.5 rounded text-[10px] font-mono font-bold">Z-Dev</code> در گوشه پایین سمت راست نمایشگر ظاهر گردیده است. روی آن کلیک کنید تا پنل توسعه را به طور زنده کنترل کنید.</p>
        </div>
      </div>

      <!-- Main Layout Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        
        <!-- Live Interact Center -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-6">
          <h3 class="text-sm font-bold text-emerald-400 flex items-center gap-1.5 pb-3 border-b border-slate-200/10 dark:border-[#27272A]/40">
            <mat-icon class="text-sm">dashboard</mat-icon>
            کارگاه تعاملی تولید لاگ‌ها در پنل توسعه
          </h3>

          <p class="text-xs text-slate-400 leading-relaxed">
            با کلیک روی دکمه‌های زیر، درخواست‌های شبیه‌سازی‌شده به پنل توسعه تزریق نمایید تا بلافاصله تغییرات را ببینید:
          </p>

          <div class="space-y-4">
            <!-- 1. Event emitter generator -->
            <div class="p-4 bg-slate-950/80 rounded-xl border border-slate-900 border-dashed space-y-3">
              <span class="block text-xs font-semibold text-slate-300">۱. شبیه‌سازی ایجاد رویداد در گذرگاه (ZenEventBus)</span>
              <div class="flex gap-2">
                <input 
                  type="text" 
                  #eventNameInput
                  value="user:login_success"
                  placeholder="نام رویداد"
                  class="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-mono text-left"
                  dir="ltr"
                />
                <button 
                  (click)="emitMockEvent(eventNameInput.value)"
                  class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95">
                  ارسال رویداد
                </button>
              </div>
            </div>

            <!-- 2. Network status generator -->
            <div class="p-4 bg-slate-950/80 rounded-xl border border-slate-900 border-dashed space-y-3">
              <span class="block text-xs font-semibold text-slate-300">۲. شبیه‌سازی درخواست شبکه (Network API)</span>
              <div class="grid grid-cols-2 gap-2 text-center">
                <button 
                  (click)="simulateNetwork('https://api.zenith.dev/v1/orders', 'POST', 201)"
                  class="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[11px] text-slate-300 transition-all flex items-center justify-center gap-1">
                  <span class="w-2 height-2 bg-emerald-500 rounded-full inline-block"></span>
                  درخواست موفق (201)
                </button>
                <button 
                  (click)="simulateNetwork('https://api.zenith.dev/v1/checkout', 'GET', 400)"
                  class="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[11px] text-slate-300 transition-all flex items-center justify-center gap-1">
                  <span class="w-2 height-2 bg-rose-500 rounded-full inline-block"></span>
                  درخواست خطا (400)
                </button>
              </div>
            </div>

            <!-- 3. Render Performance Monitor -->
            <div class="p-4 bg-slate-950/80 rounded-xl border border-slate-900 border-dashed space-y-3">
              <span class="block text-xs font-semibold text-slate-300">۳. ثبت لاگ کارایی رندر کامپوننت (Perf Marker)</span>
              <div class="flex gap-2">
                <input 
                  type="text" 
                  #perfNameInput
                  value="VirtualList Scroll Render"
                  placeholder="نام بخش"
                  class="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-mono text-left"
                  dir="ltr"
                />
                <button 
                  (click)="logMockPerf(perfNameInput.value)"
                  class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95">
                  ثبت عملکرد
                </button>
              </div>
            </div>
            
          </div>
        </div>

        <!-- Documentation details -->
        <div class="space-y-6">
          <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200/10 dark:border-[#27272A]/40 pb-3">
              <mat-icon class="text-sm text-indigo-400">code</mat-icon>
              راهنمای راه‌اندازی و استفاده در اپلیکیشن
            </h3>

            <p class="text-xs text-slate-400 leading-relaxed mb-4">
              کافیست در فایل اصلی راه‌اندازی مروگر (مانند <code class="text-pink-400 font-mono">main.ts</code>) یا در فاز اولیه ماژول مربوطه، متد <code class="text-pink-400 font-mono">ZenDevPanel.init</code> را صدا بزنید تا در محیط توسعه فعال شود.
            </p>

            <zen-code-block [code]="cheatCode" language="typescript"></zen-code-block>
          </div>

          <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200/10 dark:border-[#27272A]/40 pb-3">
              <mat-icon class="text-sm text-indigo-400">help_outline</mat-icon>
              ویژگی‌های هسته تفکیک شده
            </h3>
            
            <ul class="text-xs text-slate-400 space-y-2.5 leading-relaxed list-disc pr-4">
              <li><b>بررسی وضعیت داده‌ها (State):</b> مشاهده بی‌وقفه اتم‌ها و استورهای سراسری با پتانسیل کلیک و تغییری زنده.</li>
              <li><b>نگهبانی شبکه (Network Tracker):</b> مانیتور و لاگ تمام درخواست‌های fetch کلاینت در ثانیه.</li>
              <li><b>ارزیاب خطی دسترسی‌پذیری (A11y Audit):</b> یافتن ناهمگونی‌های a11y کدهای DOM بر اساس قالب و قوانین فشرده بومی.</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: []
})
export class ZenDevPanelDoc implements OnInit {
  cheatCode = `import { ZenDevPanel } from '@zenith/dev';

/**
 * پیکربندی مجزای پنل مانیتورینگ
 */
ZenDevPanel.init({
  position: 'bottom-right',
  tabs: ['state', 'events', 'network', 'performance', 'a11y']
});`;

  ngOnInit() {
    // Initialize the ZenDevPanel live so they can instantly see and use it!
    ZenDevPanel.init({
      position: 'bottom-right'
    });

    // Seed some initial registry data for demo
    ZenDevRegistry.logEvent('auth:init', { offlineCachedSession: false });
    ZenDevRegistry.logNetwork('https://api.zenith.dev/v1/auth/session', 'GET', 200, 'fetch');
    ZenDevRegistry.logPerformance('App Module Initialize Bootstrap', 8.24);
  }

  emitMockEvent(name: string) {
    if (!name) return;
    // Emit inside ZenDevRegistry manually
    ZenDevRegistry.logEvent(name, {
      userId: 104,
      role: 'developer',
      sessionExpires: '30m',
      clientDetails: 'Zenith Angular Dev Environment'
    });
  }

  simulateNetwork(url: string, method: string, status: number) {
    ZenDevRegistry.logNetwork(url, method, status, 'fetch');
  }

  logMockPerf(name: string) {
    if (!name) return;
    ZenDevRegistry.logPerformance(name, Math.random() * 45 + 5);
  }
}
export default ZenDevPanelDoc;
