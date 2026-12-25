import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-accordion-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-105 mb-2">منوی کشویی آکاردئون — Accordion</h1>
        <p class="text-slate-400">یک روش پویا و رسپانسیو برای دسته‌بندی موضوعی، نمایش سوالات متداول (FAQ) و بخش‌های چندگزینه‌ای تاشو با پشتیبانی از انیمیشن‌های روان CSS Grid.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        <!-- Live Preview Component -->
        <div class="lg:col-span-1 space-y-4">
          <h2 class="text-sm font-semibold text-slate-350">پیش‌نمایش زنده وب‌کامپوننت</h2>
          <div class="bg-[#121214]/40 border border-[#27272A] p-6 rounded-xl min-h-[220px] flex flex-col justify-center">
            
            <zen-accordion [attr.allow-multiple]="playAllowMultiple() ? '' : null">
              <zen-accordion-item id="demo-item-1" title="عنوان بخش اول آکاردئون" [attr.open]="playOpenFirst() ? '' : null">
                لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان گرافیک است. چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است.
              </zen-accordion-item>
              <zen-accordion-item id="demo-item-2" title="بخش دوم با جزئیات بیشتر">
                توسعه پایدار و طراحی فرانت‌اند با به کارگیری قوی‌ترین استانداردهای وب و بهینه‌سازی دسترسی‌پذیری بومی.
              </zen-accordion-item>
              <zen-accordion-item id="demo-item-3" title="بخش نهایی و فاقد اطلاعات">
                طراحی اتمیک و بهره‌مندی از کیت توسعه Zenith رابط‌های کاربری شما را متحول می‌سازد.
              </zen-accordion-item>
            </zen-accordion>

          </div>
          
          <div class="bg-[#18181B] border border-[#27272A]/50 rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">تگ والد تولید شده</h3>
            <pre class="bg-[#09090B] p-3 rounded font-mono text-xs text-indigo-350 overflow-x-auto text-left" dir="ltr">{{ generatedCode() }}</pre>
          </div>
        </div>

        <!-- Playground Controls -->
        <div class="lg:col-span-2 bg-[#121214]/60 border border-[#27272A] rounded-xl p-6 space-y-4">
          <h2 class="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <span class="material-icons text-indigo-400">tune</span>
            شخصی‌سازی ویژگی‌های آکاردئون
          </h2>

          <div class="space-y-4">
            <!-- Allow Multiple Toggle -->
            <label class="flex items-center gap-3 bg-[#18181B] p-4 rounded-lg border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors max-w-md">
              <input type="checkbox" [checked]="playAllowMultiple()" (change)="toggleAllowMultiple()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
              <div>
                <span class="text-xs font-bold text-slate-205 block mb-0.5">امکان باز شدن همزمان چند آیتم (allow-multiple)</span>
                <span class="text-[10px] text-slate-500">اگر غیرفعال باشد، با باز کردن یک بخش، بقیه بخش‌ها به طور خودکار بسته خواهند شد.</span>
              </div>
            </label>

            <!-- Pre-opened Toggle -->
            <label class="flex items-center gap-3 bg-[#18181B] p-4 rounded-lg border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors max-w-md">
              <input type="checkbox" [checked]="playOpenFirst()" (change)="toggleOpenFirst()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
              <div>
                <span class="text-xs font-bold text-slate-205 block mb-0.5">باز بودن پیش‌فرض ردیف اول (open)</span>
                <span class="text-[10px] text-slate-500">تگ اول را با ویژگی open لود می‌کند.</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      <!-- Realworld Example: FAQ -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-6 flex items-center gap-2">
          <span class="material-icons text-indigo-400">help_outline</span>
          ساخت نمونه متداول: بخش سوالات متداول کاربران (FAQ Support Box)
        </h2>
        
        <div class="p-6 bg-[#09090B] border border-[#27272A]/40 rounded-xl max-w-3xl mx-auto">
          <zen-accordion>
            <zen-accordion-item id="faq-1" title="چگونه ارتقاء به حساب کاربری ویژه را انجام دهیم؟" open>
              با مراجعه به پنل توسعه‌دهندگان و فشرده دکمه ارتقاء، فرآیند اتصال به درگاه پرداخت شاپرک فعال خواهد شد و پس از فشرده دکمه تایید، حساب شما سریعا شارژ می‌شود.
            </zen-accordion-item>
            
            <zen-accordion-item id="faq-2" title="آیا کدهای تولیدی Zenith با فریمورک گتسبی و نکست‌جی‌اس سازگار هستند؟">
              بله، از آنجایی که هسته اصلی Zenith بر پایه Web Components خام پیاده‌سازی شده، با تمامی کتابخانه‌ها نظیر React، Vue، SolidJS و Svelte کاملا سازگار بوده و به راحتی تزریق می‌شود.
            </zen-accordion-item>

            <zen-accordion-item id="faq-3" title="چرا انیمیشن کشویی در آکاردئون بسیار نرم و فاقد لگ است؟">
              ما به جای تغییر دادن مستقیم ارتفاع کلی پیکسل (height: auto) که رندر سنگینی برای پردازنده گرافیکی دارد، از رویکرد هوشمندانه CSS Grid (grid-template-rows 0fr to 1fr) استفاده می‌کنیم تا موتور مرورگر محاسبات فریم را به صورت فوق‌العاده نرم رندر کند.
            </zen-accordion-item>
          </zen-accordion>
        </div>
      </div>

      <!-- API Reference -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">جدول مرجع خط عملکردی (API Reference)</h2>
        
        <h3 class="text-xs font-bold text-indigo-400 mb-3 bg-[#18181B] p-2 rounded w-fit select-none font-sans">تگ والد: &lt;zen-accordion&gt;</h3>
        <div class="overflow-x-auto mb-6" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد در توسعه</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">allow-multiple</td>
                <td class="py-3 px-4 text-slate-300">boolean (attribute)</td>
                <td class="py-3 px-4">false</td>
                <td class="py-3 px-4 font-sans text-right">اجازه باز شدن بیش از یک بخش به طور همزمان. در صورت نبود، باز کردن هر بخش سایرین را می‌بندد.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 class="text-xs font-bold text-indigo-400 mb-3 bg-[#18181B] p-2 rounded w-fit select-none font-sans">تگ فرزند: &lt;zen-accordion-item&gt;</h3>
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute / Event</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد در توسعه</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">title</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">عنوان نمایش داده شده در هدر هر کشو.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">open</td>
                <td class="py-3 px-4 text-slate-300">boolean (attribute)</td>
                <td class="py-3 px-4">false</td>
                <td class="py-3 px-4 font-sans text-right">در صورت حضور، باعث باز شدن کشو به شکل اولیه در زمان لود می‌شود.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">id</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">شناسه یکتای آیتم جهت مدیریت هماهنگی در باز و بسته کردن توسط تگ والد.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">zen-accordion-toggle</td>
                <td class="py-3 px-4 text-orange-400">CustomEvent</td>
                <td class="py-3 px-4">-</td>
                <td class="py-3 px-4 font-sans text-right">رویداد ارسالی در زمان فشرده شدن دکمه تاشو (که به تگ والد جهت هندل نمودن هماهنگی ارجاع می‌شود).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code blocks and use cases wrapper -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">نحوه به کارگیری در HTML</h2>
        
        <zen-code-block language="html">
