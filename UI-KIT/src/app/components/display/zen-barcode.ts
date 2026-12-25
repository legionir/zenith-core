import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-barcode-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-105 mb-2">تولیدکننده بارکد خطی — Barcode</h1>
        <p class="text-slate-400">یک جزء پیشرفته و منعطف جهت ایجاد زنده انواع استانداردهای بارکد خطی (یک بعدی) شامل CODE128، EAN13، UPC و غیره سفارشی‌سازی ارتفاع، عرض ستون‌ها و نمایش مقدار عددی زیر سیستم به شکل گرافیک وکتور SVG.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        
        <!-- Live Preview Component -->
        <div class="lg:col-span-1 space-y-4 flex flex-col items-center">
          <h2 class="text-sm font-semibold text-slate-350 self-start">پیش‌نمایش آنلاین وب‌کامپوننت</h2>
          <div class="w-full bg-[#121214]/40 border border-[#27272A] p-6 rounded-xl min-h-[220px] flex flex-col justify-center items-center">
            
            <zen-barcode
              [attr.value]="playValue()"
              [attr.format]="playFormat()"
              [attr.display-value]="playDisplayValue() ? 'true' : 'false'"
              [attr.width]="playWidth()"
              [attr.height]="playHeight()">
            </zen-barcode>

          </div>
          
          <div class="w-full bg-[#18181B] border border-[#27272A]/50 rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">تگ والد تولید شده</h3>
            <pre class="bg-[#09090B] p-3 rounded font-mono text-xs text-indigo-350 overflow-x-auto text-left" dir="ltr">{{ generatedCode() }}</pre>
          </div>
        </div>

        <!-- Playground Controls -->
        <div class="lg:col-span-2 bg-[#121214]/60 border border-[#27272A] rounded-xl p-6 space-y-4">
          <h2 class="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <span class="material-icons text-indigo-400">tune</span>
            شخصی‌سازی ویژگی‌های بارکد
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Barcode Value -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">مقدار شناسه کالا (value):</span>
              <input type="text" [value]="playValue()" (input)="onValueChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-505 transition-colors">
              <span class="text-[10px] text-slate-500">نکته: فرمت EAN13 فقط اعداد ۱۳ رقمی را قبول می‌کند.</span>
            </div>

            <!-- Barcode Standard Format -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">استاندارد رمزگذاری (format):</span>
              <select [value]="playFormat()" (change)="onFormatChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-505 transition-colors">
                <option value="CODE128">CODE128 (عمومی - پیش‌فرض)</option>
                <option value="EAN13">EAN13 (استاندارد جهانی کالا - ۱۳ رقم عددی)</option>
                <option value="EAN8">EAN8 (استاندارد کالای کوچک - ۸ رقم عددی)</option>
                <option value="UPC">UPC (صادرات آمریکای شمالی - ۱۲ رقم عددی)</option>
              </select>
            </div>

            <!-- Unit Bar Width -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">ضخامت خطوط بارکد (width):</span>
              <input type="range" min="1" max="4" step="0.5" [value]="playWidth()" (input)="onWidthChange($event)" class="w-full h-1.5 bg-[#27272A] rounded-lg appearance-none cursor-pointer accent-indigo-500">
              <div class="text-[10px] text-slate-450 text-left font-mono" dir="ltr">{{ playWidth() }}px</div>
            </div>

            <!-- Barcode Height -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">ارتفاع بارکد خطی (height):</span>
              <input type="range" min="40" max="150" step="5" [value]="playHeight()" (input)="onHeightChange($event)" class="w-full h-1.5 bg-[#27272A] rounded-lg appearance-none cursor-pointer accent-indigo-500">
              <div class="text-[10px] text-slate-450 text-left font-mono" dir="ltr">{{ playHeight() }}px</div>
            </div>

            <!-- Display value switch -->
            <div class="space-y-1.5 flex flex-col justify-end">
              <label class="flex items-center gap-3 bg-[#18181B] p-4 rounded-lg border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors max-w-sm">
                <input type="checkbox" [checked]="playDisplayValue()" (change)="toggleDisplayValue()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                <div>
                  <span class="text-xs font-bold text-slate-205 block select-none">نمایش مقدار متنی زیر بارکد (display-value)</span>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Format guidelines -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">راهنمای انتخاب استاندارد بارکد خطی</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-400 leading-normal">
          <div class="space-y-2">
            <h3 class="text-slate-200 font-bold">۱. استاندارد جهانی کالا (EAN13):</h3>
            <p>این استاندارد بین‌المللی که پرکاربردترین قالب در فروشگاه‌های زنجیره‌ای ایران است، دقیقا به صورت یک شماره شناسه ۱۳ رقمی عددی تعریف می‌شود. رقم پایانی بر پایه محاسبات Checksum کنترل می‌شود؛ در صورتی که کاراکترهای حروف یا طول نامناسب وارد کنید، وب‌کامپوننت کادر خطای امن رندر خواهد کرد.</p>
          </div>
          <div class="space-y-2">
            <h3 class="text-slate-200 font-bold">۲. بارکد توسعه‌پذیر عمومی (CODE128):</h3>
            <p>یک استاندارد بسیار محبوب در بسته‌بندی، انبارداری و مرسولات پستی که محدودیتی روی طول کاراکتر نداشته و از تمامی کاراکترهای اسکی (حروف بزرگ و کوچک، اعداد و علائم خاص) پشتیبانی می‌کند. در موارد عدم اطمینان بهترین گزینه است.</p>
          </div>
        </div>
      </div>

      <!-- API Reference -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">جدول مرجع عملکردی (API Reference)</h2>
        
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute / Property</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد در توسعه</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">value</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">مقدار شناسه یا متنی که بارکد طبق آن تولید می‌شود.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">format</td>
                <td class="py-3 px-4 text-slate-300">string</td>
                <td class="py-3 px-4">"CODE128"</td>
                <td class="py-3 px-4 font-sans text-right">نوع استاندارد بارکد ("CODE128" | "EAN13" | "EAN8" | "UPC").</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">display-value</td>
                <td class="py-3 px-4 text-slate-300">boolean ("true" / "false")</td>
                <td class="py-3 px-4">"true"</td>
                <td class="py-3 px-4 font-sans text-right">کنترل نمایش مقدار خوانا در زیر خطوط بارکد.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">width</td>
                <td class="py-3 px-4 text-slate-300">number</td>
                <td class="py-3 px-4">2</td>
                <td class="py-3 px-4 font-sans text-right">ضریب پهنا و ابعاد هر خط تکی داخل سیستم بارکد.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">height</td>
                <td class="py-3 px-4 text-slate-300">number</td>
                <td class="py-3 px-4">75</td>
                <td class="py-3 px-4 font-sans text-right">ارتفاع خطوط گرافیکی بارکد بر پایه پیکسل.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code blocks and use cases wrapper -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">نحوه به کارگیری در HTML</h2>
        
        <zen-code-block language="html">
