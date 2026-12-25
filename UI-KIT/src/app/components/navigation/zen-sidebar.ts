import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-sidebar-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-sidebar&gt;</h1>
        <p class="text-slate-400">سایدبار کشویی ناوبری یا پنل اطلاعات جانبی با چیدمان راست/چپ، پس‌زمینه نیمه‌شفاف و افکت محو شدن خودکار</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] flex flex-col gap-4 items-center justify-center">
          
          <div class="flex flex-wrap gap-4">
            <!-- Declare Button Trigger using zen-action -->
            <button 
              zen-action="modal-open" 
              zen-target="#demo-sidebar-right" 
              class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center gap-2">
              <span class="material-icons text-white text-[18px]">menu</span>
              باز کردن منوی راست (پیش‌فرض)
            </button>

            <button 
              zen-action="modal-open" 
              zen-target="#demo-sidebar-left" 
              class="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-[#27272A] rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center gap-2">
              <span class="material-icons text-slate-300 text-[18px]">dock</span>
              باز کردن منوی چپ
            </button>
          </div>

          <!-- Dynamic Sidebars defined in the DOM -->
          <zen-sidebar id="demo-sidebar-right" position="right" width="280px">
            <div class="p-6 space-y-6 text-slate-200">
              <div class="flex items-center gap-3 border-b border-[#27272A] pb-4">
                <div class="w-10 h-10 rounded-full bg-slate-800 border border-[#27272A] flex items-center justify-center text-slate-300 font-bold">
                  Y
                </div>
                <div>
                  <h4 class="font-bold text-slate-100 text-sm">یاسر خنساری</h4>
                  <p class="text-xs text-slate-500">ya.khansari&#64;gmail.com</p>
                </div>
              </div>

              <div class="space-y-2">
                <a href="#/navigation/zen-navbar" class="flex items-center gap-3 p-2 rounded hover:bg-[#27272A]/40 text-slate-300 hover:text-white transition-colors text-sm">
                  <span class="material-icons text-slate-400">home</span>
                  صفحه نخست
                </a>
                <a href="#/navigation/zen-bottom-nav" class="flex items-center gap-3 p-2 rounded hover:bg-[#27272A]/40 text-slate-300 hover:text-white transition-colors text-sm">
                  <span class="material-icons text-slate-400">shopping_bag</span>
                  کارت‌های خرید
                </a>
                <a href="#/navigation/zen-tabs" class="flex items-center gap-3 p-2 rounded hover:bg-[#27272A]/40 text-slate-300 hover:text-white transition-colors text-sm">
                  <span class="material-icons text-slate-400">tune</span>
                  تنظیمات وب‌سایت
                </a>
              </div>

              <div class="pt-4 border-t border-[#27272A]">
                <button zen-action="modal-close" zen-target="#demo-sidebar-right" class="w-full py-2 bg-rose-950/40 hover:bg-rose-950/60 text-rose-300 border border-rose-800/50 rounded-lg text-xs cursor-pointer">
                  بستن سایدبار
                </button>
              </div>
            </div>
          </zen-sidebar>

          <zen-sidebar id="demo-sidebar-left" position="left" width="280px">
            <div class="p-6 space-y-6 text-slate-200">
              <div class="border-b border-[#27272A] pb-4">
                <h3 class="text-sm font-semibold text-slate-200">اعلان‌های سیستم</h3>
                <p class="text-[11px] text-slate-500 mt-0.5">Notification Center</p>
              </div>

              <div class="space-y-3">
                <div class="p-3 rounded-lg bg-[#18181B] border border-[#27272A] text-xs space-y-1">
                  <span class="text-indigo-400 font-semibold">بسته بروزرسانی نسخه 2.1</span>
                  <p class="text-slate-400">کامپوننت‌های ناوبری تب و سایدبار با موفقیت آماده استفاده شده‌اند.</p>
                </div>

                <div class="p-3 rounded-lg bg-[#18181B] border border-[#27272A] text-xs space-y-1">
                  <span class="text-yellow-500 font-semibold">هشدار ورود جدید</span>
                  <p class="text-slate-400">یک لاگین مشکوک از منطقه تهران روی حساب شما ثبت شد.</p>
                </div>
              </div>

              <div class="pt-4 border-t border-[#27272A]">
                <button zen-action="modal-close" zen-target="#demo-sidebar-left" class="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs cursor-pointer">
                  تایید و خروج
                </button>
              </div>
            </div>
          </zen-sidebar>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌ها (Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع داده‌ای</th>
                <th class="p-3">مقدار پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">position</td>
                <td class="p-3">'right' | 'left'</td>
                <td class="p-3">'right'</td>
                <td class="p-3">مکان قرارگیری سایدبار رندر شده (مثال: راست برای فارسی و چپ برای انگلیسی)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">width</td>
                <td class="p-3">string</td>
                <td class="p-3">'280px'</td>
                <td class="p-3">عرض نهایی جعبه محتوای سایدبار (پشتیبانی از px یا درصد)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">overlay</td>
                <td class="p-3">boolean</td>
                <td class="p-3">true</td>
                <td class="p-3">پیکربندی نمایش همپوشان پس‌زمینه برای تاریک‌کردن بیرون نوار</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Interactive Actions and Methods Documentation -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">متدها و روش‌های باز کردن (Declarative trigger)</h2>
        <div class="p-4 border border-[#27272A] bg-[#121214] rounded-lg text-sm space-y-4">
          <div>
            <span class="text-indigo-400 font-bold font-mono">zen-action="modal-open"</span>
            <p class="text-slate-400 mt-1">با بایند کردن این ویژگی روی هر دکمه و ست کردن شناسه آیدی سایدبار در فیلد <code class="text-slate-300 font-mono">zen-target="#your-sidebar-id"</code>، بدون حتی یک خط کدهای جاوااسکریپت منو را باز کنید.</p>
          </div>
          <div class="border-t border-[#27272A] pt-3">
            <span class="text-rose-400 font-bold font-mono">zen-action="modal-close"</span>
            <p class="text-slate-400 mt-1">جهت دکمه بستن منوی کشویی در داخل سایدبار با فیلد <code class="text-slate-300 font-mono">zen-target="#your-sidebar-id"</code>.</p>
          </div>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده اعلانی همرا با لایه‌های دکمه (HTML)</h2>
        <zen-code-block language="html">
          &lt;!-- دکمه بازکننده بدون نیاز به کدهای کنترلر --&gt;<br>
          &lt;zen-button zen-action="modal-open" zen-target="#main-sidebar" icon="menu"&gt;منو&lt;/zen-button&gt;<br>
          <br>
          &lt;!-- سایدبار مربوطه --&gt;<br>
          &lt;zen-sidebar id="main-sidebar" position="right" width="280px"&gt;<br>
          &nbsp;&nbsp;&lt;div class="p-4"&gt;<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&lt;p class="font-bold text-white"&gt;پنل مدیریت حساب کاربری&lt;/p&gt;<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&lt;!-- دکمه بستن از داخل کادر --&gt;<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&lt;button zen-action="modal-close" zen-target="#main-sidebar"&gt;بستن&lt;/button&gt;<br>
          &nbsp;&nbsp;&lt;/div&gt;<br>
          &lt;/zen-sidebar&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenSidebarDoc {}
