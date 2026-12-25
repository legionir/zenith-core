import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-animations',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-animations-doc-container">
      <!-- Header -->
      <div class="border-b border-[#27272A] pb-4 mb-8 font-sans">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2 font-medium">انیمیشن و زمان‌بندی (Animation Tokens)</h1>
        <p class="text-slate-400">توکن‌های کنترل منحنی سرعت (Easing Curves) و مدت‌زمان نمایش حرکات زنده با الهام از فیزیک طبیعی</p>
      </div>

      <!-- Quick Alert Info -->
      <div class="p-4 bg-indigo-950/20 border border-indigo-500/15 rounded-2xl flex items-start gap-3 text-slate-300 font-sans">
        <mat-icon class="text-indigo-400 mt-1">motion_photos_active</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm">⚡ احترام به تنظیمات دسترسی (Prefers-Reduced-Motion)</p>
          <p class="text-xs text-slate-400 leading-relaxed text-slate-300/80">
            سیستم انیمیشن Zenith به صورت بومی تنظیمات سیستم‌عامل کاربر در خصوص سرعت فرآیندها را بررسی کرده و در صورت فعال بودن گزینه کاهش حرکت، تمام زمان‌بندی‌ها را به صفر تنزل می‌دهد.
          </p>
        </div>
      </div>

      <!-- Live Simulation Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        
        <!-- Ease Curve Tester -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-4">
          <h3 class="text-sm font-bold text-slate-200 border-b border-slate-200/5 dark:border-[#27272A]/30 pb-2 flex items-center gap-1.5">
            <mat-icon class="text-indigo-400 text-sm">science</mat-icon>
            تست زنده منحنی‌های سرعت (Easing Curves)
          </h3>
          <p class="text-xs text-slate-400 leading-relaxed">
            یک منحنی انتقال را انتخاب کرده و دکمه را فشار دهید تا سرعت و رفتار جابجایی ذره را ببینید:
          </p>

          <div class="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
            <!-- Simulated Track -->
            <div class="h-16 bg-slate-900 border border-slate-800/60 rounded-xl relative overflow-hidden flex items-center px-4">
              <div 
                [class]="'w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-md flex items-center justify-center transition-all absolute left-4'"
                [style.transitionDuration]="'var(' + selectedDuration() + ')'"
                [style.transitionTimingFunction]="'var(' + selectedEasing() + ')'"
                [style.transform]="boxTriggered() ? 'translateX(calc(100% + 220px))' : 'translateX(0)'">
                <span class="w-2 h-2 bg-white rounded-full"></span>
              </div>
            </div>

            <!-- Controls -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="easing-select" class="block text-[11px] text-slate-400 mb-1">منحنی حرکت (Easing):</label>
                <select 
                  id="easing-select"
                  [value]="selectedEasing()"
                  (change)="setEasing($event)"
                  class="w-full bg-slate-900 text-xs text-slate-200 border border-slate-800 p-2 rounded-lg outline-none">
                  @for (es of easings; track es.name) {
                    <option [value]="es.name">{{ es.label }}</option>
                  }
                </select>
              </div>

              <div>
                <label for="duration-select" class="block text-[11px] text-slate-400 mb-1">سرعت زمان (Duration):</label>
                <select 
                  id="duration-select"
                  [value]="selectedDuration()"
                  (change)="setDuration($event)"
                  class="w-full bg-slate-900 text-xs text-slate-200 border border-slate-800 p-2 rounded-lg outline-none">
                  @for (dur of durations; track dur.name) {
                    <option [value]="dur.name">{{ dur.label }} ({{ dur.val }})</option>
                  }
                </select>
              </div>
            </div>

            <div class="flex justify-between items-center pt-2">
              <button
                type="button"
                (click)="triggerAnimation()"
                class="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg px-4 py-2 transition-all">
                {{ boxTriggered() ? 'بازگشت به نقطه شروع' : 'پرتاب هوشمند ذره' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Documentation and Details of variables -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-4">
          <h3 class="text-sm font-bold text-slate-200 border-b border-slate-200/5 dark:border-[#27272A]/30 pb-2">لیست کامل زمان‌ها و توکن‌ها</h3>
          
          <div class="space-y-2 text-xs">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
              @for (dur of durations; track dur.name) {
                <div class="p-3 bg-slate-900 border border-slate-800/80 rounded-xl text-center space-y-1">
                  <span class="block font-bold text-indigo-400 font-mono text-[10px]" dir="ltr">{{ dur.name }}</span>
                  <span class="block text-slate-300 font-bold text-[11px]">{{ dur.label }}</span>
                  <span class="text-[9px] text-slate-500 font-mono">{{ dur.val }}</span>
                </div>
              }
            </div>

            <div class="space-y-2 mt-4">
              @for (es of easings; track es.name) {
                <div class="p-3 bg-slate-900 border border-slate-800/50 rounded-xl space-y-1.5">
                  <div class="flex justify-between items-center text-[10px]">
                    <span class="font-bold text-indigo-400 font-mono" dir="ltr">{{ es.name }}</span>
                    <span class="text-slate-300 font-bold">{{ es.label }}</span>
                  </div>
                  <p class="text-[10px] text-slate-400 font-mono leading-none text-left" dir="ltr">{{ es.formula }}</p>
                </div>
              }
            </div>
          </div>
        </div>

      </div>

      <!-- Core CSS Style details -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 font-sans">
        <h3 class="text-sm font-bold text-slate-200 mb-3 flex items-center gap-1.5 border-b border-slate-200/10 dark:border-[#27272A]/40 pb-3">
          <mat-icon class="text-sm text-indigo-400">code</mat-icon>
          تنظیمات توکن در فایل استایل پایه
        </h3>
        <zen-code-block [code]="snippet" language="css"></zen-code-block>
      </div>

      <zen-doc-api-table title="جدول توکن‌های انیمیشن و زمان‌بندی (CSS Tokens)" [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="توکن‌های CSS در فایل استایل سراسری تعریف می‌شوند و بدون وابستگی به جاوااسکریپت در SSR در دسترس هستند."
        a11yNote="کوئری رسانه‌ای prefers-reduced-motion: reduce به صورت خودکار مقادیر مدت زمان را به 0ms کاهش می‌دهد."
        edgeNote="از استفاده از انیمیشن‌های بیش از ۶۰۰ میلی‌ثانیه در اجزای پرتکرار موبایل پرهیز کنید."
      />
    </div>
  `
})
export class ZenAnimationsDoc {
  boxTriggered = signal(false);
  selectedEasing = signal('--zen-ease-spring');
  selectedDuration = signal('--zen-duration-slow');

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '--zen-duration-fast', kind: 'CSS Token', type: 'duration', defaultValue: '150ms', description: 'مدت زمان انتقال‌های کوتاه مثل تغییر رنگ و هاور.' },
    { name: '--zen-duration-normal', kind: 'CSS Token', type: 'duration', defaultValue: '250ms', description: 'مدت زمان استاندارد باز و بسته شدن منوها و دیالوگ‌ها.' },
    { name: '--zen-duration-slow / --zen-duration-slower', kind: 'CSS Token', type: 'duration', defaultValue: '400ms / 600ms', description: 'مدت زمان مناسب جابجایی‌های بزرگ‌تر و شیت‌های موبایل.' },
    { name: '--zen-ease-spring', kind: 'CSS Token', type: 'cubic-bezier', defaultValue: 'cubic-bezier(0.34, 1.56, 0.64, 1)', description: 'منحنی حرکت فنری با بازگشت نرم.' },
  ];

  durations = [
    { name: '--zen-duration-fast', val: '150ms', label: ' سریع (Fast)' },
    { name: '--zen-duration-normal', val: '250ms', label: 'معمولی (Normal)' },
    { name: '--zen-duration-slow', val: '400ms', label: 'کاهش‌یافته (Slow)' },
    { name: '--zen-duration-slower', val: '600ms', label: 'خیلی کند (Slower)' }
  ];

  easings = [
    { name: '--zen-ease-in', label: 'شروع با لنگر (Ease In)', formula: 'cubic-bezier(0.4, 0, 1, 1)' },
    { name: '--zen-ease-out', label: 'توقف نرم (Ease Out)', formula: 'cubic-bezier(0, 0, 0.2, 1)' },
    { name: '--zen-ease-in-out', label: 'توازن سرعت (Ease In Out)', formula: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    { name: '--zen-ease-spring', label: 'کشش فنری فیزیکی (Spring)', formula: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    { name: '--zen-ease-bounce', label: 'جهش بانس در مقصد (Bounce)', formula: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)' }
  ];

  snippet = `:root {
  --zen-duration-fast:    150ms;
  --zen-duration-normal:  250ms;
  --zen-duration-slow:    400ms;
  --zen-duration-slower:  600ms;

  --zen-ease-in:      cubic-bezier(0.4, 0, 1, 1);
  --zen-ease-out:     cubic-bezier(0, 0, 0.2, 1);
  --zen-ease-in-out:  cubic-bezier(0.4, 0, 0.2, 1);
  --zen-ease-spring:  cubic-bezier(0.34, 1.56, 0.64, 1);
  --zen-ease-bounce:  cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --zen-duration-fast:   0ms;
    --zen-duration-normal: 0ms;
    --zen-duration-slow:   0ms;
    --zen-duration-slower: 0ms;
  }
}`;

  triggerAnimation() {
    this.boxTriggered.set(!this.boxTriggered());
  }

  setEasing(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.selectedEasing.set(target.value);
  }

  setDuration(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.selectedDuration.set(target.value);
  }
}
export default ZenAnimationsDoc;
