import { Component, OnInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

interface SyncTask {
  id: string;
  tag: string;
  status: 'PENDING' | 'SYNCED' | 'FAILED';
  registeredAt: string;
}

interface PeriodicSchedule {
  tag: string;
  intervalHours: number;
  lastExecution: string;
}

@Component({
  selector: 'app-zen-worker-doc',
  standalone: true,
  imports: [ZenCodeBlock, CommonModule, MatIconModule],
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-worker-doc-container">
      <!-- Header -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2 font-sans">مدیریت هماهنگ تسک‌های پس‌زمینه (ZenWorker)</h1>
        <p class="text-slate-400 font-sans">کنترل پس‌زمینه و نوتیفیکیشن‌های ارسالی با کتابخانه قدرتمند ZenWorker. مدیریت یکپارچه Push Notifications، بازیابی اتصال موقت شبکه و اجرای مأموریت‌های دوره‌ای محاسباتی (Periodic Background Sync).</p>
      </div>

      <!-- Main Section Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <!-- Simulation Control Center -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div class="space-y-6">

            <!-- Section 1: Push Notification -->
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-indigo-400 flex items-center gap-1.5">
                  <mat-icon class="text-sm">notifications_active</mat-icon>
                  الف) سیستم نوتیفیکیشن‌های فشاری (Push)
                </h3>
                <span class="px-2 py-0.5 text-[10px] font-bold rounded" [class]="isPushSubscribed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'">
                  {{ isPushSubscribed ? 'فعال / Subscribed' : 'غیرفعال / Unsubscribed' }}
                </span>
              </div>
              <p class="text-xs text-slate-400 leading-normal font-sans">
                کلید عمومی VAPID را ثبت کرده و اشتراک توکن مرورگر را دریافت نمایید.
              </p>
              
              <div class="flex gap-2 font-sans">
                <input 
                  type="text" 
                  #vapidKeyInput
                  value="BEl62v_mZ6BGSBv-Y97X5t_M6w... (VAPID Key)"
                  class="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 font-mono"
                />
                <button 
                  (click)="subscribePush(vapidKeyInput.value)" 
                  class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1">
                  <mat-icon class="text-xs">vpn_key</mat-icon>
                  <span>ثبت اشتراک</span>
                </button>
              </div>

              <!-- Push Subscription details model -->
              @if (pushSubscriptionJson) {
                <div class="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-1.5 font-mono text-[10px] text-emerald-400 overflow-x-auto text-left" dir="ltr">
                  <div class="flex justify-between items-center text-[9px] text-slate-500 mb-1 border-b border-slate-900 pb-1" dir="rtl">
                    <span class="text-emerald-400 font-bold">توکن اشتراک با موفقیت صادر گشت:</span>
                    <button (click)="pushSubscriptionJson = null" class="text-slate-400 hover:text-white">بستن</button>
                  </div>
                  {{ pushSubscriptionJson }}
                </div>
              }
            </div>

            <!-- Section 2: Background Sync -->
            <div class="space-y-3 pt-4 border-t border-slate-200/10 dark:border-[#27272A]/40">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-indigo-400 flex items-center gap-1.5">
                  <mat-icon class="text-sm">sync</mat-icon>
                  ب) فرآیند همگام‌سازی پیش‌زمینه (Background Sync)
                </h3>
                <button 
                  (click)="toggleNetwork()" 
                  [class]="isOnline ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'"
                  class="px-2 py-0.5 text-[10px] font-bold border rounded-full transition-all active:scale-95 font-sans">
                  {{ isOnline ? '🟢 آنلاین' : '🔴 آفلاین (معلق‌ساز تسک‌ها)' }}
                </button>
              </div>
              <p class="text-xs text-slate-400 leading-normal font-sans">
                نام تسک را وارد کنید. اگر آفلاین باشید، اجرای آن تا زمان بازیابی اینترنت به حالت تعلیق در می‌آید و بمحض اتصال خودبخود لود می‌گردد.
              </p>

              <div class="flex gap-2 font-sans">
                <input 
                  type="text" 
                  #syncTagInput
                  placeholder="e.g. sync-messages"
                  class="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono"
                />
                <button 
                  (click)="registerSync(syncTagInput.value); syncTagInput.value = ''" 
                  class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1">
                  <mat-icon class="text-xs">add_link</mat-icon>
                  <span>ثبت Sync</span>
                </button>
              </div>

              <!-- List of Sync items -->
              <div class="space-y-1.5 max-h-36 overflow-y-auto">
                @for (task of syncTasks; track task.id) {
                  <div class="p-2.5 bg-slate-900/60 border border-slate-850 rounded-xl flex items-center justify-between text-xs font-sans">
                    <span class="font-mono text-slate-300 font-bold">{{ task.tag }}</span>
                    <div class="flex items-center gap-2">
                      <span class="text-[9px] text-slate-500 font-mono">{{ task.registeredAt }}</span>
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold font-sans"
                            [class]="task.status === 'SYNCED' ? 'bg-emerald-500/10 text-emerald-400' : task.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'">
                        {{ task.status === 'SYNCED' ? 'همگام شد' : task.status === 'PENDING' ? 'در انتظار شبکه' : 'شکست خورد' }}
                      </span>
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Section 3: Periodic Sync -->
            <div class="space-y-3 pt-4 border-t border-slate-200/10 dark:border-[#27272A]/40 font-sans">
              <h3 class="text-sm font-bold text-indigo-400 flex items-center gap-1.5">
                <mat-icon class="text-sm">update</mat-icon>
                ج) پایش دوره‌ای پیش‌زمینه (Periodic Sync)
              </h3>
              <p class="text-xs text-slate-400 leading-normal">
                تسکی را تنظیم کنید که در پس‌زمینه سیستم‌عامل در فاصله‌های مشخص تکرار شود (مانند دریافت خبرنامه جدید هر ۶ ساعت).
              </p>

              <div class="flex flex-wrap sm:flex-nowrap gap-2">
                <input 
                  type="text" 
                  #periodicTagInput
                  value="sync-feed"
                  class="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 font-mono"
                />
                <select 
                  #intervalSelect
                  class="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300">
                  <option value="6">هر ۲ ساعت</option>
                  <option value="6" selected>هر ۶ ساعت</option>
                  <option value="12">هر ۱۲ ساعت</option>
                  <option value="24">هر ۲۴ ساعت</option>
                </select>
                <button 
                  (click)="registerPeriodicSync(periodicTagInput.value, +intervalSelect.value)" 
                  class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1 shrink-0">
                  <mat-icon class="text-xs">schedule</mat-icon>
                  <span>سازماندهی</span>
                </button>
              </div>

              <!-- List of Periodic items -->
              <div class="space-y-1.5">
                @for (item of periodicSchedules; track item.tag) {
                  <div class="p-2.5 bg-slate-900/60 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                    <div class="text-right">
                      <span class="font-mono text-slate-300 font-bold block">{{ item.tag }}</span>
                      <span class="text-[10px] text-slate-500">تکرار هر {{ item.intervalHours }} ساعت</span>
                    </div>
                    <div class="flex items-center gap-3">
                      <button (click)="triggerPeriodicSyncManual(item.tag)" class="text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded text-[10px] b-1 transition-all" title="اجرای دستی فورس">
                        اجرای دستی
                      </button>
                      <span class="text-[10px] text-slate-400 font-mono">آخرین اجرا: {{ item.lastExecution }}</span>
                    </div>
                  </div>
                }
              </div>
            </div>

          </div>
        </div>

        <!-- Terminal Output -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <span class="text-xs uppercase tracking-wider text-slate-400 font-bold font-sans">دیباگر پس‌زمینه (ZenWorker Logs)</span>
            <h3 class="text-base font-semibold text-slate-200 font-sans mt-4">رصد رویدادهای پشت صحنه</h3>
            <p class="text-xs text-slate-400 font-sans mb-3">
              عملیات دریافت اعلان‌ها، لود پس‌زمینه موقت و زمان‌بندی‌های ثبت شده سیستم‌عامل را در این ترمینال پایش کنید.
            </p>

            <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-4 font-mono text-[11px] text-slate-300 space-y-2 h-100 max-h-100 overflow-y-auto text-left" dir="ltr">
              @if (terminalLogs.length === 0) {
                <span class="text-slate-600 block italic">Waiting for ZenWorker background ticks inside terminal...</span>
              } @else {
                @for (log of terminalLogs; track log) {
                  <div>
                    <span [class]="getLogColorClass(log.tag)">[{{ log.time }}] [{{ log.tag }}]</span>
                    <span class="text-slate-300"> {{ log.message }}</span>
                  </div>
                }
              }
            </div>
          </div>

          <div class="pt-6 font-sans text-xs text-right text-slate-500 leading-normal gap-1 flex items-center justify-end" dir="rtl">
            <mat-icon class="text-slate-500 text-xs flex items-center justify-center h-3 w-3">info</mat-icon>
            <span>این شبیه‌ساز رفتار دقیق کلاس <code class="font-mono text-indigo-400">ZenWorker</code> در مرورگرهای مدرن را بازنمایی می‌کند.</span>
          </div>
        </div>

      </div>

      <!-- Live Demo Code documentation -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">الگوی مصرف کاربردی در کامپوننت‌های فرانت‌اند</h3>
        <zen-code-block language="typescript" [code]="workerTsCode"></zen-code-block>
      </div>

    </div>
  `
})
export class ZenWorkerDoc implements OnInit {
  isOnline = true;
  isPushSubscribed = false;
  pushSubscriptionJson: string | null = null;
  terminalLogs: { time: string; tag: string; message: string }[] = [];

  syncTasks: SyncTask[] = [];
  periodicSchedules: PeriodicSchedule[] = [];

  workerTsCode = `
import { ZenWorker } from '@zenith/pwa';

// ۱. عضویت در رادارهای پوش نوتیفیکیشن
async function enableNotifications() {
  try {
    const subscription = await ZenWorker.subscribePush('YOUR_VAPID_PUBLIC_KEY');
    // ارسال شناسه کلید و اشتراک فیزیکی اختصاصی به سرور بک‌اند
    await http.post('/api/push/subscribe', subscription);
    console.log('عضویت موفقیت‌آمیز در پوش نوتیفیکیشن صورت گرفت.');
  } catch (error) {
    console.error('موانع مرورگر وجود دارد یا پرمیشن رد شد', error);
  }
}

// ۲. رجیستر تسک آفلاین جهت همگام‌سازی بمحض آنلاین شدن
async function requestSyncMessages() {
  await ZenWorker.registerSync('sync-messages');
}

// ۳. رجیستر تسک دوره‌ای در سیستم‌عامل سیستم
async function requestPeriodicSync() {
  await ZenWorker.registerPeriodicSync('sync-feed', {
    minInterval: 6 * 60 * 60 * 1000 // هر ۶ ساعت یک‌بار
  });
}
`;

  ngOnInit() {
    this.addLog('SYS', 'سیستم هماهنگ‌ساز پس‌زمینه ZenWorker آماده به کار شد.');
    this.prepopulateData();
  }

  prepopulateData() {
    this.syncTasks = [
      { id: '1', tag: 'sync-messages', status: 'SYNCED', registeredAt: '12:10:00' },
      { id: '2', tag: 'sync-analytics', status: 'SYNCED', registeredAt: '12:12:00' }
    ];
    this.periodicSchedules = [
      { tag: 'sync-feed', intervalHours: 6, lastExecution: '12:00' }
    ];
  }

  addLog(tag: string, message: string) {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');
    this.terminalLogs.unshift({ time: timeStr, tag, message });
    if (this.terminalLogs.length > 50) {
      this.terminalLogs.pop();
    }
  }

  getLogColorClass(tag: string): string {
    switch (tag) {
      case 'PUSH': return 'text-cyan-400 font-bold';
      case 'SYNC': return 'text-indigo-400 font-bold';
      case 'PERIODIC': return 'text-amber-400 font-bold';
      case 'ERROR': return 'text-rose-500 font-bold';
      default: return 'text-slate-500 font-medium';
    }
  }

  toggleNetwork() {
    this.isOnline = !this.isOnline;
    this.addLog('SYS', `شبکه به وضعیت [ ${this.isOnline ? 'آنلاین' : 'آفلاین'} ] سوئیچ گردید.`);
    
    // If we transition to online, trigger any pending sync tasks.
    if (this.isOnline) {
      const pendingCount = this.syncTasks.filter(t => t.status === 'PENDING').length;
      if (pendingCount > 0) {
        this.addLog('SYNC', `شبکه ریکاوری شد! یافتن وظایف همگام‌سازی معلق (تعداد: ${pendingCount})...`);
        this.syncTasks.forEach(task => {
          if (task.status === 'PENDING') {
            this.processSyncTask(task);
          }
        });
      }
    }
  }

  async subscribePush(vapidKey: string) {
    if (!vapidKey || vapidKey.trim() === '') {
      this.addLog('ERROR', 'خطا: کلید امنیتی VAPID نباید خالی باشد.');
      return;
    }

    this.addLog('PUSH', 'فراخوانی متد ZenWorker.subscribePush...');
    this.addLog('PUSH', `پرمیشن‌های مروگر بررسی می‌شوند...`);
    
    // Simulate API flow
    await new Promise(resolve => setTimeout(resolve, 800));
    
    this.isPushSubscribed = true;
    const mockEndpoint = 'https://updates.push.services.mozilla.com/wpush/v2/gAAAAABlaY...';
    const mockAuth = '8s_9Hsa-Dms_KLa9...';
    const mockP256dh = 'BMX43_as9Dsm-29djs_sk...';

    const mockSub = {
      endpoint: mockEndpoint,
      keys: {
        p256dh: mockP256dh,
        auth: mockAuth
      }
    };

    this.pushSubscriptionJson = JSON.stringify(mockSub, null, 2);
    this.addLog('PUSH', `عضویت با موفقیت رجیستر شد! توکن رمزگذاری شده صادر گشت.`);
  }

  registerSync(tag: string) {
    if (!tag || tag.trim() === '') {
      this.addLog('ERROR', 'خطا: تگ همگام‌سازی نباید خالی باشد.');
      return;
    }

    this.addLog('SYNC', `ثبت تسک آفلاین با برچسب "${tag}" صادر شد.`);
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];

    const newTask: SyncTask = {
      id: String(Date.now()),
      tag: tag.trim(),
      status: this.isOnline ? 'SYNCED' : 'PENDING',
      registeredAt: timeStr
    };

    this.syncTasks.unshift(newTask);

    if (!this.isOnline) {
      this.addLog('SYNC', `کاربر آفلاین است. این تسک به صف معلق مرورگر محول شد تا بمحض بازیابی خطوط اینترنت اجرا شود.`);
    } else {
      this.addLog('SYNC', `کاربر آنلاین است؛ شتاب دهنده پس‌زمینه فیزیکی فوراً تسک را اجرا کرد.`);
    }
  }

  private async processSyncTask(task: SyncTask) {
    this.addLog('SYNC', `اجرای وظیفه همگام‌سازی به تعویق افتاده "${task.tag}" استارت خورد.`);
    await new Promise(resolve => setTimeout(resolve, 500));
    task.status = 'SYNCED';
    this.addLog('SYNC', `تسک "${task.tag}" با موفقیت تکمیل شد و اطلاعات به دیتابیس ابری منتقل گشت.`);
  }

  registerPeriodicSync(tag: string, intervalHours: number) {
    if (!tag || tag.trim() === '') {
      this.addLog('ERROR', 'خطا: نام تسک دوره‌ای نباید خالی باشد.');
      return;
    }

    this.addLog('PERIODIC', `ثبت متمرکز تسک همگام‌سازی دوره‌ای "${tag}" با تکرار فواصل ${intervalHours} ساعته.`);
    
    const exists = this.periodicSchedules.some(item => item.tag === tag);
    if (!exists) {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      this.periodicSchedules.push({
        tag: tag.trim(),
        intervalHours,
        lastExecution: timeStr
      });
      this.addLog('PERIODIC', `تعیین و ثبت زمان‌بند مرورگر با موفقیت پایان یافت.`);
    } else {
      this.addLog('PERIODIC', `برنامه دوره‌ای "${tag}" از قبل ثبت شده بود و زمان‌بند ارتقا یافت.`);
    }
  }

  triggerPeriodicSyncManual(tag: string) {
    const found = this.periodicSchedules.find(item => item.tag === tag);
    if (found) {
      this.addLog('PERIODIC', `تحریک زمان‌بند سیستم عامل به تسک "${tag}" (ماک پینگ)...`);
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      found.lastExecution = timeStr;
      this.addLog('PERIODIC', `عملیات دوره‌ای پس‌زمینه با هندلر موفق دیتایی به اتمام رسید.`);
    }
  }
}
