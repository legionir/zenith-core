import { Component, CUSTOM_ELEMENTS_SCHEMA, AfterViewInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

interface ZenSparklineElement extends HTMLElement {
  data: number[];
}

@Component({
  selector: 'app-zen-sparkline-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">نمودار کوچک (Sparkline)</h1>
        <p class="text-slate-400">یک کامپوننت فوق‌العاده کوچک و کارآمد (Sparkline) برای نشان دادن الگوها، روند تغییرات و ترندهای آماری بدون اشغال فضا در کارت‌های کارنامه یا آماری پروژه.</p>
      </div>

      <!-- Live Demo inside mini cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
        
        <!-- Area Sparkline Card -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div>
            <div class="text-xs text-slate-400">درآمد حاصله از تبلیغات</div>
            <div class="text-xl font-bold font-mono text-slate-100 mt-1">۴۵,۲۰۰,۰۰۰ ریال</div>
          </div>
          <div class="w-full h-[60px] mt-4">
            <zen-sparkline 
              id="sparkline-area"
              type="area" 
              color="#10b981" 
              height="55"
              animate>
            </zen-sparkline>
          </div>
        </div>

        <!-- Line Sparkline Card -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div>
            <div class="text-xs text-slate-400">تعداد کدهای تخفیف مصرف‌شده</div>
            <div class="text-xl font-bold font-mono text-slate-100 mt-1">۱,۲۸۴ عدد</div>
          </div>
          <div class="w-full h-[60px] mt-4">
            <zen-sparkline 
              id="sparkline-line"
              type="line" 
              color="#6366f1" 
              height="55"
              animate>
            </zen-sparkline>
          </div>
        </div>

        <!-- Bar Sparkline Card -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div>
            <div class="text-xs text-slate-400">نرخ لغو بلیت‌های پروازی</div>
            <div class="text-xl font-bold font-mono text-slate-100 mt-1">۳.۴٪ درصد</div>
          </div>
          <div class="w-full h-[60px] mt-4">
            <zen-sparkline 
              id="sparkline-bar"
              type="bar" 
              color="#ef4444" 
              height="55"
              animate>
            </zen-sparkline>
          </div>
        </div>

      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی لایه ساختار مینی-نمودار (HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-6 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">تزریق داده آرایه‌ای عددی (JS/TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <!-- Attributes Table -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 mt-6">
        <h3 class="text-base font-semibold text-slate-250 mb-3 text-right">ویژگی‌ها و صفت‌ها (Attributes)</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs">
                <th class="pb-2 font-semibold">صفت / خصیصه</th>
                <th class="pb-2 font-semibold">توضیحات</th>
                <th class="pb-2 font-semibold">مقدار پیش‌فرض</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">data</td>
                <td class="py-2.5">رشته آرایه معتبر JSON عددی (پاس داده شده از المان HTML).</td>
                <td class="py-2.5 text-xs">[]</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">type</td>
                <td class="py-2.5">حالت طرح نمایشی مینی: "area" | "line" | "bar"</td>
                <td class="py-2.5 text-xs">"area"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">color</td>
                <td class="py-2.5">کد رنگ اصلی خطوط و ساحت نمودار کوچک به فرم HEX ، RGB یا لایه‌ای.</td>
                <td class="py-2.5 text-xs">"#22c55e"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">height</td>
                <td class="py-2.5">ارتفاع پیکسل‌های کادر درگاهی نمودار سبک.</td>
                <td class="py-2.5 text-xs">"40"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">animate</td>
                <td class="py-2.5">سازماندهی افکت لغزشی رسم انیمیشن در هنگام لود شدن صفحه.</td>
                <td class="py-2.5 text-xs">غیر فعال</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="اسپارک‌لاین در زمان SSR با ابعاد پایه رندر شده و رسم برداری SVG در سمت مرورگر تکمیل می‌شود."
        a11yNote="برای استفاده کنار کارت‌های آماری، عنوان و مقدار متنی را به صورت مستقل کنار نمودار قرار دهید تا صفحه‌خوان‌ها خلاصه را بخوانند."
        edgeNote="اگر آرایه data خالی باشد یا تمامی مقادیر آن برابر باشند، کامپوننت بدون تقسیم بر صفر خط افقی خنثی نمایش می‌دهد."
      />
    </div>
  `
})
export class ZenSparklineDoc implements AfterViewInit {
  htmlExample = `
<!-- مینی نمودار خطی تاشوی منطقه -->
<zen-sparkline
  id="ads-stat"
  type="area"
  color="#10b981"
  height="40"
  animate>
</zen-sparkline>
`;

  tsExample = `
interface ZenSparklineElement extends HTMLElement {
  data: number[];
}

const spark = document.getElementById('ads-stat') as ZenSparklineElement | null;

// تزریق سری عددی
if (spark) {
  spark.data = [120, 145, 132, 168, 155, 190, 175, 220];
}
`;

  ngAfterViewInit() {
    if (typeof document === 'undefined') return;
    // 1. Area Sparkline
    const sparkArea = document.getElementById('sparkline-area') as ZenSparklineElement | null;
    if (sparkArea) {
      sparkArea.data = [42, 51, 39, 65, 59, 71, 64, 85, 80, 95];
    }

    // 2. Line Sparkline
    const sparkLine = document.getElementById('sparkline-line') as ZenSparklineElement | null;
    if (sparkLine) {
      sparkLine.data = [10, 18, 14, 25, 29, 21, 35, 20, 31, 45];
    }

    // 3. Bar Sparkline
    const sparkBar = document.getElementById('sparkline-bar') as ZenSparklineElement | null;
    if (sparkBar) {
      sparkBar.data = [5, 8, 12, 18, 11, 6, 9, 14, 19, 15, 22, 17];
    }
  }
}
