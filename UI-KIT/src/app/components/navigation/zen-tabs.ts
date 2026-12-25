import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-tabs-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-tabs&gt;</h1>
        <p class="text-slate-400">سیستم تب‌بندی پویا جهت سوئیچینگ بین نماها یا پنل‌های اطلاعاتی با پشتیبانی از آیکون‌ها، نشان‌های عددی، راست چین و انواع دیزاین‌ها</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] flex flex-col gap-6 items-center justify-center">
          
          <!-- Variant 1: Bordered (Default) -->
          <div class="w-full max-w-md border border-[#27272A] bg-[#121214] rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-500 mb-3">حالت خط‌دار پیش‌فرض (Bordered)</h3>
            
            <zen-tabs active="tab1" variant="bordered">
              <div slot="tabs">
                <zen-tab tab="tab1" icon="info">جزئیات</zen-tab>
                <zen-tab tab="tab2" icon="comment" badge="5">نظرات</zen-tab>
                <zen-tab tab="tab3" icon="settings">تنظیمات</zen-tab>
              </div>

              <zen-tab-panel tab="tab1">
                <div class="py-4 text-sm text-slate-400 leading-relaxed">
                  توضیحات مربوط به محصول در این قسمت قرار دارد. Zenith یک کیت توسعه بومی بسیار کارآمد برای طراحی نرم‌افزارهای موبایل تحت وب است.
                </div>
              </zen-tab-panel>

              <zen-tab-panel tab="tab2">
                <div class="py-4 text-sm text-slate-400 space-y-2">
                  <div class="p-2.5 rounded bg-[#18181B] border border-[#27272A]/50">
                    <span class="text-xs font-semibold text-indigo-400">یاسر خنساری:</span>
                    <p class="text-xs text-slate-300 mt-1">بسیار عالی و روان کار می‌کنه، پیشنهاد می‌کنم حتما تستش کنید.</p>
                  </div>
                  <div class="p-2.5 rounded bg-[#18181B] border border-[#27272A]/50">
                    <span class="text-xs font-semibold text-indigo-400">پوریا رحیمی:</span>
                    <p class="text-xs text-slate-300 mt-1">مرسی از تیم Zenith برای ارائه این مستندات شفاف.</p>
                  </div>
                </div>
              </zen-tab-panel>

              <zen-tab-panel tab="tab3">
                <div class="py-4 text-sm text-slate-400 leading-relaxed">
                  بخش تنظیمات نمایش تبلت و موبایل. شما می‌توانید در این تب ویژگی‌های سیستم اسکرول یا افکت‌های ریپل را پیکربندی نمایید.
                </div>
              </zen-tab-panel>
            </zen-tabs>
          </div>

          <!-- Variant 2: Pill (Pill variant) -->
          <div class="w-full max-w-md border border-[#27272A] bg-[#121214] rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-500 mb-3">حالت کپسولی (Pill Variant)</h3>
            
            <zen-tabs active="overview" variant="pill" fullwidth>
              <div slot="tabs">
                <zen-tab tab="overview">نمای کلی</zen-tab>
                <zen-tab tab="specs">ویژگی‌ها</zen-tab>
              </div>

              <zen-tab-panel tab="overview">
                <div class="py-3 text-sm text-slate-400">
                  محتوای نمای کلی بصورت عریض و واکنش‌پذیر.
                </div>
              </zen-tab-panel>

              <zen-tab-panel tab="specs">
                <div class="py-3 text-sm text-slate-400">
                  امکان فیلترگذاری و شخصی‌سازی فیلدهای ورودی.
                </div>
              </zen-tab-panel>
            </zen-tabs>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های کانتینر اصلی (zen-tabs Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع دادهای</th>
                <th class="p-3">مقدار پیش‌فرض</th>
                <th class="p-3">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">active</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">کلید منحصربه‌فرد تب فعال اولیه</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">variant</td>
                <td class="p-3">'bordered' | 'pill'</td>
                <td class="p-3">'bordered'</td>
                <td class="p-3">قالب استایل دکمه‌های ناوبری تب</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">fullwidth</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">کشش تب‌ها به عرض کامل کانتینر فرزند</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">vertical</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">چینش عمودی تب‌ها همراه با داک کناری</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab Item Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های سربرگ (zen-tab Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع دادهای</th>
                <th class="p-3">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">tab</td>
                <td class="p-3">string (اجباری)</td>
                <td class="p-3">کلید شناسه یکتا جهت ارجاع به پنل محتوایی مربوطه</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">icon</td>
                <td class="p-3">string</td>
                <td class="p-3">نام آیکون دلخواه از فونت Material Icons برای همپوشانی با برچسب</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">badge</td>
                <td class="p-3">string | number</td>
                <td class="p-3">نشان کوچک اعلان عددی در کنار تب</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Events -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">رویدادها (Events)</h2>
        <div class="p-4 border border-[#27272A] bg-[#121214] rounded-lg space-y-2 text-sm">
          <p class="text-slate-200 font-semibold font-mono text-[#10B981]">zen-tab-change</p>
          <p class="text-slate-400">به محض سوئیچ و کلیک بر روی هر تب منتشر می‌شود. داده به قرار زیر به بخش جزئیات ارسال می‌گردد:</p>
          <pre class="bg-[#18181B] p-2.5 rounded text-xs text-slate-300 font-mono select-all">event.detail = &#123; tab: 'شناسه_تب_تغییر_یافته' &#125;</pre>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده اعلانی (HTML)</h2>
        <zen-code-block language="html">
          &lt;zen-tabs active="general" variant="bordered"&gt;<br>
          &nbsp;&nbsp;&lt;div slot="tabs"&gt;<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&lt;zen-tab tab="general" icon="settings"&gt;تنظیمات عمومی&lt;/zen-tab&gt;<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&lt;zen-tab tab="security" icon="shield" badge="!"&gt;امنیت حساب&lt;/zen-tab&gt;<br>
          &nbsp;&nbsp;&lt;/div&gt;<br>
          <br>
          &nbsp;&nbsp;&lt;zen-tab-panel tab="general"&gt;<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&lt;p&gt;پنل تنظیمات عمومی...&lt;/p&gt;<br>
          &nbsp;&nbsp;&lt;/zen-tab-panel&gt;<br>
          &nbsp;&nbsp;&lt;zen-tab-panel tab="security"&gt;<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&lt;p&gt;پنل مربوط به سطح دسترسی‌ها و امنیت...&lt;/p&gt;<br>
          &nbsp;&nbsp;&lt;/zen-tab-panel&gt;<br>
          &lt;/zen-tabs&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenTabsDoc {}
