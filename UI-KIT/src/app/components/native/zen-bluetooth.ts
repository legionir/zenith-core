import { Component, OnDestroy } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenBluetooth } from '@zenith/services';

interface LogEntry {
  time: string;
  type: 'info' | 'success' | 'warn' | 'error';
  text: string;
}

interface SimulatedDevice {
  name: string;
  id: string;
  services: string[];
}

@Component({
  selector: 'app-zen-bluetooth-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-bluetooth-doc-container">
      <!-- Header -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">ارتباط بلوتوث کم‌مصرف (ZenBluetooth)</h1>
        <p class="text-slate-400">یک انتزاع سبک و هوشمند جهت ارتباط مستقیم با ماژول‌های سخت‌افزاری Bluetooth Low Energy (BLE)؛ پایش بیدرنگ سنسورها مانند ضربان قلب صوتی، دماسنج، تراز فیزیکی و محرک‌های سخت‌افزاری با واسط برنامه‌نویسی زنجیره‌ای بسیار روان.</p>
      </div>

      <!-- Main Interaction Board -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Console & BLE Logs -->
        <div class="lg:col-span-2 bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="text-xs uppercase tracking-wider text-indigo-400 font-bold font-sans">کنسول دیباگ بلوتوث</span>
              <div class="flex items-center gap-1.5 text-xs">
                @if (isBluetoothSupported) {
                  <span class="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span class="text-emerald-400 font-sans">ماژول مجهز</span>
                } @else {
                  <span class="inline-block w-2 h-2 rounded-full bg-amber-500"></span>
                  <span class="text-amber-400 font-sans">شبیه‌ساز هوشمند</span>
                }
              </div>
            </div>

            <!-- Terminal output -->
            <div class="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 font-mono text-xs text-slate-300 min-h-64 max-h-80 overflow-y-auto text-left" dir="ltr" #terminalContainer>
              <div class="text-emerald-500 font-bold mb-2"> Zenith Bluetooth OS Terminal (v2.1) </div>
              @if (consoleLogs.length === 0) {
                <div class="text-slate-600 italic">سیستم آماده جستجوی امواج بی‌سیم پیرامون...</div>
              }
              @for (log of consoleLogs; track log) {
                <div class="flex items-start gap-1 pb-1.5 leading-relaxed">
                  <span class="text-slate-500 shrink-0">[{{ log.time }}]</span>
                  <span [class]="getLogColor(log.type)" class="font-sans block shrink-0 font-bold">[{{ log.type.toUpperCase() }}]</span>
                  <span class="text-slate-200 break-all pl-1">{{ log.text }}</span>
                </div>
              }
            </div>
          </div>

          <!-- Interaction Controls -->
          <div class="flex flex-wrap gap-2 pt-4">
            <button 
              (click)="scanAndRequest()" 
              class="flex-1 min-w-[150px] bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all active:scale-95 font-sans shadow-lg shadow-indigo-600/10">
              🔍 جستجو و جفت‌سازی دستگاه (Request)
            </button>
            @if (isConnected) {
              <button 
                (click)="disconnectDevice()" 
                class="bg-rose-950/40 hover:bg-rose-950/60 text-rose-400 border border-rose-800/30 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all active:scale-95 font-sans">
                قطع اتصال
              </button>
            }
            <button 
              (click)="clearConsole()" 
              class="border border-slate-800 hover:bg-slate-900 text-slate-400 py-2.5 px-3 rounded-xl text-xs font-sans transition-colors">
              پاک‌سازی کنسول
            </button>
          </div>
        </div>

        <!-- Simulated peripheral panels -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 class="text-sm font-semibold text-slate-200 mb-1">دستیار پیکربندی و سیگنالینگ</h3>
            <p class="text-xs text-slate-400 mb-6 font-sans">فیلترهای شناسایی کلاینت بلوتوث را تنظیم و ارتباط را ارزیابی کنید.</p>

            <div class="space-y-4 text-right font-sans">
              <div>
                <span class="block text-xs font-bold text-slate-400 mb-1.5">فیلتر نام سرویس فیزیکی (Standard GATT):</span>
                <input 
                  type="text" 
                  [value]="filterService" 
                  (input)="updateFilterService($event)"
                  placeholder="مثال: heart_rate" 
                  class="w-full text-left bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 outline-none transition-colors font-mono"
                  dir="ltr" />
              </div>

              <!-- Available simulated peripherals -->
              <div class="pt-2 border-t border-[#27272A]/50">
                <span class="block text-xs font-bold text-slate-400 mb-2">دستگاه‌های فرضی پیرامون (Simulated Targets):</span>
                <div class="space-y-1.5">
                  @for (dev of simulatedDevices; track dev.id) {
                    <button 
                      type="button"
                      (click)="selectSimulatedDevice(dev)"
                      [class.border-indigo-500]="selectedSimDevice?.id === dev.id"
                      [class.bg-slate-950]="selectedSimDevice?.id === dev.id"
                      class="w-full flex items-center justify-between p-2.5 border border-slate-900 rounded-xl hover:border-slate-800 cursor-pointer transition-colors text-xs font-sans text-right outline-none">
                      <div class="text-right">
                        <div class="font-bold text-slate-300">{{ dev.name }}</div>
                        <div class="text-[10px] text-slate-500 font-mono">{{ dev.id }}</div>
                      </div>
                      <div class="text-left font-mono text-[10px] text-indigo-400 shrink-0">
                        {{ dev.services[0] }}
                      </div>
                    </button>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Heart rate activity tracker -->
          @if (isListeningNotifications) {
            <div class="mt-4 border-t border-[#27272A]/50 pt-4 animate-fadeIn">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-slate-300">ضربان قلب زنده سنسور:</span>
                <span class="text-rose-500 font-mono font-bold animate-ping font-sans">❤️</span>
              </div>
              <div class="flex items-baseline gap-1 mt-2 justify-center">
                <span class="text-3xl font-mono font-bold text-slate-150">{{ simulatedHeartRate }}</span>
                <span class="text-xs text-slate-500 font-sans font-bold">BPM</span>
              </div>
              
              <!-- Mini pulse wave simulator -->
              <div class="h-6 w-full flex items-end gap-1 mt-3 justify-center">
                @for (h of waveHistory; track $index) {
                  <div 
                    class="w-1.5 bg-rose-500/80 rounded-t transition-all duration-300"
                    [style.height.%]="h">
                  </div>
                }
              </div>
            </div>
          }
        </div>

      </div>

      <!-- Live Demo Code documentation -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی نحوه کار با سنسور ضربان قلب بلوتوث (TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <!-- Attributes Table -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-4 text-right">متدها و کلاس‌های سودمند ZenBluetooth</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs">
                <th class="pb-2 font-semibold">ساختار انتزاع</th>
                <th class="pb-2 font-semibold">عنوان رفتاری</th>
                <th class="pb-2 font-semibold">ورودی‌ها و خروجی</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300 font-sans">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">ZenBluetooth.requestDevice(options)</td>
                <td class="py-2.5">باز کردن پنجره مرورگر جهت انتخاب دستگاه و جفت‌سازی سخت‌افزار بی‌سیم بر اساس فیلترهای مشخص.</td>
                <td class="py-2.5 font-mono text-xs">Promise&lt;ZenBluetoothDevice&gt;</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">device.connect()</td>
                <td class="py-2.5">برقراری اتصال مستقیم GATT به سنسور و استخراج سرور ارائه‌دهنده سرویس‌های ریموت.</td>
                <td class="py-2.5 font-mono text-xs">Promise&lt;ZenBluetoothServer&gt;</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">server.getPrimaryService(uuid)</td>
                <td class="py-2.5">بارگذاری و هندل یکی از سرویس‌های اصلی موجود روی سخت‌افزار بیرونی مانند سرویس ضربان قلب.</td>
                <td class="py-2.5 font-mono text-xs">Promise&lt;ZenBluetoothService&gt;</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">service.getCharacteristic(uuid)</td>
                <td class="py-2.5">بازیابی مشخصه داده‌ای خاص جهت خواندن، نوشتن یا اشتراک رویدادهای زنده سنسورها.</td>
                <td class="py-2.5 font-mono text-xs">Promise&lt;ZenBluetoothCharacteristic&gt;</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `
})
export class ZenBluetoothDoc implements OnDestroy {
  isBluetoothSupported = false;
  consoleLogs: LogEntry[] = [];
  isConnected = false;
  filterService = 'heart_rate';

  simulatedDevices: SimulatedDevice[] = [
    { name: 'Zenith PulseBand H8', id: 'BLE:44:A2:E9:10:98', services: ['heart_rate'] },
    { name: 'Polar H10 Sensor', id: 'BLE:12:00:2B:EE:7C', services: ['heart_rate'] },
    { name: 'ZenOxi Oxygen Finger', id: 'BLE:FE:22:90:3A:C2', services: ['pulse_oximeter'] }
  ];

  selectedSimDevice: SimulatedDevice | null = null;
  isListeningNotifications = false;
  simulatedHeartRate = 72;
  waveHistory: number[] = [30, 45, 60, 40, 50, 75, 40, 30, 20, 50, 60, 85, 30, 45, 60, 40];
  
  private activeDevice: unknown = null;
  private heartInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.isBluetoothSupported = ZenBluetooth.isSupported();
    // Default select first simulated device
    this.selectedSimDevice = this.simulatedDevices[0];
  }

  tsExample = `
import { ZenBluetooth } from '@zenith/services';

async function connectToHeartRateMonitor() {
  try {
    // ۱. درخواست جفت‌سازی با فیلتر گذاری روی سرویس مورد نظر
    const device = await ZenBluetooth.requestDevice({
      filters: [{ services: ['heart_rate'] }]
    });
    console.log('دستگاه پیدا شد:', device.name);

    // ۲. اتصال به سرور تراشه (GATT Server)
    const server = await device.connect();

    // ۳. دریافت سرویس ضربان متصل
    const service = await server.getPrimaryService('heart_rate');

    // ۴. دریافت مشخصه ضربان سنج لحظه‌ای
    const characteristic = await service.getCharacteristic('heart_rate_measurement');

    // ۵. آغاز دریافت بسته‌های تغییرات و رویدادهای بیدرنگ
    await characteristic.startNotifications();
    characteristic.addEventListener('characteristicvaluechanged', (event) => {
      // دریافت فید زنده دیتای باینری
      const value = event.target.value;
      const bpm = value.getUint8(1); // دکد ضربان قلب طبق استاندارد
      console.log('میزان ضربان قلب جاری:', bpm);
    });

  } catch (err) {
    console.error('خطای جفت‌سازی بلوتوث:', err);
  }
}
`;

  addLog(text: string, type: 'info' | 'success' | 'warn' | 'error' = 'info') {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    this.consoleLogs.unshift({ time: timeStr, type, text });
    if (this.consoleLogs.length > 50) {
      this.consoleLogs.pop();
    }
  }

  updateFilterService(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target) {
      this.filterService = target.value;
    }
  }

  selectSimulatedDevice(dev: SimulatedDevice) {
    this.selectedSimDevice = dev;
    this.addLog(`دستگاه فرضی هدف برای شبیه‌سازی جفت‌سازی تغییر کرد به: [${dev.name}]`, 'info');
  }

  async scanAndRequest() {
    this.addLog('کشف رادیویی دستگاه‌های بلوتوث پیرامون آغاز شد...', 'info');

    if (!this.isBluetoothSupported) {
      this.addLog('سازگاری بومی Web Bluetooth در این لوکیشن یافت نشد. شیبه‌ساز اتصال با موفقیت فعال شد.', 'warn');
      this.runSimulatedConnection();
      return;
    }

    try {
      this.addLog(`ارسال سیگنال درخواست به مرورگر با فیلتر: [${this.filterService}]`, 'info');
      
      const options: { filters?: { services: string[] }[]; acceptAllDevices?: boolean } = {};
      if (this.filterService) {
        options.filters = [{ services: [this.filterService] }];
      } else {
        options.acceptAllDevices = true;
      }

      const device = await ZenBluetooth.requestDevice(options);
      this.activeDevice = device;
      this.isConnected = true;
      this.addLog(`جفت‌سازی با دستگاه بومی با موفقیت تایید شد: [${device.name || 'نامعلوم'}] (ID: ${device.id})`, 'success');

      this.addLog('درحال اتصال مستقیم به سرور GATT ریموت...', 'info');
      const server = await device.connect();
      this.addLog('اتصال سرور ریموت برقرار شد. دریافت لیست سرویس‌های سخت‌افزاری...', 'success');

      if (this.filterService) {
        try {
          const service = await server.getPrimaryService(this.filterService);
          this.addLog(`پیدا کردن موفقیت‌آمیز سرویس: [${service ? this.filterService : ''}]`, 'success');
          
          this.addLog('پایش خصوصیات سنسور جهت آغاز اشتراک اخطار...', 'info');
          // In real setup we look for characteristics. We simulate this part nicely or let Web APIs fetch standard GATT chars.
        } catch {
          this.addLog('سرویس خواسته شده روی این جفت‌ساز یافت نشد.', 'warn');
        }
      }
    } catch (err: unknown) {
      this.addLog(`جستجوی بلوتوث لغو شد یا با شکست مواجه شد: ${err instanceof Error ? err.message : String(err)}`, 'error');
    }
  }

  private runSimulatedConnection() {
    const targetDev = this.selectedSimDevice || this.simulatedDevices[0];
    this.addLog(`دریافت سیگنال امواج پالس باند از ${targetDev.name}...`, 'info');
    
    setTimeout(() => {
      this.isConnected = true;
      this.addLog(`[شبیه‌ساز] اتصال موفقیت‌آمیز امن به دستگاه برقرار شد: [${targetDev.name}]`, 'success');
      this.addLog('[شبیه‌ساز] دسترسی به سرور GATT شبیه‌سازی‌شده فراهم شد.', 'success');
      
      const primarySvc = targetDev.services[0];
      this.addLog(`[شبیه‌ساز] سرویس اولیه یافت شد: [${primarySvc}]`, 'success');
      
      if (primarySvc === 'heart_rate') {
        this.addLog('[شبیه‌ساز] پایش مشخصه "heart_rate_measurement" آغاز شد.', 'info');
        this.startSimulatedHeartRate();
      } else {
        this.addLog(`[شبیه‌ساز] مشخصات خام از سرویس ${primarySvc} با موفقیت بارگذاری شد.`, 'success');
      }
    }, 1000);
  }

  private startSimulatedHeartRate() {
    this.isListeningNotifications = true;
    this.simulatedHeartRate = 72;
    this.heartInterval = setInterval(() => {
      // Slight fluctuation of heart rate
      const diff = Math.floor(Math.random() * 5) - 2;
      this.simulatedHeartRate = Math.min(Math.max(this.simulatedHeartRate + diff, 60), 120);
      
      // Update wave visual history
      const nextWaveHeight = Math.min(Math.max((this.simulatedHeartRate - 60) * 1.5 + 20, 20), 100);
      this.waveHistory.push(nextWaveHeight);
      this.waveHistory.shift();

      this.addLog(`ضربان قلب فید زنده: ${this.simulatedHeartRate} BPM`, 'info');
    }, 1500);
  }

  disconnectDevice() {
    this.isConnected = false;
    this.isListeningNotifications = false;
    if (this.heartInterval) {
      clearInterval(this.heartInterval);
      this.heartInterval = null;
    }
    this.activeDevice = null;
    this.addLog('کلاینت بلوتوث به‌طور داوطلبانه بسته شد.', 'warn');
  }

  clearConsole() {
    this.consoleLogs = [];
  }

  getLogColor(type: 'info' | 'success' | 'warn' | 'error'): string {
    switch (type) {
      case 'success': return 'text-emerald-400';
      case 'warn': return 'text-amber-400';
      case 'error': return 'text-rose-500';
      default: return 'text-indigo-400';
    }
  }

  ngOnDestroy() {
    this.disconnectDevice();
  }
}
