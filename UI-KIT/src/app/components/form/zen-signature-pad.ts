import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, PLATFORM_ID, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-signature-pad-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-signature-pad&gt;</h1>
        <p class="text-slate-400">فیلد امضای دیجیتال لمسی تعاملی (HTML5 Interactive Canvas Signature Pad) سازگار با صفحات لمسی و دسکتاپ، خروجی آنلاین فرمت تصویر پایه Base64، مدیریت پهنا و رنگ قلم امضا، به همرا کالیبراسیون رزولوشن بر مبنای ResizeObserver جهت چلوگیری از کشیدگی تصاویر</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">امضای دیجیتال پیوست اسناد مالیاتی یا قرارداد تسویه</span>
          <span class="text-xs text-slate-500 font-mono">Interactive Vector Signature Canvas</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">امضا‌کننده مجاز حقوقی</h3>
            
            <zen-signature-pad 
              id="playground-signature"
              label="تایید نهایی و امضای دیجیتال" 
              color="#6366f1"
              linewidth="3"
              required
              [attr.value]="signatureValue()"
              (change)="onChange($event)">
            </zen-signature-pad>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button
                type="button"
                (click)="toggleColor()"
                class="px-3 py-1.5 rounded text-xs transition-colors cursor-pointer select-none border border-[#27272A] text-slate-300 hover:text-white">
                تغییر رنگ قلم: <span class="font-bold" [style.color]="brushColor()">{{ brushColor() === '#6366f1' ? 'یاسی' : 'سبز' }}</span>
              </button>
              <button
                type="button"
                (click)="resetPlayground()"
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاکسازی بوم
              </button>
            </div>
          </div>

          <!-- Output Log Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>نمای پیش‌نمایش تصویر خروجی (PNG Base64 Output)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">Image Preview</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs flex flex-col items-center justify-center min-h-[140px] relative">
                @if (signatureValue()) {
                  <img [src]="signatureValue()" alt="امضای دیجیتال" class="max-w-full max-h-[110px] object-contain border border-[#27272A] rounded bg-[#18181b]/40 p-2" referrerpolicy="no-referrer" />
                  <p class="text-[9px] text-slate-500 font-mono mt-2 truncate w-full text-center">{{ signatureValue().substring(0, 45) }}...</p>
                } @else {
                  <span class="text-slate-600 text-center text-xs">روی کادر مقابل با ماوس یا انگشت امضا درج کنید تا پیش‌نمایش آنی صادر شود.</span>
                }
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 font-sans">ویژگی‌های المان امضا (zen-signature-pad Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع کاراکتر</th>
                <th class="p-3">پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">'امضای الکترونیکی'</td>
                <td class="p-3">برچسب متنی زیبای نمایش داده شده بالای کلاف امضا</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">color</td>
                <td class="p-3">string</td>
                <td class="p-3">'#ffffff'</td>
                <td class="p-3">کد رنگی هگزادسیمال متناظر با قلم حرکت ترسیم (Stroke Style)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">linewidth</td>
                <td class="p-3">number | string</td>
                <td class="p-3">2</td>
                <td class="p-3">میزان پهنا یا ضخامت خط امضای کشیده شده روی بوم پیکسل</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">مقدار خروجی رشته تصویر پایه Base64 به محض پایان فرآیند حرکت قلم</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Usage Instructions -->
      <div class="my-8 space-y-4">
        <h2 class="text-lg font-semibold text-slate-100 mb-2">نمونه کد تعاملی به کارگیری مستقیم</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="ابعاد بوم رسم با ResizeObserver تنها در مرورگر تنظیم شده و در disconnectedCallback آزاد می‌شود."
        a11yNote="دکمه پاکسازی بوم امضا و برچسب توصیفی دارای پشتیبانی کامل از کیبورد و صفحه‌خوان هستند."
        edgeNote="برای جلوگیری از محو شدن امضا در تم روشن، رنگ قلم متضاد با پس‌زمینه انتخاب کنید."
      />
    </div>
  `
})
export class ZenSignaturePadDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  readonly htmlSnippet = `<zen-signature-pad
  label="امضای خریدار"
  color="#10B981"
  linewidth="4"
  required>
</zen-signature-pad>`;
  signatureValue = signal('');
  brushColor = signal('#6366f1');

  ngAfterViewInit() {
    this.updateElementOptions();
  }

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    this.signatureValue.set(detail?.value || '');
  }

  toggleColor() {
    const nextCol = this.brushColor() === '#6366f1' ? '#10b981' : '#6366f1';
    this.brushColor.set(nextCol);
    this.updateElementOptions();
  }

  private updateElementOptions() {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = document.getElementById('playground-signature');
    if (el) {
      el.setAttribute('color', this.brushColor());
    }
  }

  resetPlayground() {
    this.signatureValue.set('');
    const el = document.getElementById('playground-signature') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