&lt;!-- به کارگیری بارکد محصول بر روی برچسب خرید --&gt;
&lt;zen-barcode
  value="6260195430030"
  format="EAN13"
  display-value="true"
  width="2"
  height="80"&gt;
&lt;/zen-barcode&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenBarcodeDoc {
  // Playground state signals
  readonly playValue = signal<string>('ZENITH-CODE-78');
  readonly playFormat = signal<string>('CODE128');
  readonly playDisplayValue = signal<boolean>(true);
  readonly playWidth = signal<string>('2');
  readonly playHeight = signal<string>('70');

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-barcode`;
    code += `\n  value="${this.playValue()}"`;
    code += `\n  format="${this.playFormat()}"`;
    code += `\n  display-value="${this.playDisplayValue() ? 'true' : 'false'}"`;
    code += `\n  width="${this.playWidth()}"`;
    code += `\n  height="${this.playHeight()}"`;
    code += `>\n</zen-barcode>`;
    return code;
  });

  onValueChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.playValue.set(target.value);
  }

  onFormatChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.playFormat.set(target.value);
    
    // Auto preset reasonable standard codes for EAN-13 / EAN-8 to prevent immediate validation error display
    if (target.value === 'EAN13') {
      this.playValue.set('6260123456789');
    } else if (target.value === 'EAN8') {
      this.playValue.set('55123457');
    } else if (target.value === 'UPC') {
      this.playValue.set('012345678905');
    } else {
      this.playValue.set('ZENITH-CODE-78');
    }
  }

  onWidthChange(event: Event) {
    this.playWidth.set((event.target as HTMLInputElement).value);
  }

  onHeightChange(event: Event) {
    this.playHeight.set((event.target as HTMLInputElement).value);
  }

  toggleDisplayValue() {
    this.playDisplayValue.update(v => !v);
  }
}
