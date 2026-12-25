import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-pdf-viewer-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">نمایشگر فایل‌های پی‌دی‌اف (PDF Viewer)</h1>
        <p class="text-slate-400">یک جعبه ابزار و نمایشگر پی‌دی‌اف پیشرفته که فایل‌های PDF را جاسازی و با ابزارهای کاستوم هدایتگر همگام می‌کند و از همه مهم‌تر یک لایه واترمارک فوق امنیتی تکرارشونده و نامرئی روی داکیومنت پیاده‌سازی می‌کند تا از کپی غیرمجاز یا اسکرین‌شات جلوگیری شود.</p>
      </div>

      <!-- Live Demo Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">پیش‌نمایش آنلاین پی‌دی‌اف با واترمارک محرمانه</h3>
        <p class="text-xs text-slate-500 mb-6 text-right">یک فایل PDF زنده به همراه نوار ابزار تمام‌سفارشی کنترل صفحات، چاپ مستقیم، زوم، دریافت کپی و یک لایه هوشمند واترمارک تکرارشونده تیره روی سند.</p>

        <div class="w-full max-w-3xl mx-auto rounded-2xl shadow-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-white/5">
          <zen-pdf-viewer 
            src="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" 
            height="500px"
            toolbar 
            search 
            zoom 
            download 
            print
            zen-watermark 
            zen-watermark-text="محرمانه - زنیث">
          </zen-pdf-viewer>
        </div>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کارت اعلامی جاسازی واتر مارک PDF (HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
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
                <td class="py-2.5 font-mono text-xs text-indigo-400">src</td>
                <td class="py-2.5">آدرس مستقیم اینترنتی یا پوشه نسبی فایلی که فرمت پی‌دی‌اف .pdf را در بر دارد.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">height</td>
                <td class="py-2.5">ارتفاع ثابت کادر نمایش پی‌دی‌اف بر حسب پیکسل (مثال: 600px یا 800px).</td>
                <td class="py-2.5 text-xs">"600px"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">toolbar</td>
                <td class="py-2.5">یک صفت بولین که نوار بالایی هدایتگر سفارشی با نمایشگر نام فایل و صفحه جاری را به سند ملحق می‌کند.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">search</td>
                <td class="py-2.5">فعال کردن جعبه فیلتر هدر برای شبیه‌سازی یا هندل کردن جستجوهای کاربر در متن سند.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">zoom</td>
                <td class="py-2.5">فراهم کردن دکمه‌های بزرگنمایی و کوچک‌نمایی و نمایش درصد جاری در تولبار بالا.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">download</td>
                <td class="py-2.5">دریافت مستقیم و دانلود فایل پی‌دی‌اف باز شده با گشودن پیوند در پنجره‌ای جدید.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">print</td>
                <td class="py-2.5">چاپ مستقیم فایل با صدا زدن پرینت بومی مرورگر از داخل فریم ایمبد شده.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">zen-watermark</td>
                <td class="py-2.5">فعال کردن لایه امنیتی پوشاننده کل کادر نمای فایل با واترمارکهای محافظ.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">zen-watermark-text</td>
                <td class="py-2.5">متن تکرارشونده و کج موری برای واترمارکهای پوشاننده (مثال: محرمانه - کپی ممنوع).</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">zen-watermark-image</td>
                <td class="py-2.5">مسیر فایل تصویری آرم یا لوگوی سازمانی برای ایجاد الگوهای زیبای واترمارک بک‌گراند.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">zen-watermark-repeat</td>
                <td class="py-2.5">برقراری تکرار چندباره الگو به صورت ماتریسی در تمام ابعاد سند گشوده شده (آرگومان: "true" یا "false").</td>
                <td class="py-2.5 text-xs">"true"</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenPdfViewerDoc {
  htmlExample = `
<!-- نمایشگر پی‌دی‌اف فوق‌العاده امن همراه با تولبار، زوم، پرینت و واترمارک سازمانی محرمانه متنی یا لوگویی -->
<zen-pdf-viewer
  src="/assets/documents/confidential-contract.pdf"
  height="750px"
  toolbar
  search
  zoom
  download
  print
  zen-watermark
  zen-watermark-text="قرارداد غیرقابل انتشار — زنیث ۲۰۲۶"
  zen-watermark-repeat="true">
</zen-pdf-viewer>
`;
}
