import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-lazy-img-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">تصویر با بارگذاری تنبل (Lazy Image)</h1>
        <p class="text-slate-400">یک کامپوننت هوشمند برای نمایش تصاویر با قابلیت بارگذاری تنبل (lazy loading)، افکت بلور تا زمان لود کامل، مدیریت خطای لود و زوم لایت‌باکس پیشرفته.</p>
      </div>

      <!-- Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-4 text-right">طرح‌های مختلف تصویر تنبل</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 py-4">
          <!-- 1. Normal Lazy with placeholder -->
          <div class="bg-[#18181b]/60 border border-[#27272A]/50 rounded-2xl p-4 flex flex-col items-center">
            <span class="text-xs font-semibold text-slate-400 mb-3 self-start">۱. تصویر ساده به همراه افکت بلور</span>
            <div class="w-full h-48 rounded-xl overflow-hidden shadow-md">
              <zen-lazy-img 
                src="https://picsum.photos/seed/tech/600/400" 
                placeholder="https://picsum.photos/seed/tech/30/20" 
                alt="تصویر تکنولوژی"
                width="100%"
                height="100%">
              </zen-lazy-img>
            </div>
            <p class="text-[11px] text-slate-500 mt-2 text-center">تصویر اصلی با کیفیت با لود تدریجی روی نسخه کم کیفیت ظاهر می‌شود.</p>
          </div>

          <!-- 2. Lazy Img with Zoom-lightbox -->
          <div class="bg-[#18181b]/60 border border-[#27272A]/50 rounded-2xl p-4 flex flex-col items-center">
            <span class="text-xs font-semibold text-slate-400 mb-3 self-start">۲. تصویر پیشرفته با قابلیت زوم (لایت‌باکس)</span>
            <div class="w-full h-48 rounded-xl overflow-hidden shadow-md">
              <zen-lazy-img 
                src="https://picsum.photos/seed/architecture/600/400" 
                placeholder="https://picsum.photos/seed/architecture/30/20" 
                alt="نمای معماری کلاسیک"
                width="100%"
                height="100%"
                zen-zoom>
              </zen-lazy-img>
            </div>
            <p class="text-[11px] text-slate-500 mt-2 text-center">روی تصویر بالا کلیک کنید تا لایت‌باکس مدرن زوم باز شود.</p>
          </div>

          <!-- 3. Invalid source handling -->
          <div class="bg-[#18181b]/60 border border-[#27272A]/50 rounded-2xl p-4 flex flex-col items-center">
            <span class="text-xs font-semibold text-slate-400 mb-3 self-start">۳. مدیریت خودکار فایل یا آدرس خراب</span>
            <div class="w-full h-48 rounded-xl overflow-hidden shadow-md">
              <zen-lazy-img 
                src="https://invalid-domain-name-example.com/broken-image.jpg" 
                alt="تصویر خراب"
                width="100%"
                height="100%">
              </zen-lazy-img>
            </div>
            <p class="text-[11px] text-slate-500 mt-2 text-center">هنگام خطا در اتصال یا مخدوش بودن فایل، المان خطا نمایان خواهد شد.</p>
          </div>
        </div>
      </div>

      <!-- Docs Code -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کده نمونه استفاده از تصویر تنبل</h3>
        <zen-code-block language="html" [code]="lazyImgExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">تصویر با افکت زوم (لایت‌باکس)</h3>
        <zen-code-block language="html" [code]="lazyImgZoomExample"></zen-code-block>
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
                <td class="py-2.5">آدرس اینترنتی یا مسیر فایل تصویر اصلی با وضوح بالا.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">placeholder</td>
                <td class="py-2.5">آدرس تصویر حجم فوق‌العاده پایین (یا بلور شده) جهت نمایش سریع اولیه.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">alt</td>
                <td class="py-2.5">متن جایگزین تصویر جهت بهبود سئو و دسترسی‌پذیری معلولین.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">width</td>
                <td class="py-2.5">عرض تصویر بر حسب پیکسل یا درصد (مثلا 300 یا 100%).</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">height</td>
                <td class="py-2.5">ارتفاع تصویر بر حسب پیکسل یا درصد (مثلا 300 یا 100%).</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">zen-zoom</td>
                <td class="py-2.5">یک صفت بولین که کلید زوم لایت‌باکس تمام صفحه را هنگام کلیک روشن می‌کند.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenLazyImgDoc {
  lazyImgExample = `
<!-- تصویر تنبل همراه با آدرس پیش‌نمایش بلور -->
<zen-lazy-img 
  src="https://picsum.photos/seed/tech/600/400" 
  placeholder="https://picsum.photos/seed/tech/30/20" 
  alt="محصول جدید"
  width="100%"
  height="300px">
</zen-lazy-img>
`;

  lazyImgZoomExample = `
<!-- تصویر تنبل همراه با قابلیت کلیک زوم و لایت باکس تمام صفحه -->
<zen-lazy-img 
  src="https://picsum.photos/seed/architecture/600/400" 
  placeholder="https://picsum.photos/seed/architecture/30/20" 
  alt="تصویر معماری ساختمانی"
  zen-zoom>
</zen-lazy-img>
`;
}
