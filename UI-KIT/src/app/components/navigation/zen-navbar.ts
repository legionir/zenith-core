import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-navbar-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-navbar&gt;</h1>
        <p class="text-slate-400">نوار ناوبری بالای صفحه یا هدر برنامه با پشتیبانی از عنوان، آیکون، شفافیت دکمه‌ها و قرارگیری چسبنده</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] flex flex-col gap-4 items-center justify-center">
          <div class="w-full max-w-md border border-[#27272A] bg-[#121214] rounded-lg overflow-hidden relative">
            
            <!-- Navbar Demo 1: Default -->
            <zen-navbar title="تنظیمات حساب">
              <div slot="start" class="flex items-center">
                <zen-button size="icon" variant="ghost">
                  <span class="material-icons text-indigo-400">arrow_forward</span>
                </zen-button>
              </div>
              <div slot="end" class="flex items-center">
                <zen-button size="icon" variant="ghost">
                  <span class="material-icons text-slate-300">more_vert</span>
                </zen-button>
              </div>
            </zen-navbar>
            
            <div class="p-4 h-24 text-center flex items-center justify-center text-slate-500 text-xs">
              محتوای فرضی صفحه
            </div>
          </div>

          <div class="w-full max-w-md border border-[#27272A] bg-[#121214] rounded-lg overflow-hidden relative">
            <!-- Navbar Demo 2: Transparent/Blur -->
            <div class="h-32 bg-gradient-to-br from-[#1e1e24] via-[#311b92] to-slate-900 flex items-end relative">
              <zen-navbar title="گالری تصاویر" variant="transparent" blur class="absolute top-0 left-0 right-0 w-full">
                <div slot="start">
                  <zen-button size="icon" variant="ghost">
                    <span class="material-icons text-white">menu</span>
                  </zen-button>
                </div>
                <div slot="end" class="flex gap-1">
                  <zen-button size="icon" variant="ghost">
                    <span class="material-icons text-white">search</span>
                  </zen-button>
                  <zen-button size="icon" variant="ghost">
                    <span class="material-icons text-white">favorite</span>
                  </zen-button>
                </div>
              </zen-navbar>
              <div class="p-4 text-white text-xs z-10 font-bold bg-black/40 w-full text-right">
                کارت زیر نواربار شفاف بر پایه بلور
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- API Documentation Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌ها (Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع</th>
                <th class="p-3">مقدار پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">title</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">عنوان اصلی در مرکز هدر</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">variant</td>
                <td class="p-3">'default' | 'transparent'</td>
                <td class="p-3">'default'</td>
                <td class="p-3">نوع پس‌زمینه (رنگ ثابت یا شفاف)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">sticky</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">چسباندن به بالای صفحه در هنگام اسکرول</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">blur</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">اعمال فیلتر تار کننده (backdrop-blur) روی پس‌زمینه</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Slots Documentation Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">اسلات‌ها (Slots)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">نام اسلات</th>
                <th class="p-3">جزئیات و استفاده</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">[slot="start"]</td>
                <td class="p-3">بخش سمت راست هدر جهت دکمه بازگشت یا منو همبرگری</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">[slot="center"]</td>
                <td class="p-3">بخش میانی جهت قرار دادن عنوان دلخواه، آواتار یا سرچ‌بار</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">[slot="end"]</td>
                <td class="p-3">بخش سمت چپ هدر جهت دکمه‌های کنترلی اضافی یا اقدامات صفحه</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده اعلانی (HTML)</h2>
        <zen-code-block language="html">
          &lt;zen-navbar title="تنظیمات حساب" sticky blur&gt;<br>
          &nbsp;&nbsp;&lt;zen-button slot="start" icon="arrow_forward" size="icon" variant="ghost"&gt;&lt;/zen-button&gt;<br>
          &nbsp;&nbsp;&lt;zen-button slot="end" icon="more_vert" size="icon" variant="ghost"&gt;&lt;/zen-button&gt;<br>
          &lt;/zen-navbar&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenNavbarDoc {}
