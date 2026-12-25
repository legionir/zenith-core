import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-image-crop-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-image-crop&gt;</h1>
        <p class="text-slate-400">ابزار بارگذاری و برش پیشرفته تصاویر (Interactive Image Cropper Component) مجهز به مکانیسم ریسایز و درگ لمسی-حرکتی روی کلاف تصویر و خروجی با کیفیت Base64، محدودسازی نسبت ابعاد (Aspect Ratio) و اعتبارسنجی فرمت‌ها</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پنل تعاملی بارگذاری و ویرایش عکس پروفایل پرسنل</span>
          <span class="text-xs text-slate-500 font-mono">Drag, Drop & Resizable Cropper</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">تصویر پرسنلی جدید</h3>
            
            <zen-image-crop 
              id="playground-imagecrop"
              label="آپلود تصویر کاربر" 
              aspect-ratio="1:1"
              required
              [attr.value]="croppedValue()"
              (change)="onChange($event)">
            </zen-image-crop>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button
                type="button"
                (click)="resetPlayground()"
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاکسازی بوم آپلود
              </button>
            </div>
          </div>

          <!-- Output Log Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>پیش‌نمایش قطعه برش خورده نهایی (Cropped Image Preview)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">Crop Result</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs flex flex-col items-center justify-center min-h-[200px] relative">
                @if (croppedValue()) {
                  <img [src]="croppedValue()" alt="تصویر نهایی" class="w-28 h-28 object-cover rounded-full border-2 border-indigo-500 bg-[#18181b]/40 p-1 shadow-lg" referrerpolicy="no-referrer" />
                  <p class="text-[9px] text-slate-500 font-mono mt-3 truncate w-full text-center">{{ croppedValue().substring(0, 45) }}...</p>
                } @else {
                  <span class="text-slate-600 text-center text-xs leading-relaxed">تنها کافیست تصویری را به ابزار مقابل اضافه کرده و پس از تنظیم ناحیه فوکوس، دکمه «برش و تایید» را کلیک کنید.</span>
                }
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 font-sans">جدول پارامترهای المان (zen-image-crop Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع دادگانی</th>
                <th class="p-3">مقدار پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیحات تکمیلی کامپوننت</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">'برش تصویر (Image Cropper)'</td>
                <td class="p-3">برچسب متنی اصلی نمایش داده شده بالای بخش فریم آپلودر</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">aspect-ratio</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">قفل هندسی کلاف برش بر اساس تناسب (مقدار '1:1' کلاف را به کادر مربعی قفل می‌کند)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">خروجی رشته Base64 تصویر فرآوری شده نهایی به همراه هدر دیتا</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی فرآیند بارگذاری با ممانعت از کلیک یا درگ لایه‌ها</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Usage Instructions -->
      <div class="my-8 space-y-4">
        <h2 class="text-lg font-semibold text-slate-100 mb-2">نمونه کد مستقیم Zenith</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="خواندن فایل با FileReader و رسم روی <canvas> تنها در مرورگر انجام و شنونده‌های window در disconnectedCallback حذف می‌شوند."
        a11yNote="ورودی انتخاب فایل دارای برچسب قابل فوکوس با کیبورد بوده و پیش‌نمایش خروجی با alt مناسب نمایش داده می‌شود."
        edgeNote="تصاویر با اندازه بزرگ پیش از تبدیل به Data URL به ابعاد بوم برش متناسب‌سازی می‌شوند تا مصرف حافظه کنترل شود."
      />
    </div>
  `
})
export class ZenImageCropDoc {
  readonly htmlSnippet = `<zen-image-crop
  label="تصویر کاور پست"
  aspect-ratio="1:1"
  required>
</zen-image-crop>`;
  croppedValue = signal('');

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    this.croppedValue.set(detail?.value || '');
  }

  resetPlayground() {
    this.croppedValue.set('');
    const el = document.getElementById('playground-imagecrop') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
