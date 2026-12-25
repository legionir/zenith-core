import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-command-palette-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-command-palette&gt;</h1>
        <p class="text-slate-400">یک جعبه جستجو و مدیریت دستورات تعاملی (Command Palette) قدرتمند با پشتیبانی از کلیدهای میانبر، دسته‌بندی و رویدادهای انتخاب پویا</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده تعاملی</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] flex flex-col gap-4 items-center justify-center text-center">
          
          <div class="space-y-3 max-w-sm">
            <p class="text-xs text-slate-500">برای باز کردن جعبه دستورات می‌توانید کلیدهای <kbd class="px-1.5 py-0.5 bg-[#18181B] border border-[#27272A] rounded font-mono text-[10px]">Ctrl + K</kbd> را فشار دهید یا بر روی دکمه زیر کلیک کنید.</p>
            
            <button 
              zen-action="modal-open" 
              zen-target="#demo-palette" 
              class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2">
              <span class="material-icons text-white text-[18px]">terminal</span>
              باز کردن پالت دستورات
            </button>
          </div>

          <!-- Component instance -->
          <zen-command-palette id="demo-palette" placeholder="دستور مورد نظر خود را جستجو کنید...">
            <zen-command-item icon="dashboard" shortcut="⌘ D" value="dashboard" keywords="داشبورد آمارهای سیستم">نمایش داشبورد مدیریت</zen-command-item>
            <zen-command-item icon="account_circle" shortcut="⌘ P" value="profile" keywords="پروفایل حساب اطلاعات">تغییر پروفایل کاربری</zen-command-item>
            <zen-command-item icon="settings" shortcut="⌘ S" value="settings" keywords="تنظیمات کانفیگ ترجیحات">تنظیمات اصلی سیستم</zen-command-item>
            <zen-command-item icon="security" value="security" keywords="امنیت رمزعبور کد">امنیت و حریم خصوصی</zen-command-item>
            <zen-command-item icon="support_agent" value="support" keywords="پشتیبانی تیکت راهنما">ارتباط با پشتیبانی</zen-command-item>
          </zen-command-palette>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های کانتینر ریشه (zen-command-palette Attributes)</h2>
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
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'جستجو میان دستورات... (Ctrl + K)'</td>
                <td class="p-3">متن پیش‌فرض داخل کادر ورودی جستجو</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Item Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های فرمان‌های داخلی (zen-command-item Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع داده‌ای</th>
                <th class="p-3 max-w-[350px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">icon</td>
                <td class="p-3">string</td>
                <td class="p-3">نام آیکون دلخواه از فونت Material Icons برای نمایش در گروه فرمان</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">shortcut</td>
                <td class="p-3">string</td>
                <td class="p-3">کلید میانبر زینتی جهت نمایش روبروی گزینه منو</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">شناسه منحصربه‌فرد فرستاده شده همراه با رویداد کلیک</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">keywords</td>
                <td class="p-3">string</td>
                <td class="p-3">کلمات کلیدی فیلتر فرعی همگام‌شده برای بهبود مکانیزم سرچ کاربر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Events -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">رویدادها و شنونده‌ها (Events)</h2>
        <div class="p-4 border border-[#27272A] bg-[#121214] rounded-lg space-y-4 text-sm">
          <div>
            <p class="text-slate-200 font-semibold font-mono text-[#10B981]">zen-command-select</p>
            <p class="text-slate-400 mt-1">به محض انتخاب یا کلیک کاربر بر روی هر یک از گزینه‌های لیست پالت دستورات شلیک می‌گردد. جزئیات خروجی شامل فیلد مقدار است:</p>
            <pre class="bg-[#18181B] p-2.5 rounded text-xs text-slate-300 font-mono mt-1 select-all">event.detail = &#123; command: 'مقدار_فرمان_انتخاب_شده' &#125;</pre>
          </div>
          <div class="border-t border-[#27272A] pt-4">
            <p class="text-slate-200 font-semibold font-mono text-[#10B981]">zen-palette-open / zen-palette-close</p>
            <p class="text-slate-400 mt-1">رویدادهای چرخه پالت هنگام نمایش یافتن یا بسته‌شدن دیالوگ همپوشان.</p>
          </div>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده اعلانی همه‌کاره (HTML)</h2>
        <zen-code-block language="html">
          &lt;button zen-action="modal-open" zen-target="#my-palette"&gt;جستجو&lt;/button&gt;<br>
          <br>
          &lt;zen-command-palette id="my-palette" placeholder="فرمانی تایپ کنید..."&gt;<br>
          &nbsp;&nbsp;&lt;zen-command-item icon="home" shortcut="A" value="home"&gt;خانه&lt;/zen-command-item&gt;<br>
          &nbsp;&nbsp;&lt;zen-command-item icon="settings" shortcut="B" value="settings"&gt;تنظیمات&lt;/zen-command-item&gt;<br>
          &lt;/zen-command-palette&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenCommandPaletteDoc {}
