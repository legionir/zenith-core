import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-tooltip-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">توضیحات شناور (Tooltip)</h1>
        <p class="text-slate-400">یک کادر متنی یا اچ‌تی‌ام‌ال کوچک که با قرار گرفتن موس (Hover) روی آن، اطلاعات مفیدی مربوط به المان را در جهت‌های مختلف نمایش می‌دهد.</p>
      </div>

      <!-- Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-4 text-right">پیش‌نمایش‌های زنده تولتیپ</h3>
        
        <div class="flex flex-wrap gap-6 items-center justify-center py-6">
          <zen-tooltip content="ذخیره تغییرات (Ctrl+S)" position="top">
            <button type="button" class="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-sm">
              موس را اینجا بیاورید (بالا)
            </button>
          </zen-tooltip>

          <zen-tooltip content="اتصال کاملاً امن است." position="bottom">
            <button type="button" class="px-4 py-2 text-xs font-semibold bg-[#27272A] hover:bg-[#3F3F46] text-slate-100 border border-[#3F3F46] rounded-xl transition-all">
              موس را اینجا بیاورید (پایین)
            </button>
          </zen-tooltip>

          <zen-tooltip content="منوی سمت راست تولتیپ" position="right">
            <button type="button" class="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all h-9 flex items-center gap-1.5">
              <span>راست</span>
            </button>
          </zen-tooltip>

          <zen-tooltip content="عملیات غیر قابل برگشت!" position="left">
            <button type="button" class="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition-all h-9 flex items-center gap-1.5">
              <span>چپ</span>
            </button>
          </zen-tooltip>

          <!-- With HTML Slot content -->
          <zen-tooltip position="bottom" trigger="click">
            <button type="button" class="px-4 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white rounded-xl transition-all">
              کلیک برای جزئیات (محتوای HTML)
            </button>
            <div slot="content" class="p-2 max-w-xs text-right">
              <p class="font-bold text-amber-400 mb-1">راهنمای امنیتی حساب</p>
              <p class="text-xs text-slate-300 leading-normal">این عملیات نیازمند فعال نمودن تایید دو مرحله‌ای پیامکی است.</p>
            </div>
          </zen-tooltip>
        </div>
      </div>

      <!-- Docs Code -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه تولتیپ ساده</h3>
        <zen-code-block language="html" [code]="simpleTooltipExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">تولتیپ کلیکی با محتوای HTML</h3>
        <zen-code-block language="html" [code]="htmlTooltipExample"></zen-code-block>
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
                <td class="py-2.5 font-mono text-xs text-indigo-400">content</td>
                <td class="py-2.5">متن ساده‌ی نمایشی داخل تولتیپ (در صورت نبودن اسلات محتوا استفاده می‌شود).</td>
                <td class="py-2.5 text-xs">""</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">position</td>
                <td class="py-2.5">جهت ظاهر شدن کادر تولتیپ: top, bottom, left, right</td>
                <td class="py-2.5 text-xs">top</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">trigger</td>
                <td class="py-2.5">رویداد فعال‌ساز برای نمایش: hover, click</td>
                <td class="py-2.5 text-xs">hover</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <zen-doc-notes
        ssrNote="جایگذاری پویا و شنونده‌های hover/click/focus در مرورگر متصل شده و در disconnectedCallback آزاد می‌شوند."
        a11yNote="پشتیبانی از نمایش هنگام فوکوس کیبورد و بسته‌شدن با کلید Escape برای تمام المان‌های تعاملی."
        edgeNote="برای دکمه‌های لمسی در موبایل، استفاده از trigger='click' تجربه مطمئن‌تری نسبت به hover ارائه می‌دهد."
      />
    </div>
  `
})
export class ZenTooltipDoc {
  simpleTooltipExample = `
<!-- تولتیپ ساده متنی بالای دکمه -->
<zen-tooltip content="ذخیره تغییرات (Ctrl+S)" position="top">
  <button class="p-2 bg-indigo-650 text-white rounded">
    ذخیره اطلاعات
  </button>
</zen-tooltip>
`;

  htmlTooltipExample = `
<!-- تولتیپ با محتوای HTML اسلات که با کلیک باز می شود -->
<zen-tooltip position="bottom" trigger="click">
  <button class="px-4 py-2 bg-stone-700 text-white rounded">
    بیشتر بدانید
  </button>
  <div slot="content" class="p-2 text-right">
    <p class="font-bold text-amber-400">راهنما</p>
    <p class="text-xs text-slate-300 mt-1">این عملیات غیر قابل بازگشت است.</p>
  </div>
</zen-tooltip>
`;
}