&lt;!-- آکاردئون با امکان باز ماندن همزمان چند مورد --&gt;
&lt;zen-accordion allow-multiple&gt;
  
  &lt;zen-accordion-item id="row1" title="معرفی اجمالی پروژه" open&gt;
    متن درونی و زیر عنوان اصلی آکاردئون در این موقعیت رند می‌شود...
  &lt;/zen-accordion-item&gt;

  &lt;zen-accordion-item id="row2" title="تعهدات و قوانین عضویت"&gt;
    تمامی اطلاعات مربوط به قوانین به صورت کشویی پنهان شده‌اند.
  &lt;/zen-accordion-item&gt;

&lt;/zen-accordion&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenAccordionDoc {
  // Playground states
  readonly playAllowMultiple = signal<boolean>(false);
  readonly playOpenFirst = signal<boolean>(true);

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-accordion`;
    if (this.playAllowMultiple()) {
      code += ` allow-multiple`;
    }
    code += `>\n  <zen-accordion-item id="item-1" title="عنوان..."`;
    if (this.playOpenFirst()) {
      code += ` open`;
    }
    code += `>\n    توضیحات...\n  </zen-accordion-item>\n</zen-accordion>`;
    return code;
  });

  toggleAllowMultiple() {
    this.playAllowMultiple.update(v => !v);
  }

  toggleOpenFirst() {
    this.playOpenFirst.update(v => !v);
  }
}
