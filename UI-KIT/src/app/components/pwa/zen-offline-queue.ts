import { Component, OnInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenOfflineQueue } from '@zenith/pwa';
import { ZenNotificationManager } from '@zenith/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-zen-offline-queue-doc',
  standalone: true,
  imports: [ZenCodeBlock, CommonModule],
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-offline-queue-doc-container">
      <!-- Header -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2 font-sans">صف آفلاین پیشرفته (ZenOfflineQueue)</h1>
        <p class="text-slate-400 font-sans">مکانیزم هوشمند همگام‌سازی ناهمگام (Background Synchronization) جهت ذخیره‌سازی محلی درخواست‌های ارسالی کاربر در دوران قطع اتصال اینترنت و اجرای خودکار صف بلافاصله پس از بازیابی ارتباط شبکه.</p>
      </div>

      <!-- Main Section Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <!-- Simulation Control Center -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-xs uppercase tracking-wider text-emerald-400 font-bold font-sans">پنل تست و شبیه‌سازی صف</span>
              <div class="flex items-center gap-2">
                <span class="text-xs text-slate-300 font-sans">وضعیت شبکه آزمایشی:</span>
                <button 
                  (click)="toggleNetwork()" 
                  [class]="isOnline ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'"
                  class="px-3 py-1 text-xs font-bold border rounded-full transition-all active:scale-95 font-sans">
                  {{ isOnline ? '🟢 آنلاین (Online)' : '🔴 آفلاین (Offline)' }}
                </button>
              </div>
            </div>

            <h3 class="text-base font-semibold text-slate-200 font-sans">ثبت تراکنش جدید در صف آفلاین</h3>
            <p class="text-xs text-slate-400 leading-relaxed font-sans">
              در وضعیت <strong>آفلاین</strong>، درخواست شما در حافظه محلی (<code class="font-mono text-emerald-400">LocalStorage</code>) صف‌آرایی می‌شود. با تغییر وضعیت به <strong>آنلاین</strong>، درخواست‌ها بلافاصله به سرور ابری ارسال می‌گردند.
            </p>

            <!-- Form -->
            <div class="space-y-3 font-sans">
              <div>
                <span class="block text-xs text-slate-400 mb-1 font-bold">عنوان درخواست (Title):</span>
                <input 
                  type="text" 
                  #inputTitle 
                  value="سفارش کالا در فاز آفلاین"
                  class="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <span class="block text-xs text-slate-400 mb-1 font-bold">بدنه پیام (Body Content):</span>
                <textarea 
                  #inputBody 
                  rows="2"
                  class="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-colors"
                >توسط مکانیزم ZenOfflineQueue در حالت عدم دسترسی به شبکه ذخیره شده است.</textarea>
              </div>

              <div class="flex gap-2">
                <button 
                  (click)="addRequest(inputTitle.value, inputBody.value)"
                  class="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all active:scale-95">
                  📥 ثبت درخواست (ارسال / صف‌آرایی)
                </button>
              </div>
            </div>

            <!-- Pending queue items -->
            <div class="space-y-2 mt-4 font-sans">
              <div class="flex justify-between items-center">
                <span class="text-xs text-slate-300 font-bold">تعداد درخواست‌های در انتظار صف (Pending):</span>
                <span class="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 rounded text-xs font-bold font-mono">
                  {{ pendingCount }}
                </span>
              </div>

              <!-- List of pending requests -->
              <div class="space-y-1.5 max-h-48 overflow-y-auto">
                @if (localPendingItems.length === 0) {
                  <div class="text-center py-4 bg-slate-900/40 border border-dashed border-slate-850 rounded-xl text-[11px] text-slate-500">
                    هیچ درخواستی در صف به تاخیر نیفتاده است. همه‌ چیز با سرور سنکرون است.
                  </div>
                } @else {
                  @for (item of localPendingItems; track item.id) {
                    <div class="p-3 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span class="font-bold text-slate-300 block text-right">{{ item.url.substring(0, 35) }}...</span>
                        <span class="text-[10px] text-slate-500 font-mono block text-right">Method: {{ item.method }} (ID: {{ item.id }})</span>
                      </div>
                      <span class="px-2 py-1 rounded bg-amber-400/10 text-amber-500 text-[10px] font-bold">در انتظار همگام‌ساز</span>
                    </div>
                  }
                }
              </div>
            </div>
          </div>

          <!-- Quick action tools -->
          <div class="flex gap-2 pt-6 font-sans">
            <button 
              (click)="processQueueManually()"
              [disabled]="localPendingItems.length === 0 || !isOnline"
              class="flex-1 bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-500/30 text-indigo-300 py-2.5 px-4 rounded-xl text-xs font-bold transition-all active:scale-95 disabled:opacity-40">
              ⚡ همگام‌سازی دستی صف (Sync Now)
            </button>
            <button 
              (click)="clearQueue()" 
              [disabled]="localPendingItems.length === 0"
              class="bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/30 text-rose-300 py-2.5 px-3 rounded-xl text-xs font-bold transition-all active:scale-95 disabled:opacity-40">
              🗑️ پاک‌کردن کل صف
            </button>
          </div>
        </div>

        <!-- Terminal Output -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <span class="text-xs uppercase tracking-wider text-slate-400 font-bold font-sans">دیباگر رویدادها (Terminal Logs)</span>
            <h3 class="text-base font-semibold text-slate-200 font-sans mt-4">مانیتور بیدرنگ ارتباطات و درخواست‌ها</h3>
            <p class="text-xs text-slate-400 font-sans mb-3">
              روند سنکرون‌سازی و پاسخ‌های دریافتی از وب‌سرویس‌ها را به صورت واقع‌بینانه رصد کنید.
            </p>

            <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-4 font-mono text-[11px] text-slate-300 space-y-2 h-76 max-h-76 overflow-y-auto text-left" dir="ltr">
              @if (terminalLogs.length === 0) {
                <span class="text-slate-600 block italic">Waiting for requests or sync actions inside terminal...</span>
              } @else {
                @for (log of terminalLogs; track log) {
                  <div>
                    <span class="text-indigo-400">[{{ log.time }}]</span>
                    <span class="text-slate-400"> {{ log.message }}</span>
                    @if (log.payload) {
                      <pre class="mt-1 text-[10px] text-emerald-400 bg-slate-900/50 p-2 rounded border border-slate-800/60 overflow-x-auto">{{ log.payload | json }}</pre>
                    }
                  </div>
                }
              }
            </div>
          </div>

          <div class="pt-6 font-sans text-xs text-left text-slate-500 leading-normal" dir="ltr">
            * Backend targets real public JSONPlaceholder API (<code class="font-mono text-slate-400">https://jsonplaceholder.typicode.com</code>).
          </div>
        </div>

      </div>

      <!-- Live Demo Code documentation -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">نمونه پیاده‌سازی همگام‌ساز آفلاین (TypeScript)</h3>
        <zen-code-block language="typescript" [code]="offlineTsCode"></zen-code-block>
      </div>

    </div>
  `
})
export class ZenOfflineQueueDoc implements OnInit {
  isOnline = true;
  pendingCount = 0;
  localPendingItems: { id: string; url: string; method: string; body?: unknown; headers?: Record<string, string> }[] = [];
  terminalLogs: { time: string; message: string; payload?: unknown }[] = [];

  offlineTsCode = `
import { ZenOfflineQueue } from '@zenith/pwa';

// ثبت خرید جدید در فاز آفلاین
function registerOrderOffline(orderData: Record<string, unknown>) {
  ZenOfflineQueue.enqueue({
    id: 'req_order_' + Date.now(),
    url: 'https://api.my-app.com/v1/orders',
    method: 'POST',
    body: orderData,
    headers: { 'Authorization': 'Bearer JWT_TOKEN' },
    onSuccess: (data) => {
      console.log('سفارش شما با موفقیت ثبت شد!', data);
      ZenNotificationManager.show('موفقیت‌آمیز: فاکتور صادر گردید.', 'success');
    },
    onError: (err) => {
      console.error('خطا در همگام‌سازی سفارش:', err);
    }
  });
}
`;

  ngOnInit() {
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    this.refreshLocalQueueInfo();
    this.addLog('کتابخانه ZenOfflineQueue با ساختار محلی آماده به‌کار شد.');
  }

  addLog(message: string, payload?: unknown) {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    this.terminalLogs.unshift({ time: timeStr, message, payload });
  }

  toggleNetwork() {
    this.isOnline = !this.isOnline;
    this.addLog(`ارتباط شبکه تست شبیه‌سازی شد: ${this.isOnline ? 'آنلاین (Online)' : 'آفلاین (Offline)'}`);
    
    // Override window/navigator status mock internally or safely trigger process if Online and has items
    if (this.isOnline) {
      this.processQueueManually();
    }
  }

  refreshLocalQueueInfo() {
    this.pendingCount = ZenOfflineQueue.pending;
    this.localPendingItems = [...ZenOfflineQueue.items] as { id: string; url: string; method: string; body?: unknown; headers?: Record<string, string> }[];
  }

  addRequest(title: string, bodyContent: string) {
    if (!title) {
      ZenNotificationManager.show('خطا: لطفاً عنوان درخواست را ثبت کنید.', 'error');
      return;
    }

    const payloadSeed = { title, body: bodyContent, userId: 12 };
    const reqId = 'req_' + Math.floor(Math.random() * 100000);

    this.addLog(`درخواست جدید با شناسه ${reqId} ایجاد شد.`);

    if (!this.isOnline) {
      this.addLog(`شناسایی قطعی شبکه آفلاین! ذخیره مستقیم در LocalStorage ...`);
    }

    ZenOfflineQueue.enqueue({
      id: reqId,
      url: 'https://jsonplaceholder.typicode.com/posts',
      method: 'POST',
      body: payloadSeed,
      onSuccess: (res: unknown) => {
        this.addLog(`درخواست ${reqId} فرستاده شد و با موفقیت همگام گشت!`, res);
        this.refreshLocalQueueInfo();
      },
      onError: (err: unknown) => {
        const errorMsg = err instanceof Error ? err.message : String(err);
        this.addLog(`خطای همگام‌سازی برای درخواست ${reqId}: ${errorMsg}`);
        this.refreshLocalQueueInfo();
      }
    });

    this.refreshLocalQueueInfo();
  }

  async processQueueManually() {
    this.addLog('رویکرد دستی فرستادن اطلاعات صف آفلاین صادر شد. فراخوانی processQueue...');
    
    const hasPending = ZenOfflineQueue.pending > 0;
    if (hasPending) {
      await ZenOfflineQueue.processQueue();
      this.refreshLocalQueueInfo();
      this.addLog('فرجام عملیات صف با موفقیت انجام پذیرفت.');
    } else {
      this.addLog('صف همگام‌ساز خالی است.');
    }
  }

  clearQueue() {
    ZenOfflineQueue.clear();
    this.refreshLocalQueueInfo();
    this.addLog('کل صف آفلاین به دستور کاربر حذف شد.');
  }
}
