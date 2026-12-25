import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { ZenNFC, NFCRecord } from '@zenith/services';
import { ZenNotificationManager } from '@zenith/core';

interface DisplayRecord {
  type: string;
  data: string;
}

@Component({
  selector: 'app-zen-nfc-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-nfc-doc-container">
      <!-- Header -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">ارتباط تگ سخت‌افزاری (ZenNFC)</h1>
        <p class="text-slate-400">یک واسط یکپارچه و بهینه‌شده جهت تعامل فوری با تراشه‌ها و تگ‌های فیزیکی NFC به‌صورت دوطرفه (خواندن فرکانس رادیویی و نوشتن مستقیم داده). با پشتیبانی کامل از استانداردهای نوع متن، آدرس وب (URL)، و بسته‌های هوشمند JSON.</p>
      </div>

      <!-- Playground Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <!-- NFC Scanner / Reader Column -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="text-xs uppercase tracking-wider text-indigo-400 font-bold font-sans">اسکنر رادیویی تگ</span>
              <div class="flex items-center gap-1.5 text-xs">
                @if (isNFCSupported) {
                  <span class="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span class="text-emerald-400 font-sans">سخت‌افزار مجهز</span>
                } @else {
                  <span class="inline-block w-2 h-2 rounded-full bg-amber-500"></span>
                  <span class="text-amber-400 font-sans">حالت شبیه‌ساز فعال</span>
                }
              </div>
            </div>

            <h3 class="text-base font-semibold text-slate-200 mb-2">۱. پایش تعاملی و ردگیری تراشه (NFC Scanner)</h3>
            <p class="text-xs text-slate-400 mb-6 font-sans">برنامه را در حالت گوش‌به‌زنگ قرار داده و تگ NFC خود را به پنل پشتی دستگاه نزدیک کنید تا داده‌های آن فوراً استخراج شوند.</p>

            <!-- Holographic Radar Display -->
            <div class="relative py-12 bg-slate-950 border border-slate-800/80 rounded-2xl flex flex-col items-center justify-center overflow-hidden mb-4 shadow-inner">
              
              <!-- Scanning effect -->
              @if (isScanning) {
                <div class="absolute inset-0 bg-gradient-to-b from-indigo-500/0 via-indigo-500/10 to-indigo-500/0 animate-scan z-0 pointer-events-none"></div>
                <div class="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
                  <div class="w-32 h-32 rounded-full border border-indigo-500/10 animate-ping"></div>
                  <div class="w-48 h-48 rounded-full border border-indigo-500/5 animate-ping delay-300"></div>
                </div>
              }

              <!-- NFC Tech Icon -->
              <div 
                [class.animate-pulse]="isScanning"
                [class.border-indigo-500]="isScanning"
                [class.text-indigo-400]="isScanning"
                class="relative w-20 h-20 rounded-2xl border border-slate-800 flex items-center justify-center bg-slate-900/60 z-10 transition-colors duration-300 shadow-md">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                  <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z"/>
                  <circle cx="12" cy="12" r="1"/>
                </svg>
              </div>

              <!-- Status text -->
              <div class="mt-4 text-center z-10 font-sans">
                @if (isScanning) {
                  <span class="text-xs text-indigo-400 font-bold block animate-pulse">در حال اسکن فرکانس رادیویی تگ...</span>
                  <span class="text-[10px] text-slate-500 mt-1 block">تگ فیزیکی را نزدیک تراشه دریافت‌کننده موبایل بگیرید</span>
                } @else {
                  <span class="text-xs text-slate-400 block font-bold">اسکنر خاموش است</span>
                  <span class="text-[10px] text-slate-500 mt-1 block">آماده دریافت فرمان پایش مداوم فرکانس</span>
                }
              </div>
            </div>

            <!-- Terminal Output / Read Logs -->
            @if (logs.length > 0) {
              <div class="mt-4 bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 font-mono text-[11px] text-slate-300 space-y-2 max-h-40 overflow-y-auto text-left" dir="ltr">
                @for (log of logs; track log) {
                  <div class="flex gap-2">
                    <span class="text-indigo-400 font-bold">[{{ log.time }}]</span>
                    <span class="text-slate-200">{{ log.text }}</span>
                  </div>
                }
              </div>
            }

            <!-- Decoded records block -->
            @if (decodedRecords.length > 0) {
              <div class="mt-4 border border-emerald-950/20 bg-emerald-950/10 rounded-xl p-4 animate-fadeIn">
                <h4 class="text-xs font-semibold text-emerald-400 mb-2 font-sans flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  رکورد‌های استخراج شده از تگ:
                </h4>
                <div class="space-y-2 text-sm text-slate-200">
                  @for (rec of decodedRecords; track rec) {
                    <div class="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800 flex justify-between items-center font-sans">
                      <span class="text-xs text-indigo-400 font-mono font-bold">{{ rec.type }}</span>
                      <span class="text-xs font-bold text-slate-350 select-all font-mono">{{ rec.data }}</span>
                    </div>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Actions -->
          <div class="flex gap-2 pt-4">
            @if (!isScanning) {
              <button
                type="button"
                (click)="startNFCScan()"
                class="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 px-4 rounded-xl text-xs font-semibold transition-all active:scale-95 font-sans">
                روشن کردن پایش رادیویی
              </button>
            } @else {
              <button
                type="button"
                (click)="stopNFCScan()"
                class="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all active:scale-95 font-sans">
                خاموش کردن اسکنر
              </button>
            }

            @if (!isNFCSupported) {
              <button
                type="button"
                (click)="simulateNFCTagScan()"
                class="bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/30 text-amber-300 py-2.5 px-4 rounded-xl text-xs font-bold transition-all active:scale-95 font-sans">
                شبیه‌سازی دریافت تگ
              </button>
            }
          </div>
        </div>

        <!-- NFC Writer Column -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <span class="text-xs uppercase tracking-wider text-rose-400 font-bold font-sans">نویسنده هوشمند فرکانسی</span>
            <h3 class="text-base font-semibold text-slate-200 mb-2 mt-4 text-right">۲. بارگذاری داده جدید روی تگ (NFC Writer)</h3>
            <p class="text-xs text-slate-400 mb-6 font-sans">یک رکورد سفارشی انتخاب و پیکربندی کنید، سپس با تایید دکمه، داده را برای ذخیره به تراشه NFC ارسال کنید.</p>

            <!-- Input controller -->
            <div class="space-y-4 font-sans text-right">
              <div>
                <span class="block text-xs font-bold text-slate-400 mb-1.5">نوع داده مورد نظر جهت ریختن در تگ:</span>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    (click)="selectedRecordType = 'url'"
                    [class.border-indigo-500]="selectedRecordType === 'url'"
                    [class.bg-indigo-600/10]="selectedRecordType === 'url'"
                    [class.text-indigo-400]="selectedRecordType === 'url'"
                    class="py-2.5 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs rounded-xl font-semibold transition-all">
                    آدرس وب (URL)
                  </button>
                  <button
                    type="button"
                    (click)="selectedRecordType = 'text'"
                    [class.border-indigo-500]="selectedRecordType === 'text'"
                    [class.bg-indigo-600/10]="selectedRecordType === 'text'"
                    [class.text-indigo-400]="selectedRecordType === 'text'"
                    class="py-2.5 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs rounded-xl font-semibold transition-all">
                    متن آزاد (Plain text)
                  </button>
                </div>
              </div>

              <div>
                <span class="block text-xs font-bold text-slate-400 mb-1.5">مقدار داده فیلد:</span>
                <input 
                  type="text" 
                  [value]="recordPayload" 
                  (input)="updatePayload($event)" 
                  [placeholder]="selectedRecordType === 'url' ? 'https://example.com/id' : 'مثال: شناسه کاربری شماره ۲۴'"
                  class="w-full text-left bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 outline-none transition-colors font-mono"
                  dir="ltr" />
              </div>
            </div>
          </div>

          <!-- Writing action -->
          <div class="space-y-3 pt-6">
            <button
              type="button"
              (click)="writeNFCTag()"
              [disabled]="!recordPayload"
              class="w-full bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 disabled:cursor-not-allowed py-2.5 px-4 rounded-xl text-xs font-bold transition-all active:scale-95 font-sans shadow-lg shadow-indigo-600/10">
              ارسال و ریختن داده روی تگ بعدی
            </button>
            <p class="text-[10px] text-slate-500 leading-normal text-center">
              در محیط فیزیکی، همزمان با تایید دکمه، باید تگ را به محدوده آنتن دستگاه نزدیک کنید.
            </p>
          </div>
        </div>

      </div>

      <!-- Live Demo Code documentation -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی نحوه کار با سنسور NFC (TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="بررسی پشتیبانی سخت‌افزاری با ZenNFC.isSupported() در SSR مقدار false بازمی‌گرداند و بدون خطا رندر می‌شود."
        a11yNote="وضعیت اسکن و خطاهای خواندن/نوشتن به صورت متنی و رنگی با کنتراست مناسب نمایش داده می‌شوند."
        edgeNote="Web NFC API نیازمند بستر امن HTTPS و تعامل مستقیم کاربر (User Gesture) هنگام فراخوانی است."
        browserSupport="Chrome Android 89+ و مرورگرهای مبتنی بر Chromium موبایل دارای سخت‌افزار NFC (در دسکتاپ و iOS در دسترس نیست)."
      />
    </div>
  `
})
export class ZenNFCDoc implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  readonly stateVersion = signal(0);
  isNFCSupported = false;
  isScanning = false;
  selectedRecordType: 'text' | 'url' = 'url';
  recordPayload = 'https://zenith.dev/nfc-tag-99';
  decodedRecords: DisplayRecord[] = [];
  logs: { time: string; text: string }[] = [];

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenNFC.isSupported()', kind: 'Method', type: '() => boolean', defaultValue: 'false', description: 'بررسی وجود NDEFReader در مرورگر (در محیط غیر اندروید/دسکتاپ false برمی‌گرداند).' },
    { name: 'ZenNFC.read()', kind: 'Method', type: '() => Promise<{ records: NFCRecord[] }>', defaultValue: '-', description: 'آغاز اسکن تگ NFC و بازگرداندن رکوردهای رمزگشایی‌شده.' },
    { name: 'ZenNFC.write(records)', kind: 'Method', type: '(records: NFCRecord[]) => Promise<void>', defaultValue: '-', description: 'نگارش رکوردهای متنی یا URL روی تگ فیزیکی نزدیک دستگاه.' },
  ];

  constructor() {
    this.isNFCSupported = isPlatformBrowser(this.platformId) && ZenNFC.isSupported();
  }

  tsExample = `
import { ZenNFC } from '@zenith/services';

// ۱. بررسی قابلیت ارتباط میدان‌نزدیک (NFC) سخت‌افزاری
if (ZenNFC.isSupported()) {
  console.log('دستگاه جاری مجهز به ماژول NFC می‌باشد.');
}

// ۲. راه‌اندازی و پایش همیشگی تگ‌ها (NFC Scanning)
async function startNFCScanner() {
  try {
    const tag = await ZenNFC.read();
    console.log('تگ فیزیکی به دستگاه متصل شد!');
    
    for (const record of tag.records) {
      console.log('نوع رکورد:', record.type);
      console.log('محتوای داده:', record.data);
    }
  } catch (err) {
    console.error('خطای دریافت یا اسکن تگ:', err);
  }
}

// ۳. نوشتن مستقیم فید جدید روی تگ (NFC Writing)
async function programTag() {
  try {
    await ZenNFC.write([
      { type: 'url', data: 'https://zenith.dev/target-product-id' }
    ]);
    console.log('اطلاعات با موفقیت روی چیپست تگ فیزیکی رایت شد.');
  } catch (err) {
    console.error('موقعیت تگ اشتباه است یا دسترسی مسدود شد.', err);
  }
}
`;

  addLog(text: string) {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    this.logs.unshift({ time: timeStr, text });
    if (this.logs.length > 25) {
      this.logs.pop();
    }
  }

  updatePayload(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement) {
      this.recordPayload = inputElement.value;
    }
  }

  async startNFCScan() {
    if (!this.isNFCSupported) {
      this.isScanning = true;
      this.addLog('پایش مداوم فرکانس‌های گیرنده آغاز شد (حالت شبیه‌سازی)');
      return;
    }

    try {
      this.isScanning = true;
      this.addLog('در حال مقداردهی ماژول NDEFReader...');
      const tag = await ZenNFC.read();
      this.addLog(`ارتباط با تگ با موفقیت برقرار شد. (${tag.records.length} رکورد یافت شد)`);
      this.decodedRecords = tag.records;
    } catch (err: unknown) {
      this.isScanning = false;
      this.addLog(`خطا در اسکن تگ فیزیکی: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  stopNFCScan() {
    this.isScanning = false;
    this.addLog('اسکنر سخت‌افزاری با موفقیت خاموش شد.');
  }

  simulateNFCTagScan() {
    if (!this.isScanning) {
      this.isScanning = true;
      this.addLog('گیرنده فعال شد تا درخواست شبیه‌سازی را بپذیرد.');
    }

    this.addLog('سگنال رادیویی دریافت شد: شبیه سازی اتصال تگ RF...');
    setTimeout(() => {
      this.decodedRecords = [
        { type: 'url', data: 'https://zenith.dev/simulated-product' },
        { type: 'text', data: 'تگ شبیه‌سازی‌شده آزمایشی Zenith' }
      ];
      this.addLog('اطلاعات تگ رمزگشایی شد. جزئیات در فیلد پایین نمایش داده شد.');
    }, 800);
  }

  async writeNFCTag() {
    if (!this.recordPayload) return;

    const payloadRecord: NFCRecord = {
      type: this.selectedRecordType,
      data: this.recordPayload
    };

    this.addLog(`شروع فرآیند نوشتن رکورد [${this.selectedRecordType}] به تگ...`);

    if (!this.isNFCSupported) {
      setTimeout(() => {
        this.addLog(`[شبیه‌ساز] مقدار "${this.recordPayload}" روی تگ مجازی ثبت شد.`);
        ZenNotificationManager.show('داده جدید روی تگ شبیه‌سازی‌شده نوشته شد.', 'success');
      }, 700);
      return;
    }

    try {
      await ZenNFC.write([payloadRecord]);
      this.addLog('چیپ تگ مجاور رایت شد.');
      ZenNotificationManager.show('داده با موفقیت روی تگ فیزیکی نوشته شد!', 'success');
    } catch (err: unknown) {
      this.addLog(`خطای نوشتن روی تگ: ${err instanceof Error ? err.message : String(err)}`);
      ZenNotificationManager.show('عملیات نوشتن با خطا مواجه شد. لطفاً تگ را نزدیک‌تر کنید.', 'error');
    }
  }

  ngOnDestroy() {
    this.isScanning = false;
  }
}
