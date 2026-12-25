import { Component, AfterViewInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-image-gallery-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">گالری تصاویر (Image Gallery)</h1>
        <p class="text-slate-400">یک آلبوم و گالری تصاویر مدرن و تعاملی با کنترل تعداد ستون‌های پاسخ‌گو در نمایشگرها، پشتیبانی از لایت‌باکس تمام صفحه، زوم لمسی/موس، ناوبری کیبورد و دانلود عکس.</p>
      </div>

      <!-- Live Demo Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">پیش‌نمایش تعاملی گالری زنیث</h3>
        <p class="text-xs text-slate-500 mb-6 text-right">روی هریک از عکس‌ها کلیک کنید تا لایت باکس باز شده و امکان پیمایش، زوم و دانلود را امتحان نمایید.</p>

        <!-- Static declaration configured dynamically below -->
        <zen-image-gallery 
          id="demo-product-gallery" 
          columns="3" 
          lightbox 
          zoom 
          download>
        </zen-image-gallery>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه اعلامی (HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <!-- Docs Code - TS -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه برنامه‌نویسی (TypeScript)</h3>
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
                <td class="py-2.5 font-mono text-xs text-indigo-400">columns</td>
                <td class="py-2.5">تعداد ستون‌های گالری در عریض‌ترین حالت (۱ تا ۴ ستون را به صورت پاسخگو سازماندهی می‌کند).</td>
                <td class="py-2.5 text-xs">3</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">lightbox</td>
                <td class="py-2.5">فعال کردن مدال لایت باکس تمام‌صفحه تیره به همراه انیمیشن ورود و زوم مایل هنگام کلیک بر روی عکس‌ها.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">zoom</td>
                <td class="py-2.5">در صورت تنظیم، کلیک مجدد روی عکس باز شده در لایت باکس، افکت زوم بزرگنمایی ۱۵۰٪ را روشن می‌کند.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">download</td>
                <td class="py-2.5">اضافه کردن دکمه و کلید دریافت فایل مستقیم تصویر در لایت باکس و هاور کارت‌ها.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenImageGalleryDoc implements AfterViewInit {
  htmlExample = `
<!-- تعریف گالری با قابلیت‌های کامل لایت‌باکس و دانلود -->
<zen-image-gallery
  id="product-gallery"
  columns="3"
  lightbox
  zoom
  download>
</zen-image-gallery>
`;

  tsExample = `
import { AfterViewInit, Component } from '@angular/core';

interface ZenImageGalleryElement extends HTMLElement {
  images: Array<{ src: string; thumbnail?: string; alt?: string }>;
}

@Component({ selector: 'app-gallery-demo', standalone: true, template: '<zen-image-gallery id="product-gallery"></zen-image-gallery>' })
export class MyComponent implements AfterViewInit {
  ngAfterViewInit(): void {
    if (typeof document === 'undefined') return;
    const gallery = document.getElementById('product-gallery') as ZenImageGalleryElement | null;
    if (gallery) {
      gallery.images = [
        { src: 'https://picsum.photos/id/10/800/600', thumbnail: 'https://picsum.photos/id/10/300/300', alt: 'نمای جنگل پاییزی' },
        { src: 'https://picsum.photos/id/20/800/600', thumbnail: 'https://picsum.photos/id/20/300/300', alt: 'غروب کوهستان سرسبز' },
        { src: 'https://picsum.photos/id/30/800/600', thumbnail: 'https://picsum.photos/id/30/300/300', alt: 'کار پشت لپ‌تاپ' }
      ];
    }
  }
}
`;

  ngAfterViewInit() {
    if (typeof document === 'undefined') return;
    setTimeout(() => {
      if (typeof document === 'undefined') return;
      const gallery = document.getElementById('demo-product-gallery') as HTMLElement & { images: Record<string, string>[] };
      if (gallery) {
        gallery.images = [
          { src: 'https://picsum.photos/seed/gallery1/1200/900', thumbnail: 'https://picsum.photos/seed/gallery1/400/400', alt: 'طلوع خورشید مابین دره‌ها' },
          { src: 'https://picsum.photos/seed/gallery2/1200/900', thumbnail: 'https://picsum.photos/seed/gallery2/400/400', alt: 'سازه‌های معماری ارگانیک قرن ۲۱' },
          { src: 'https://picsum.photos/seed/gallery3/1200/900', thumbnail: 'https://picsum.photos/seed/gallery3/400/400', alt: 'قهوه داغ همراه با موکاپ ایده پردازی' },
          { src: 'https://picsum.photos/seed/gallery4/1200/900', thumbnail: 'https://picsum.photos/seed/gallery4/400/400', alt: 'برگ‌های کوچک مرطوب پاییزی' },
          { src: 'https://picsum.photos/seed/gallery5/1200/900', thumbnail: 'https://picsum.photos/seed/gallery5/400/400', alt: 'نورهای رنگی نئون شهری در شب' },
          { src: 'https://picsum.photos/seed/gallery6/1200/900', thumbnail: 'https://picsum.photos/seed/gallery6/400/400', alt: 'امواج خروشان و کف آلود اقیانوس آرام' }
        ];
      }
    }, 100);
  }
}
