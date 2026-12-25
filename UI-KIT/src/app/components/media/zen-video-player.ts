import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-video-player-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">پخش‌کننده ویدیو (Video Player)</h1>
        <p class="text-slate-400">یک پخش‌کننده ویدیویی بسیار لوکس و کاستومایز شده با حذف کنترل‌های پیش‌فرض مرورگر، کنترل‌های سفارشی تیره/روشن، شتاب‌دهنده‌های سرعت، تصویر پوستر زیبا، تصویر در تصویر (PiP) و تمام‌صفحه هوشمند.</p>
      </div>

      <!-- Live Demo Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">پخش‌کننده ویدیویی کاستوم و بومی</h3>
        <p class="text-xs text-slate-500 mb-6 text-right">کنترل‌های پایین ویدیو از جمله سرعت پخش، تصویر-در-تصویر، اسلایدر صدا و پروگرس‌بار کاملاً سفارشی طراحی شده‌اند.</p>

        <!-- Dynamic video player demo using custom component -->
        <div class="w-full max-w-2xl mx-auto rounded-2xl shadow-xl overflow-hidden bg-black/60 border border-[#27272A]/50">
          <zen-video-player 
            src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4" 
            poster="https://picsum.photos/seed/videocards/800/450"
            quality-selector 
            speed-selector 
            pip 
            fullscreen>
          </zen-video-player>
        </div>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کارت اعلامی پخش ویدیو (HTML)</h3>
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
                <td class="py-2.5">آدرس کامل اینترنتی یا مسیر مستقیم فایل ویدیویی MP4 / WebM برای بارگذاری پویا.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">poster</td>
                <td class="py-2.5">آدرس کاور یا پوستر اولیه ویدیو که قبل از زدن دکمه پخش نمایش داده می‌شود.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">subtitles</td>
                <td class="py-2.5">مسیر فایل زیرنویس استاندارد .VTT جهت هماهنگ‌سازی و بارگذاری زیرنویس‌های فارسی/انگلیسی.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">quality-selector</td>
                <td class="py-2.5">یک ویژگی بولین برای افزودن سوئیچر و نمایشگر کیفیت ویدیوها در نوار ابزار.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">speed-selector</td>
                <td class="py-2.5">فعال کردن منوی سرعت پخش شتاب‌دار و آهسته (شامل: ۰.۵x، ۱.۰x، ۱.۵x، ۲.۰x).</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">pip</td>
                <td class="py-2.5">فعال کردن دکمه کوچک پنجره متحرک شناور (Picture-in-Picture) خارج از صفحه.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">fullscreen</td>
                <td class="py-2.5">نمایش دکمه تمام‌صفحه (Fullscreen) کاستومایز شده بر مبنای Fullscreen browser API.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenVideoPlayerDoc {
  htmlExample = `
<!-- پخش‌کننده ویدیویی لوکس با زیرنویس و تنظیمات سرعت پخش و تصویر در تصویر -->
<zen-video-player
  src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  poster="https://picsum.photos/seed/myvideo/800/450"
  subtitles="/subtitles/fa.vtt"
  quality-selector
  speed-selector
  pip
  fullscreen>
</zen-video-player>
`;
}
