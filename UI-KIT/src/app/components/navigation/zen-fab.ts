import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-fab-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-fab&gt;</h1>
        <p class="text-slate-400">دکمه شناور اکشن همه‌کاره (Floating Action Button) با انیمیشن‌های بازشو کخ‌آرا، پشتیبانی از گزینه‌های چندگانه و جابجایی خودکار آیکون فعال</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده تعاملی</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] relative min-h-[300px] flex flex-col items-center justify-center">
          
          <div class="text-center max-w-sm space-y-2 select-none">
            <span class="material-icons text-indigo-500 text-4xl">touch_app</span>
            <h4 class="text-sm font-semibold text-slate-200">تست دکمه شناور</h4>
            <p class="text-xs text-slate-500">برای مشاهده گزینه‌های افزوده شده، بر روی دکمه دایره‌ای شناور بنفش‌رنگ در گوشه پایین سمت چپ این باکس کلیک کنید.</p>
          </div>

          <!-- Component instance - styled inline or absolute within demo boundary -->
          <div class="absolute inset-0 overflow-hidden pointer-events-none rounded-xl">
            <div class="absolute bottom-4 left-4 pointer-events-auto">
              <zen-fab icon="add" active-icon="close" position="bottom-left">
                <zen-fab-item icon="edit" label="ویرایش سریع یادداشت"></zen-fab-item>
                <zen-fab-item icon="share" label="اشتراک‌گذاری لینک"></zen-fab-item>
                <zen-fab-item icon="delete" label="حذف پوشه فعلی"></zen-fab-item>
              </zen-fab>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های دکمه شناور مادر (zen-fab Attributes)</h2>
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
                <td class="p-3 font-mono text-[#F43F5E] select-all">icon</td>
                <td class="p-3">string</td>
                <td class="p-3">'add'</td>
                <td class="p-3">نام آیکون آغازین دکمه اصلی از فونت Material Icons</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">active-icon</td>
                <td class="p-3">string</td>
                <td class="p-3">'close'</td>
                <td class="p-3">آیکون فعال تریگر پس از فشرده‌شدن و توسعه لایه‌های درونی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">position</td>
                <td class="p-3">'bottom-left' | 'bottom-right'</td>
                <td class="p-3">'bottom-left'</td>
                <td class="p-3">زاویه پین‌شدن دکمه شناور روی صفحه نمایشگر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Item Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های هر آیتم انتخابی (zen-fab-item Attributes)</h2>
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
                <td class="p-3">نام آیکون همراه برای منوی فرعی دایره‌وار</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">توضیح متنی حبابی شناور در کنار آیکون منو هنگام نگه‌داشتن ماوس (Hover)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Events -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">رویدادها (Events)</h2>
        <div class="p-4 border border-[#27272A] bg-[#121214] rounded-lg space-y-2 text-sm">
          <p class="text-slate-200 font-semibold font-mono text-[#10B981]">zen-fab-click</p>
          <p class="text-slate-400">به محض کلیلک روی دکمه اصلی مادر در صورتی که دکمه شناور فاقد هرگونه فرزند منویی (zen-fab-item) باشد منتشر می‌گردد.</p>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده برای دکمه‌های شناور تو در تو (HTML)</h2>
        <zen-code-block language="html">
          &lt;zen-fab icon="add" active-icon="close" position="bottom-right"&gt;<br>
          &nbsp;&nbsp;&lt;zen-fab-item icon="phone" label="تماس با ما"&gt;&lt;/zen-fab-item&gt;<br>
          &nbsp;&nbsp;&lt;zen-fab-item icon="email" label="ارسال ایمیل"&gt;&lt;/zen-fab-item&gt;<br>
          &lt;/zen-fab&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenFabDoc {}
