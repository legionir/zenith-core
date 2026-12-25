import { Component, OnDestroy } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenMedia } from '@zenith/services';
import { ZenNotificationManager } from '@zenith/core';

@Component({
  selector: 'app-zen-media-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-media-doc-container">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">دوربین، رسانه و ضبط (ZenMedia)</h1>
        <p class="text-slate-400">یک سرویس روان و مجتمع جهت دسترسی به رابط‌های دوربین سخت‌افزاری، ثبت تصاویر فوری بومی، و ضبط صدا با کیفیت بالا بدون آلودگی کد یا نیاز به هندلهای پیچیده WebRTC. پاسخ گویی آنی در موبایل و دسکتاپ.</p>
      </div>

      <!-- Playground Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <!-- Camera Section -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 class="text-base font-semibold text-slate-200 mb-1">۱. گجت دوربین تعاملی (Live Camera Feed)</h3>
            <p class="text-xs text-slate-400 mb-6 font-sans">کنترل دوربین جلو/عقب و عکس‌برداری بیدرنگ از جریان فید ویدیو.</p>
            
            <!-- Video Container -->
            <div class="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video border border-slate-800/80 flex items-center justify-center mb-4 shadow-inner">
              <video 
                #videoElement 
                class="w-full h-full object-cover rounded-2xl transform" 
                [class.scale-x-[-1]]="facingMode === 'user'"
                [class.hidden]="!cameraActive">
              </video>

              @if (!cameraActive) {
                <div class="text-center p-4">
                  <div class="inline-flex p-3 bg-slate-900 rounded-2xl text-slate-500 mb-2 border border-slate-800">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
                      <circle cx="12" cy="13" r="3"/>
                    </svg>
                  </div>
                  <div class="text-xs text-slate-400 font-sans">فید دوربین خاموش است</div>
                </div>
              }

              <!-- Flash overlay effect -->
              @if (showFlash) {
                <div class="absolute inset-0 bg-white/90 z-20 transition-opacity duration-300 pointer-events-none animate-flash"></div>
              }
            </div>
          </div>

          <!-- Camera Controls -->
          <div class="flex flex-wrap gap-2 pt-2">
            @if (!cameraActive) {
              <button 
                (click)="startCamera(videoElement)" 
                class="flex-1 min-w-[120px] flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2 px-4 rounded-xl text-xs font-semibold font-sans transition-all active:scale-95">
                فعال‌سازی دوربین
              </button>
            } @else {
              <button 
                (click)="capturePhoto(videoElement)" 
                class="flex-1 min-w-[120px] flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2 px-4 rounded-xl text-xs font-semibold font-sans transition-all active:scale-95">
                ثبت تصویر فوری
              </button>
              <button 
                (click)="toggleCameraFacing(videoElement)" 
                class="flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 p-2.5 rounded-xl text-xs transition-colors"
                title="تغییر دوربین">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
                </svg>
              </button>
              <button 
                (click)="stopCamera()" 
                class="flex items-center justify-center bg-rose-950/40 hover:bg-rose-950/60 text-rose-400 px-4 py-2 rounded-xl text-xs font-semibold font-sans transition-all active:scale-95 border border-rose-800/30">
                خاموش کردن
              </button>
            }
          </div>

          <!-- Captured Photo Gallery -->
          @if (capturedPhoto) {
            <div class="mt-6 border-t border-[#27272A]/50 pt-4 animate-fadeIn">
              <h4 class="text-xs font-semibold text-slate-300 mb-2">تصویر ثبت‌شده:</h4>
              <div class="relative w-36 rounded-xl overflow-hidden border border-slate-800 group shadow-lg">
                <img [src]="capturedPhoto" alt="Captured" class="w-full object-cover aspect-video" referrerPolicy="no-referrer" />
                <a 
                  [href]="capturedPhoto" 
                  download="snapshot.jpg" 
                  class="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] text-white font-sans font-medium">
                  دانلود تصویر
                </a>
              </div>
            </div>
          }
        </div>

        <!-- Audio Recorder Section -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 class="text-base font-semibold text-slate-200 mb-1">۲. ضبط صدای پیشرفته (High-Res Audio Recorder)</h3>
            <p class="text-xs text-slate-400 mb-6 font-sans">ضبط پمپی صدا از میکروفون بومی به فرمت استاندارد فشرده به همراه الگوهای صوتی فعال.</p>
            
            <div class="py-10 bg-slate-950 border border-slate-800/80 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden mb-4 shadow-inner">
              
              <!-- Circular pulsing mic container -->
              <div 
                [class.scale-105]="recording" 
                class="relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 z-10"
                [class.bg-rose-600]="recording"
                [class.bg-slate-900]="!recording"
                [class.border]="!recording"
                [class.border-slate-800]="!recording">
                
                @if (recording) {
                  <!-- Layered radar ripples -->
                  <div class="absolute inset-0 rounded-full bg-rose-500/20 animate-ping"></div>
                  <div class="absolute inset-2 rounded-full bg-rose-500/35 animate-ping delay-150"></div>
                }

                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="transition-colors" [class.text-white]="recording" [class.text-slate-400]="!recording">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                  <line x1="12" x2="12" y1="19" y2="22"/>
                </svg>
              </div>

              <!-- Status Text and Timer -->
              <div class="mt-4 text-center z-10">
                <div class="text-xs font-semibold" [class.text-rose-400]="recording" [class.text-slate-400]="!recording">
                  {{ recording ? 'در حال ضبط صدا...' : 'سیستم ضبط صدا آماده است' }}
                </div>
                @if (recording) {
                  <div class="text-sm font-mono text-slate-100 mt-1.5 font-bold tracking-widest">{{ durationString }}</div>
                }
              </div>
            </div>
          </div>

          <!-- Recorder Action Buttons -->
          <div class="flex gap-2 pt-2">
            @if (!recording) {
              <button 
                (click)="startAudioRecording()" 
                class="flex-1 flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white py-2 px-4 rounded-xl text-xs font-semibold font-sans transition-all active:scale-95">
                شروع ضبط جدید
              </button>
            } @else {
              <button 
                (click)="stopAudioRecording()" 
                class="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-white text-slate-950 py-2 px-4 rounded-xl text-xs font-semibold font-sans transition-all active:scale-95 shadow-md">
                توقف و دخیره فایل
              </button>
            }
          </div>

          <!-- Dynamic Audio Player -->
          @if (recordedAudioUrl) {
            <div class="mt-6 border-t border-[#27272A]/50 pt-4 animate-fadeIn">
              <h4 class="text-xs font-semibold text-slate-300 mb-2">پخش و بازیابی صدای ضبط شده:</h4>
              <audio [src]="recordedAudioUrl" controls class="w-full h-9 rounded-lg bg-slate-900 border border-slate-800 text-slate-100"></audio>
              <div class="mt-2 text-left">
                <a 
                  [href]="recordedAudioUrl" 
                  download="audio-record.webm" 
                  class="inline-block text-[10px] text-indigo-400 hover:text-indigo-300 font-sans font-medium transition-colors">
                  دریافت مستقیم فایل ضبط‌شده
                </a>
              </div>
            </div>
          }
        </div>

      </div>

      <!-- Live Demo Code documentation -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی ماژول عکاسی و ضبط صدا (TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <!-- Attributes & Parameters -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 mt-6">
        <h3 class="text-base font-semibold text-slate-250 mb-3 text-right">متدهای ZenMedia</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs">
                <th class="pb-2 font-semibold">تعریف متد</th>
                <th class="pb-2 font-semibold">توضیحات و رفتار شناختی</th>
                <th class="pb-2 font-semibold">پارامتر ورودی</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">ZenMedia.openCamera(video, facingMode)</td>
                <td class="py-2.5">اتصال ویدیو المان مربوطه به جریان مستقیم فید سخت‌افزاری دوربین جلو یا پشت.</td>
                <td class="py-2.5 font-sans text-xs">video Element, "user" | "environment"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">ZenMedia.takePhoto(video)</td>
                <td class="py-2.5">ثبت یک فریم تصویر فوری با کیفیت عالی از ویدیو پخش شده و خروجی با فرمت Base64.</td>
                <td class="py-2.5 font-sans text-xs">video Element</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">ZenMedia.startRecording(options)</td>
                <td class="py-2.5">روشن کردن میکروفون و شروع جریان ذخیره‌سازی مکرر فید صوتی در فرمت بسته‌های WebM/Opus.</td>
                <td class="py-2.5 font-sans text-xs">options: {{ '{' }} quality?: 'low' | 'high'; format?: 'wav' | 'webm' {{ '}' }}</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">ZenMedia.stopRecording()</td>
                <td class="py-2.5 font-sans">خاتمه جریان ضبط و استخراج فایل حاصله به صورت Blob خام جهت آپلود به سرور یا پخش مستقیم.</td>
                <td class="py-2.5 text-xs">-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenMediaDoc implements OnDestroy {
  cameraActive = false;
  facingMode: 'user' | 'environment' = 'environment';
  showFlash = false;
  capturedPhoto: string | null = null;
  cameraStream: MediaStream | null = null;

  recording = false;
  recordedAudioUrl: string | null = null;
  durationSeconds = 0;
  durationString = '00:00';
  private durationInterval: ReturnType<typeof setInterval> | null = null;

  tsExample = `
import { ZenMedia } from '@zenith/services';

// ۱. راه‌اندازی استریم زنده دوربین
async function initLiveFeed() {
  const video = document.querySelector('video')!;
  const stream = await ZenMedia.openCamera(video, 'environment');
}

// ۲. تصویربرداری فوری (Snapshot Capture)
function captureSnapshot() {
  const video = document.querySelector('video')!;
  const base64Uri = ZenMedia.takePhoto(video);
  console.log('تصویر ثبت‌شده:', base64Uri);
}

// ۳. ایجاد و راه‌اندازی ضبط صدای پیشرفته
async function recordVoice() {
  await ZenMedia.startRecording({ quality: 'high', format: 'webm' });
}

// ۴. پایان ضبط و بازیابی فایل صوتی برای ذخیره یا آپلود به سرور
async function saveVoice() {
  const audioBlob = await ZenMedia.stopRecording();
  const fileUrl = URL.createObjectURL(audioBlob);
  console.log('فایل صوتی آماده شد:', fileUrl);
}
`;

  async startCamera(video: HTMLVideoElement) {
    try {
      this.capturedPhoto = null;
      this.cameraStream = await ZenMedia.openCamera(video, this.facingMode);
      this.cameraActive = true;
    } catch (err: unknown) {
      console.error('[ZenMediaDoc] Failed to open camera:', err);
      ZenNotificationManager.show('خطا در دسترسی به دوربین. لطفاً از فعال بودن دوربین مطمئن شوید.', 'error');
    }
  }

  capturePhoto(video: HTMLVideoElement) {
    if (!this.cameraActive) return;
    this.showFlash = true;
    setTimeout(() => this.showFlash = false, 300);

    try {
      this.capturedPhoto = ZenMedia.takePhoto(video);
    } catch (err: unknown) {
      console.error('[ZenMediaDoc] Snapshot capture failed:', err);
    }
  }

  toggleCameraFacing(video: HTMLVideoElement) {
    this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
    this.stopCamera();
    setTimeout(() => {
      this.startCamera(video);
    }, 150);
  }

  stopCamera() {
    if (this.cameraStream) {
      ZenMedia.stopStream(this.cameraStream);
      this.cameraStream = null;
    }
    this.cameraActive = false;
  }

  async startAudioRecording() {
    try {
      this.recordedAudioUrl = null;
      await ZenMedia.startRecording({ quality: 'high', format: 'webm' });
      this.recording = true;
      this.durationSeconds = 0;
      this.durationString = '00:00';

      this.durationInterval = setInterval(() => {
        this.durationSeconds++;
        const mins = String(Math.floor(this.durationSeconds / 60)).padStart(2, '0');
        const secs = String(this.durationSeconds % 60).padStart(2, '0');
        this.durationString = `${mins}:${secs}`;
      }, 1000);
    } catch (err: unknown) {
      console.error('[ZenMediaDoc] Recording activation failure:', err);
      ZenNotificationManager.show('میکروفون در دسترس نیست یا مجوز آن توسط کاربر رد شده است.', 'error');
    }
  }

  async stopAudioRecording() {
    if (this.durationInterval) {
      clearInterval(this.durationInterval);
      this.durationInterval = null;
    }

    try {
      const blob = await ZenMedia.stopRecording();
      this.recordedAudioUrl = URL.createObjectURL(blob);
    } catch (err: unknown) {
      console.error('[ZenMediaDoc] Recording stop error:', err);
    } finally {
      this.recording = false;
    }
  }

  ngOnDestroy() {
    this.stopCamera();
    if (this.durationInterval) {
      clearInterval(this.durationInterval);
    }
  }
}
