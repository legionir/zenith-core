import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

interface HeatmapItem {
  date: string;
  value: number;
}

@Component({
  selector: 'app-zen-heatmap-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">نقشه گرمایی فعالیت (Heatmap)</h1>
        <p class="text-slate-400">یک کامپوننت تقویمی نقشه گرمایی سبک و قدرتمند مشابه تم گیت‌هاب (Contribution Graph)، برای ردگیری عملکردها، ترددها، گزارش کارهای روزانه و میزان مشارکت کاربران. پشتیبانی کامل از چینش راست‌به‌چپ (RTL) فارسی، همگام‌ساز زمان و کارت راهنمای هاور هوشمند.</p>
      </div>

      <!-- Live Demo: RTL Persian Heatmap -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-1">۱. نقشه مشارکت سالانه فارسی (RTL Year Heatmap)</h3>
        <p class="text-xs text-slate-400 mb-6">آرایش راست‌به‌چپ با شروع تقویمی روزهای هفته از «شنبه» تا «جمعه» و نمایش ماه‌های شمسی/میلادی به فرم محلی.</p>
        
        <div class="w-full">
          <zen-heatmap 
            id="heatmap-fa" 
            weeks="53" 
            locale="fa" 
            color="#10b981" 
            tooltip 
            [data]="persianActivityData">
          </zen-heatmap>
        </div>
      </div>

      <!-- Live Demo: LTR English Heatmap -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-1">۲. نقشه گرمایی پروژه‌ای انگلیسی (LTR Project Heatmap)</h3>
        <p class="text-xs text-slate-400 mb-6 font-sans">بازه فشرده ۲۶ هفته (۶ ماه)، جهت‌گیری چپ‌به‌راست (شروع هفته از یکشنبه)، رنگ‌بندی تم ارغوانی/بنفش ملایم.</p>
        
        <div class="w-full">
          <zen-heatmap 
            id="heatmap-en" 
            weeks="26" 
            locale="en" 
            color="#6366f1" 
            tooltip 
            [data]="gregorianActivityData">
          </zen-heatmap>
        </div>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی نمودار نقشه گرمایی (HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-6 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">تولید داده‌های دوره‌ای پویا (JS/TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <!-- Attributes Table -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 mt-6">
        <h3 class="text-base font-semibold text-slate-250 mb-3 text-right">ویژگی‌ها و صفت‌ها (Attributes)</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs">
                <th class="pb-2 font-semibold">صفت / پراپرتی</th>
                <th class="pb-2 font-semibold">توضیحات</th>
                <th class="pb-2 font-semibold">مقدار پیش‌فرض</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">weeks</td>
                <td class="py-2.5">تعداد کل ستون‌های هفته که نقشه تقویمی به نمایش می‌کشد.</td>
                <td class="py-2.5 text-xs">52</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">locale</td>
                <td class="py-2.5">زبان و ساختار هماهنگ روزها و ماه‌ها: "fa" (راست‌به‌چپ) | "en" (چپ‌به‌راست)</td>
                <td class="py-2.5 text-xs">"fa"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">color</td>
                <td class="py-2.5">کد رنگ پایه هگز جهت تشکیل طیف‌های ۴ گانه مشارکت چگالی لایه‌ها.</td>
                <td class="py-2.5 text-xs">"#10b981"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">tooltip</td>
                <td class="py-2.5">فعال‌سازی یا غیرفعال کردن سیستم گجت بالن اطلاعات متنی در هاور سلول‌ها.</td>
                <td class="py-2.5 text-xs">غیر فعال</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">data</td>
                <td class="py-2.5">پراپرتی جاوااسکریپتی آرایه‌ای از اشیا دارای کلیدهای date و value.</td>
                <td class="py-2.5 text-xs">[]</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="کامپوننت در SSR بدنه کانتینر را رندر کرده و رندر خانه‌های تقویمی پس از مقداردهی property data در مرورگر انجام می‌شود."
        a11yNote="هر سلول نقشه گرمایی با عنوان تاریخ و مقدار شمارش برچسب‌گذاری شده و در صفحه موبایل به صورت افقی قابل اسکرول است."
        edgeNote="برای نمایش ۵۳ هفته در نمایشگرهای کوچک (375px)، کانتینر داخلی دارای اسکرول افقی ایمن بدون سرریز بدنه اصلی است."
      />
    </div>
  `
})
export class ZenHeatmapDoc implements OnInit {
  persianActivityData: HeatmapItem[] = [];
  gregorianActivityData: HeatmapItem[] = [];

  htmlExample = `
<!-- لایه نقشه تقویمی با راهنما و بالن تعاملی -->
<zen-heatmap
  id="commits-tracker"
  weeks="53"
  locale="fa"
  color="#10b981"
  tooltip>
</zen-heatmap>
`;

  tsExample = `
interface ZenHeatmapElement extends HTMLElement {
  data: Array<{ date: string; value: number }>;
}

const heatmap = document.getElementById('commits-tracker') as ZenHeatmapElement | null;

// آرایش داده‌ها به فرم تاریخ‌های میلادی و مقدار چگالی عددی
if (heatmap) {
  heatmap.data = [
    { date: "2026-01-10", value: 4 },
    { date: "2026-01-11", value: 12 },
    { date: "2026-01-12", value: 0 },
    { date: "2026-02-15", value: 7 }
  ];
}
`;

  ngOnInit() {
    this.persianActivityData = this.generateActivityData(53);
    this.gregorianActivityData = this.generateActivityData(26);
  }

  private generateActivityData(weeksCount: number): HeatmapItem[] {
    const arr: HeatmapItem[] = [];
    const today = new Date();
    const daysCount = weeksCount * 7;

    for (let i = 0; i < daysCount; i++) {
      const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const rand = Math.random();
      let val = 0;

      // Generates nice active density groups
      if (rand > 0.85) {
        val = Math.floor(Math.random() * 12) + 1;
      } else if (rand > 0.6) {
        val = Math.floor(Math.random() * 4) + 1;
      }

      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const rDay = String(d.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${rDay}`;

      arr.push({
        date: dateStr,
        value: val
      });
    }

    return arr;
  }
}
