import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-popover-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">منوی دکمه‌ای شناور (Popover)</h1>
        <p class="text-slate-400">یک منوی پیشرفته شناور که به صورت کاملاً خودکار موقعیت دکمه‌ی مرجع را تشخیص داده و نسبت به آن تراز می‌شود.</p>
      </div>

      <!-- Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-4 text-right">پیش‌نمایش تعاملی پاپ‌اور</h3>
        <p class="text-xs text-slate-500 mb-4 text-right">با زدن بر روی دکمه سه‌نقطه زیر، پاپ‌اور متصل شده به آن بلافاصله در مکان تراز شده باز خواهد شد.</p>

        <div class="flex items-center justify-center py-6">
          <button id="more-options-btn" type="button" aria-label="گزینه‌های بیشتر" class="w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-[#27272A] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#27272A] flex items-center justify-center transition-colors">
            <span class="material-icons text-xl">more_vert</span>
          </button>

          <!-- Declarative Popover element attached to above btn -->
          <zen-popover target="more-options-btn" position="bottom-end" width="180px">
            <div class="py-1 flex flex-col">
              <button type="button" class="w-full text-right px-4 py-2 text-xs text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors flex items-center gap-2">
                <span class="material-icons text-sm">edit</span>
                <span>ویرایش پرونده</span>
              </button>
              <button type="button" class="w-full text-right px-4 py-2 text-xs text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors flex items-center gap-2">
                <span class="material-icons text-sm">content_copy</span>
                <span>کپی مشخصات</span>
              </button>
              <hr class="border-[#27272A] my-1" />
              <button type="button" class="w-full text-right px-4 py-2 text-xs text-rose-400 hover:bg-rose-600 hover:text-white transition-colors flex items-center gap-2">
                <span class="material-icons text-sm">delete</span>
                <span>حذف دائمی</span>
              </button>
            </div>
          </zen-popover>
        </div>
      </div>

      <!-- Docs Code -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه منوی پاپ‌اور</h3>
        <zen-code-block language="html" [code]="popoverExample"></zen-code-block>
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
                <td class="py-2.5 font-mono text-xs text-indigo-400">target</td>
                <td class="py-2.5">شناسه‌ی یکتای آیدی (ID) دکمه یا المان مرجع برای ردیابی و هم‌ترازی.</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">position</td>
                <td class="py-2.5">جهت هم‌ترازی: bottom, bottom-start, bottom-end, top, top-start, top-end, left, right</td>
                <td class="py-2.5 text-xs text-indigo-400 font-mono">bottom-end</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">width</td>
                <td class="py-2.5">عرض بخش منوی شناور ظاهر شده (مانند 180px یا 220px).</td>
                <td class="py-2.5 text-xs">180px</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <zen-doc-notes
        ssrNote="اتصال به المان هدف (target) و محاسبه مختصات نمایش در مرورگر انجام و شنونده‌های document هنگام حذف پاک می‌شوند."
        a11yNote="بستن پاپ‌اور با کلید Escape، کلیک بیرون و ثبت در پشته ZenBackHandler به‌صورت خودکار پشتیبانی می‌شود."
        edgeNote="هنگام نزدیک بودن دکمه مرجع به لبه‌های viewport، جایگذاری منو نسبت به فضای موجود تنظیم می‌گردد."
      />
    </div>
  `
})
export class ZenPopoverDoc {
  popoverExample = `
<!-- دکمه مرجع با شناسه دلخواه -->
<button id="more-options" class="p-2 border rounded hover:bg-slate-105">
  <span class="material-icons">dots-vertical</span>
</button>

<!-- منوی شناور که به شناسه بالا متصل است -->
<zen-popover target="more-options" position="bottom-end" width="180px">
  <div class="py-1">
    <button class="w-full text-right px-4 py-2 text-xs hover:bg-indigo-600 hover:text-white">
      ویرایش
    </button>
    <button class="w-full text-right px-4 py-2 text-xs hover:bg-indigo-600 hover:text-white">
      کپی پیوند
    </button>
    <hr class="border-gray-200 dark:border-gray-800 my-1"/>
    <button class="w-full text-right px-4 py-2 text-xs text-red-500 hover:bg-red-600 hover:text-white">
      حذف پرونده
    </button>
  </div>
</zen-popover>
`;
}
