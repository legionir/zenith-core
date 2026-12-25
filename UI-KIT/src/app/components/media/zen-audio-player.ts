import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-audio-player-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">پخش‌کننده صوتی (Audio Player)</h1>
        <p class="text-slate-400">یک پخش‌کننده صوتی بسیار مدرن و کاربرپسند با پشتیبانی از امواج صوتی پویا (Waveform) متحرک تعاملی پوینتر، کاور موزیک، کنترل سرعت شتاب‌پذیر و اسلایدر صدای مخفی‌شدنی هوشمند.</p>
      </div>

      <!-- Live Demo Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-6 text-right">طرح‌های مختلف پخش‌کننده صوتی زنیث</h3>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
          <!-- 1. Waveform Audio Player -->
          <div class="bg-[#18181b]/60 border border-[#27272A]/50 rounded-2xl p-5 flex flex-col gap-3">
            <span class="text-xs font-semibold text-indigo-400 self-start">۱. پخش‌کننده موج صوتی تعاملی (Waveform)</span>
            <zen-audio-player 
              src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" 
              title="توسعه وب مدرن با زنیث ۲۱" 
              artist="پادکست توسعه وب" 
              cover="https://picsum.photos/seed/podcast1/200/200"
              waveform 
              speed-selector>
            </zen-audio-player>
            <p class="text-[11px] text-slate-500 text-center leading-relaxed mt-1">با کلیک روی دکمه پخش، امواج صوتی به صورت هماهنگ نوسان می‌کنند. همچنین می‌توانید روی هر قسمت از موج کلیک کنید تا به آن ثانیه هدایت شوید.</p>
          </div>

          <!-- 2. Simple slider audio player -->
          <div class="bg-[#18181b]/60 border border-[#27272A]/50 rounded-2xl p-5 flex flex-col gap-3">
            <span class="text-xs font-semibold text-indigo-400 self-start">۲. پخش‌کننده کلاسیک (اسلایدر خطی سنتی)</span>
            <zen-audio-player 
              src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" 
              title="آینده فریمورک‌های جاوا اسکریپت" 
              artist="انجمن فرانت‌اند ایران" 
              cover="https://picsum.photos/seed/podcast2/200/200">
            </zen-audio-player>
            <p class="text-[11px] text-slate-500 text-center leading-relaxed mt-1">در صورت حذف ویژگی waveform، یک نوار باریک پروگرس خطی با قابلیت لمس و هدایت در سند صوتی در اختیار کاربر نهایی قرار خواهد گرفت.</p>
          </div>
        </div>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کارت اعلامی پخش فایل صوتی (HTML)</h3>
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
                <td class="py-2.5">آدرس مستقیم اینترنتی یا مسیر نسبی فایل صوتی با فرمت استاندارد (MP3/AAC/OGG).</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">title</td>
                <td class="py-2.5">عنوان فایل صوتی یا موضوع بخش در حال پخش در هدر متادیتا.</td>
                <td class="py-2.5 text-xs">"بدون عنوان"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">artist</td>
                <td class="py-2.5">نام خواننده، گوینده، پادکستر یا ارائه‌دهنده فایل صوتی.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">cover</td>
                <td class="py-2.5">آدرس کاور مربعی یا پوستر گرافیکی موزیک/پادکست جهت نمایش در سمت راست پلیر.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">waveform</td>
                <td class="py-2.5">بخش بصری پیشرفته امواج زنده صونیک متحرک با افکت انیمیشنی CSS و پر شدن لحظه‌ای با رنگ برند.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">speed-selector</td>
                <td class="py-2.5">اضافه کردن پاپ‌آپ و دکمه سرعت پخش چند برابری به نوار ابزار صوتی (شامل: ۰.۵x تا ۲.۰x).</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenAudioPlayerDoc {
  htmlExample = `
<!-- یک نمونه پادکستر حرفه‌ای به همراه امواج و شتابدهنده سرعت -->
<zen-audio-player
  src="https://example.com/podcasts/episode-12.mp3"
  title="بررسی ساختار Zoneless در فریمورک جدید"
  artist="آکادمی آموزش فرانت زنیث"
  cover="https://example.com/assets/covers/12.jpg"
  waveform
  speed-selector>
</zen-audio-player>
`;
}
