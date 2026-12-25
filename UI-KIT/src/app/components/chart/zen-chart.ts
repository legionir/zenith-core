import { Component, CUSTOM_ELEMENTS_SCHEMA, AfterViewInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

interface ZenChartElement extends HTMLElement {
  data: unknown;
  options: unknown;
}

@Component({
  selector: 'app-zen-chart-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">نمودارهای پیشرفته (Chart)</h1>
        <p class="text-slate-400">یک کامپوننت نمودار سبک، قدرتمند و صفر وابستگی با استفاده از گرافیک‌های برداری SVG. پشتیبانی از سه حالت خطی (Line)، ستونی/میله‌ای (Bar) و دایره‌ای/دوناتی (Pie/Donut) با سیستم‌های هوشمند تعاملی فارسی‌سازی‌شده.</p>
      </div>

      <!-- Live Demo: Line Chart -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">۱. نمودار خطی (Interactive Line Chart)</h3>
        <p class="text-xs text-slate-400 mb-6 text-right">دارای شبکه راهنما، پشتیبانی از چند سری داده به صورت همزمان، خطوط مماس پاسخگو به هاور و کارت راهنمای هوشمند شناور.</p>
        
        <div class="w-full">
          <zen-chart 
            id="line-chart-demo" 
            type="line" 
            height="300"
            animate
            rtl>
          </zen-chart>
        </div>
      </div>

      <!-- Live Demo: Bar Chart -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
          <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">۲. نمودار ستونی انباشته (Stacked Bar Chart)</h3>
          <p class="text-xs text-slate-400 mb-6 text-right">داده‌ها به صورت تجمیعی و لایه‌به‌لایه روی هم انباشته می‌شوند.</p>
          
          <div>
            <zen-chart 
              id="bar-chart-demo" 
              type="bar" 
              height="250"
              stacked
              animate
              rtl>
            </zen-chart>
          </div>
        </div>

        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
          <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">۳. نمودار عقربه‌ای دونات (Pie / Donut Chart)</h3>
          <p class="text-xs text-slate-400 mb-6 text-right">تقسیم‌بندی‌های دایره‌ای با امکان تنظیم ضخامت داخلی و هاله اطلاعات شناور.</p>
          
          <div>
            <zen-chart 
              id="donut-chart-demo" 
              type="pie" 
              height="250"
              donut
              legend
              rtl>
            </zen-chart>
          </div>
        </div>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی نمودار (HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-6 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">تزریق داده و پیکربندی قالب‌ها (TS/JS)</h3>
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
                <td class="py-2.5 font-mono text-xs text-indigo-400">type</td>
                <td class="py-2.5">نوع نمودار نمایشی: "line" | "bar" | "pie"</td>
                <td class="py-2.5 text-xs">"line"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">height</td>
                <td class="py-2.5">ارتفاع پیکسل‌های کادر نمودار بر اساس مقدار عددی خام.</td>
                <td class="py-2.5 text-xs">"300"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">rtl</td>
                <td class="py-2.5">زنجیره معکوس‌سازی ترتیب محور X بر مبنای جهت فارسی و عربی.</td>
                <td class="py-2.5 text-xs">غیر فعال</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">theme</td>
                <td class="py-2.5">پوسته رنگی متون و خطوط جدول: "auto" | "light" | "dark"</td>
                <td class="py-2.5 text-xs">"auto"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">animate</td>
                <td class="py-2.5">فعال‌سازی افکت‌های انیمیشن رسم خط یا ساخت ستون‌ها در تاشوی اولیه.</td>
                <td class="py-2.5 text-xs">غیر فعال</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">stacked</td>
                <td class="py-2.5">در نمودار میله‌ای بار، ستون‌ها را به جای هم‌ردیف روی همدیگر سوار می‌کند.</td>
                <td class="py-2.5 text-xs">غیر فعال</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">donut</td>
                <td class="py-2.5">آیا لایه وسط دایره پاکسازی شود و ظاهر توری دوناتی به خود بگیرد.</td>
                <td class="py-2.5 text-xs">غیر فعال</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenChartDoc implements AfterViewInit {
  htmlExample = `
<!-- لایه توکار گرافیک خطی -->
<zen-chart
  id="revenue-chart"
  type="line"
  height="300"
  animate
  rtl>
</zen-chart>
`;

  tsExample = `
interface ZenChartElement extends HTMLElement {
  data: { labels: string[]; datasets: Array<{ label: string; data: number[]; color?: string }> };
  options: { yAxis?: { format?: (v: number) => string }; tooltip?: { format?: (v: number) => string } };
}

const chart = document.getElementById('revenue-chart') as ZenChartElement | null;

if (chart) {
  // ساختار داده ورودی
  chart.data = {
    labels: ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور'],
    datasets: [
      {
        label: 'پیش‌بینی عملکرد',
        data: [4200000, 5100000, 4800000, 6200000, 5900000, 7100000],
        color: '#6366f1'
      }
    ]
  };

  // قالب‌بندی اعداد و راهنما
  chart.options = {
    yAxis: { format: (v: number) => \`\${(v/1000000).toFixed(1)}M\` },
    tooltip: { format: (v: number) => \`\${v.toLocaleString('fa-IR')} تومان\` }
  };
}
`;

  ngAfterViewInit() {
    if (typeof document === 'undefined') return;
    // 1. Line Chart Initialization
    const lineChart = document.getElementById('line-chart-demo') as ZenChartElement | null;
    if (lineChart) {
      lineChart.data = {
        labels: ['شنبه', 'یکشنبه', 'دوشنبه', 'سه شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'],
        datasets: [
          {
            label: 'فروش ۱۴۰۳',
            data: [4200000, 5100000, 3900000, 6500000, 5900000, 7100050, 6400000],
            color: '#6366f1'
          },
          {
            label: 'فروش ۱۴۰۲',
            data: [3100000, 4200000, 4800000, 3900000, 4100000, 5800000, 5100000],
            color: '#10b981',
            dashed: true
          }
        ]
      };
      lineChart.options = {
        yAxis: { format: (v: number) => `${(v / 1000000).toFixed(1)} میلیون` },
        tooltip: { format: (v: number) => `${v.toLocaleString('fa-IR')} تومان` }
      };
    }

    // 2. Stacked Bar Chart
    const barChart = document.getElementById('bar-chart-demo') as ZenChartElement | null;
    if (barChart) {
      barChart.data = {
        labels: ['قشم', 'کیش', 'مشهد', 'تهران', 'اصفهان'],
        datasets: [
          {
            label: 'خدمات گردشگری',
            data: [15, 30, 20, 45, 10],
            color: '#3b82f6'
          },
          {
            label: 'بخش ترابری',
            data: [10, 25, 15, 30, 20],
            color: '#f59e0b'
          }
        ]
      };
      barChart.options = {
        yAxis: { format: (v: number) => `${v} شعبه` },
        tooltip: { format: (v: number) => `${v} کارمند خدماتی` }
      };
    }

    // 3. Donut Pie Chart
    const donutChart = document.getElementById('donut-chart-demo') as ZenChartElement | null;
    if (donutChart) {
      donutChart.data = {
        labels: ['موبایل', 'کالای خانگی', 'لوازم دیجیتال', 'اکسسوری'],
        datasets: [
          {
            label: 'دسته‌بندی‌های کالا',
            data: [40, 25, 20, 15],
            colorPalette: ['#6366f1', '#10b981', '#f59e0b', '#ef4444']
          }
        ]
      };
      donutChart.options = {
        tooltip: { format: (v: number) => `${v} هزار قلم` }
      };
    }
  }
}
