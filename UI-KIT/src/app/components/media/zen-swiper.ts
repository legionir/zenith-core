import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-swiper-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">اسلایدر چندرسانه‌ای (Swiper)</h1>
        <p class="text-slate-400">یک کنترلر اسلایدر و کاروسل واکنش‌گرا و قدرتمند با پشتیبانی کامل از کشیدن با موس، جسچرهای لمسی موبایل، حرکت خودکار، نقاط ناوبری و حالت محو شدن فید.</p>
      </div>

      <!-- Playground 1: Banner Slider -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">۱. اسلایدر چند منظوره بنرها</h3>
        <p class="text-xs text-slate-500 mb-4 text-right">مجهز به دکمه‌های کناری، نقطه‌های پیمایش در زیر و چرخش اتوماتیک هر ۵ ثانیه.</p>

        <div class="w-full h-[280px] rounded-2xl overflow-hidden shadow-xl border border-[#27272A]/50 bg-slate-900">
          <zen-swiper pagination navigation autoplay="5000" loop class="h-full">
            <zen-swiper-item class="h-full relative">
              <img src="https://picsum.photos/seed/slide1/1200/400" alt="پیشنهاد اول" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 text-right">
                <span class="text-xs font-semibold px-2 py-1 bg-indigo-600 text-white rounded-md self-start mb-2">کمپین زمستانه</span>
                <h4 class="text-lg font-bold text-white">جشنواره باورنکردنی ابزارهای فرانت‌اند</h4>
                <p class="text-xs text-slate-300 mt-1">تخفیف‌های استثنایی روی تمام پکیج‌های توسعه وب فقط تا پایان هفته جاری.</p>
              </div>
            </zen-swiper-item>
            <zen-swiper-item class="h-full relative">
              <img src="https://picsum.photos/seed/slide2/1200/400" alt="پیشنهاد دوم" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 text-right">
                <span class="text-xs font-semibold px-2 py-1 bg-emerald-600 text-white rounded-md self-start mb-2">امکانات جدید</span>
                <h4 class="text-lg font-bold text-white">توسعه بدون مرز با استودیو Zenith</h4>
                <p class="text-xs text-slate-300 mt-1">نسخه ۲ سیستم اجزای وب زنیث با بازدهی به مراتب بالاتر بازنویسی شد.</p>
              </div>
            </zen-swiper-item>
            <zen-swiper-item class="h-full relative">
              <img src="https://picsum.photos/seed/slide3/1200/400" alt="پیشنهاد سوم" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 text-right">
                <span class="text-xs font-semibold px-2 py-1 bg-amber-600 text-white rounded-md self-start mb-2">یادگیری ماشین</span>
                <h4 class="text-lg font-bold text-white">هوش مصنوعی ادغام شده و بومی</h4>
                <p class="text-xs text-slate-300 mt-1">کنترلرهای چت هوشمند و فاکتوردهی اتوماتیک با مدل قدرتمند Gemini.</p>
              </div>
            </zen-swiper-item>
          </zen-swiper>
        </div>
      </div>

      <!-- Playground 2: Multi Card Slider -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">۲. کاروسل کارت‌های چندستونه</h3>
        <p class="text-xs text-slate-500 mb-4 text-right">نمایش دو کارت در موبایل، سه کارت در پهنای متوسط و چهار کارت در دسکتاپ به همراه فاصله (Gap) یکنواخت.</p>

        <div class="w-full py-2">
          <zen-swiper slides-per-view="1" slides-per-view-md="2" slides-per-view-lg="3" gap="16" navigation>
            <zen-swiper-item>
              <div class="bg-[#18181b] border border-[#27272A]/40 rounded-xl p-4 text-right cursor-pointer hover:border-indigo-500/40 transition-colors">
                <img src="https://picsum.photos/seed/card1/400/250" alt="کارت آموزش انگولار" referrerpolicy="no-referrer" class="w-full h-32 object-cover rounded-lg mb-3" />
                <h5 class="text-sm font-semibold text-slate-100">کارگاه جامع انگولار ۲۱</h5>
                <p class="text-[11px] text-slate-400 mt-1.5 leading-relaxed">یادگیری صفر تا صد فریمورک جدید بدون تغییرات زون‌جی‌اس و همراه با سیگنال‌ها.</p>
              </div>
            </zen-swiper-item>
            <zen-swiper-item>
              <div class="bg-[#18181b] border border-[#27272A]/40 rounded-xl p-4 text-right cursor-pointer hover:border-indigo-500/40 transition-colors">
                <img src="https://picsum.photos/seed/card2/400/250" alt="کارت متریال دیزاین ۳" referrerpolicy="no-referrer" class="w-full h-32 object-cover rounded-lg mb-3" />
                <h5 class="text-sm font-semibold text-slate-100">آشنایی با متریال دیزاین ۳</h5>
                <p class="text-[11px] text-slate-400 mt-1.5 leading-relaxed">طراحی مدرن سیستم توکن‌های رنگی و اصول جدید تجربه کاربری در وب‌اپیکیشن‌ها.</p>
              </div>
            </zen-swiper-item>
            <zen-swiper-item>
              <div class="bg-[#18181b] border border-[#27272A]/40 rounded-xl p-4 text-right cursor-pointer hover:border-indigo-500/40 transition-colors">
                <img src="https://picsum.photos/seed/card3/400/250" alt="کارت آموزش سی اس اس" referrerpolicy="no-referrer" class="w-full h-32 object-cover rounded-lg mb-3" />
                <h5 class="text-sm font-semibold text-slate-100">دوره‌های مستر کلاس سی‌اس‌اس</h5>
                <p class="text-[11px] text-slate-400 mt-1.5 leading-relaxed">ورود عمیق به فلکس‌باکس، گرید، ساختار متغیرها و استایل‌نویسی با Tailwind 4.</p>
              </div>
            </zen-swiper-item>
            <zen-swiper-item>
              <div class="bg-[#18181b] border border-[#27272A]/40 rounded-xl p-4 text-right cursor-pointer hover:border-indigo-500/40 transition-colors">
                <img src="https://picsum.photos/seed/card4/400/250" alt="کارت تایپ اسکریپت مدرن" referrerpolicy="no-referrer" class="w-full h-32 object-cover rounded-lg mb-3" />
                <h5 class="text-sm font-semibold text-slate-100">تایپ اسکریپت مدرن</h5>
                <p class="text-[11px] text-slate-400 mt-1.5 leading-relaxed">عملیات پیشرفته روی تایپ‌ها، دکوراتورها، جنریک‌ها و هماهنگی کامل با کدهای جاوااسکریپت.</p>
              </div>
            </zen-swiper-item>
          </zen-swiper>
        </div>
      </div>

      <!-- Docs Code -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کده نمونه اسلایدر بنر هوشمند</h3>
        <zen-code-block language="html" [code]="sliderExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کارت سوایپر واکنش‌گرا چند ستونه</h3>
        <zen-code-block language="html" [code]="carouselExample"></zen-code-block>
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
                <td class="py-2.5 font-mono text-xs text-indigo-400">pagination</td>
                <td class="py-2.5">نمایش دایره کوچک (نقطه پیمانه‌ای) جهت جابجایی سریع اسلایدها در پایین.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">navigation</td>
                <td class="py-2.5">فعال کردن کلیدهای بصری چپ و راست جهت حرکت پله‌ای اسلایدها.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">autoplay</td>
                <td class="py-2.5">چرخش زمانی خودکار اسلایدها برحسب میلی‌ثانیه (مثلاً 5000 جهت ۵ ثانیه).</td>
                <td class="py-2.5 text-xs">0 (غیرفعال)</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">loop</td>
                <td class="py-2.5">شروع مجدد چرخش یا حرکت پس از اتمام آخرین اسلاید مجدداً به اسلاید اول.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">effect</td>
                <td class="py-2.5">افکت انیمیشن تغییر اسلاید: slide (حرکت افقی)، fade (محو شدن تدریجی).</td>
                <td class="py-2.5 text-xs">"slide"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">slides-per-view</td>
                <td class="py-2.5">تعداد اسلایدهایی که همزمان در موبایل نمایش داده می‌شود.</td>
                <td class="py-2.5 text-xs">1</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">slides-per-view-md</td>
                <td class="py-2.5">تعداد اسلایدهایی که در سیستم‌های متوسط (تبلت عرض بالای ۷۶۸‌پیکسل) قرار می‌گیرند.</td>
                <td class="py-2.5 text-xs">قرینه موبایل</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">slides-per-view-lg</td>
                <td class="py-2.5">تعداد اسلایدهایی که در دیسکتاپ یا نمایشگرهای عریض (بالای ۱۰۲۴‌پیکسل) قرار می‌گیرند.</td>
                <td class="py-2.5 text-xs">قرینه تبلت</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">gap</td>
                <td class="py-2.5">فضای خالی (فاصله فیزیکی) بر حسب پیکسل مابین کارت‌های کنارهم در کاروسل.</td>
                <td class="py-2.5 text-xs">0</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenSwiperDoc {
  sliderExample = `
<zen-swiper pagination navigation autoplay="5000" loop>
  <zen-swiper-item>
    <img src="banner1.jpg" alt="پیشنهاد اول" class="w-full h-full object-cover" />
  </zen-swiper-item>
  <zen-swiper-item>
    <img src="banner2.jpg" alt="پیشنهاد دوم" class="w-full h-full object-cover" />
  </zen-swiper-item>
</zen-swiper>
`;

  carouselExample = `
<zen-swiper slides-per-view="1" slides-per-view-md="2" slides-per-view-lg="3" gap="16" navigation>
  <zen-swiper-item>
    <div class="border rounded-xl p-4">
      <!-- محتوای کارت اول -->
    </div>
  </zen-swiper-item>
  <zen-swiper-item>
    <div class="border rounded-xl p-4">
      <!-- محتوای کارت دوم -->
    </div>
  </zen-swiper-item>
</zen-swiper>
`;
}
