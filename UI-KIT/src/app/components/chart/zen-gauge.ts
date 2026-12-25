import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-gauge-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">نمودار عقربه‌ای (Gauge)</h1>
        <p class="text-slate-400">یک کامپوننت نمودار عقربه‌ای و حلقه‌ای مدرن و پاسخگو برای نمایش مقادیر نسبی، وضعیت‌های عملکردی و شاخص‌های کلیدی کارایی (KPI). دارای انیمیشن اولیه رسم، بخش‌بندی‌های مدرن، سیستم مدرج‌سازی درجه‌ها و رنگ‌بندی تطبیقی بر اساس آستانه و مرزهای مشخص‌شده.</p>
      </div>

      <!-- Live Demo: Interactive Playgound -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2">۱. پیش‌نمایش زنده تعاملی (Interactive Playground)</h3>
        <p class="text-xs text-slate-400 mb-6">با جابه‌جایی اسلایدر زیر، مقدار عقربه و رنگ بخش‌ها درجا بر اساس آستانه‌های رنگی تعریف‌شده تغییر می‌کنند.</p>
        
        <div class="flex flex-col items-center justify-center py-6">
          <div class="w-full max-w-[260px] h-[190px]">
            <zen-gauge 
              [attr.value]="liveValue" 
              min="0" 
              max="100" 
              label="امتیاز کیفیت سیستم" 
              suffix="٪" 
              [attr.thresholds]="thresholdsJson"
              animate>
            </zen-gauge>
          </div>

          <div class="w-full max-w-xs mt-6 space-y-3">
            <div class="flex justify-between text-xs text-slate-400">
              <span class="font-mono">۱۰۰٪</span>
              <span class="font-sans font-medium text-slate-300">مقدار جاری: {{ liveValue }}٪</span>
              <span class="font-mono">۰٪</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              [value]="liveValue" 
              (input)="updateLiveValue($event)" 
              class="w-full h-1.5 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 outline-none" />
          </div>
        </div>
      </div>

      <!-- Live Demo: Variations -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <!-- Colored Thresholds Card -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
          <h3 class="text-base font-semibold text-slate-200 mb-1">۲. رنگ ثابت سفارشی (Custom Solid Color)</h3>
          <p class="text-xs text-slate-400 mb-6">استفاده ساده از یک رنگ ثابت بدون تعریف لایه‌ها و آستانه‌های مختلف.</p>
          
          <div class="flex flex-col items-center">
            <div class="w-full max-w-[200px] h-[150px]">
              <zen-gauge 
                value="45" 
                min="0" 
                max="60" 
                label="زمان باقی‌مانده (دقیقه)" 
                [attr.thresholds]="timeThresholdsJson"
                animate>
              </zen-gauge>
            </div>
          </div>
        </div>

        <!-- Metric Speed gauge -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
          <h3 class="text-base font-semibold text-slate-200 mb-1">۳. مقیاس‌های بزرگ با پیشوند (Large Scales with Prefix)</h3>
          <p class="text-xs text-slate-400 mb-6">نمایش واحدها و علائم دلخواه به صورت پیشوند یا پسوند در مرکز عقربه.</p>
          
          <div class="flex flex-col items-center">
            <div class="w-full max-w-[200px] h-[150px]">
              <zen-gauge 
                value="1420" 
                min="500" 
                max="2000" 
                label="فرکانس پردازنده" 
                prefix="+"
                suffix=" MHz" 
                [attr.thresholds]="freqThresholdsJson"
                animate>
              </zen-gauge>
            </div>
          </div>
        </div>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی نمودار عقربه‌دار (HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-6 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیکربندی آستانه‌های رنگی تعاملی (TS/JS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <!-- Attributes Table -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 mt-6">
        <h3 class="text-base font-semibold text-slate-250 mb-3 text-right">ویژگی‌ها و صفت‌ها (Attributes)</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs">
                <th class="pb-2 font-semibold">صفت</th>
                <th class="pb-2 font-semibold">توضیحات</th>
                <th class="pb-2 font-semibold">مقدار پیش‌فرض</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">value</td>
                <td class="py-2.5">مقدار عددی جاری جهت نمایش انحراف عقربه.</td>
                <td class="py-2.5 text-xs">0</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">min</td>
                <td class="py-2.5">حداقل مقدار انتهای چپ بدنه مدرج نمودار.</td>
                <td class="py-2.5 text-xs">0</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">max</td>
                <td class="py-2.5">حداکثر مقدار انتهای راست بدنه مدرج نمودار.</td>
                <td class="py-2.5 text-xs">100</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">label</td>
                <td class="py-2.5">عنوان فارسی توضیحی در زیر مقدار عددی مرکزی.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">prefix</td>
                <td class="py-2.5">پیشوندی که قبل از عدد مرکز عقربه به زنجیره الحاق می‌شود.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">suffix</td>
                <td class="py-2.5">پسوند نمایش واحدها در بلاک مرکزی (مانند درصد یا واحد مالی).</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">thresholds</td>
                <td class="py-2.5">آرایه‌ای با قالب معتبر JSON شامل مقادیر آستانه و کدهای هگز رنگی مربوطه.</td>
                <td class="py-2.5 text-xs">[]</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">animate</td>
                <td class="py-2.5">فعال‌سازی افکت چرخشی نرم ترند شدن عقربه در هاور یا لود اولیه.</td>
                <td class="py-2.5 text-xs">غیر فعال</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="نمودار SVG عقربه‌ای بدون وابستگی به Canvas/Window در SSR ایمن بوده و انیمیشن حرکتی در کلاینت اجرا می‌شود."
        a11yNote="مقدار جاری، حداقل، حداکثر و برچسب شاخص با صفت‌های متنی خوانا برای صفحه‌خوان‌ها در بدنه SVG منعکس می‌شوند."
        edgeNote="اگر value خارج از بازه [min, max] باشد، عقربه به صورت ایمن در لبه بازه (clamp) محدود می‌ماند تا از چرخش خطا جلوگیری شود."
      />
    </div>
  `
})
export class ZenGaugeDoc {
  liveValue = 78;

  thresholds = [
    { value: 33, color: '#ef4444' }, // قرمز ملایم
    { value: 66, color: '#f59e0b' }, // نارنجی/زرد
    { value: 100, color: '#10b981' } // سبز زنده
  ];
  thresholdsJson = JSON.stringify(this.thresholds);

  timeThresholds = [
    { value: 60, color: '#6366f1' } // ایندیگو ثابت
  ];
  timeThresholdsJson = JSON.stringify(this.timeThresholds);

  freqThresholds = [
    { value: 1000, color: '#3b82f6' }, // آبی
    { value: 2000, color: '#ec4899' }  // صورتی کریستالی
  ];
  freqThresholdsJson = JSON.stringify(this.freqThresholds);

  htmlExample = `
<!-- نمودار عقربه‌دار با آستانه‌های رنگی متغیر -->
<zen-gauge
  value="78"
  min="0"
  max="100"
  label="امتیاز کیفیت سیستم"
  suffix="٪"
  thresholds='[
    {"value": 33, "color": "#ef4444"},
    {"value": 66, "color": "#f59e0b"},
    {"value": 100, "color": "#10b981"}
  ]'
  animate>
</zen-gauge>
`;

  tsExample = `
interface ZenGaugeElement extends HTMLElement {
  value: number;
  thresholds: Array<{ value: number; color: string }>;
}

// تعریف آستانه‌های رنگی و مقدار برای تعامل داینامیک
const gauge = document.querySelector('zen-gauge') as ZenGaugeElement | null;

if (gauge) {
  gauge.value = 78;
  gauge.thresholds = [
    { value: 33, color: '#ef4444' },
    { value: 66, color: '#f59e0b' },
    { value: 100, color: '#10b981' }
  ];
}
`;

  updateLiveValue(event: Event) {
    const target = event.target as HTMLInputElement;
    this.liveValue = parseInt(target.value, 10);
  }
}
