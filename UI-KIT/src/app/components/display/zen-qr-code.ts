import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-qr-code-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-105 mb-2">تولیدکننده رمز پاسخ سریع — QR Code</h1>
        <p class="text-slate-400">یک جزء فوق‌العاده سبک، سریع و رسپانسیو برای تولید زنده انواع کدرمزهای دو بعدی (QR Codes) دارای قابلیت شخصی‌سازی ابعاد، لایه تصحیح خطا (Error Correction)، و حک دکمه یا لوگوی کسب‌و‌کار در مرکز کد به همراه قاب محافظ.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        
        <!-- Live Preview Component -->
        <div class="lg:col-span-1 space-y-4 flex flex-col items-center">
          <h2 class="text-sm font-semibold text-slate-350 self-start">خروجی گرافیکی وب‌کامپوننت</h2>
          <div class="w-full bg-[#121214]/40 border border-[#27272A] p-6 rounded-xl min-h-[260px] flex flex-col justify-center items-center">
            
            <zen-qr-code 
              [attr.value]="playValue()"
              [attr.size]="playSize()"
              [attr.error-correction]="playEC()"
              [attr.logo]="playLogo() ? '/favicon.ico' : null"
              [attr.logo-size]="playLogoSize()">
            </zen-qr-code>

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
            ابزارهای شخصی‌سازی و مقادیر ورودی
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- QR Code Value -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">متن یا لینک مقصد (value):</span>
              <input type="text" [value]="playValue()" (input)="onValueChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors" placeholder="https://example.com/payment">
            </div>

            <!-- QR Code Dimension Size -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">اندازه به پیکسل (size):</span>
              <input type="range" min="120" max="280" step="10" [value]="playSize()" (input)="onSizeChange($event)" class="w-full h-1.5 bg-[#27272A] rounded-lg appearance-none cursor-pointer accent-indigo-505">
              <div class="text-[10px] text-slate-450 text-left font-mono" dir="ltr">{{ playSize() }}px</div>
            </div>

            <!-- Error Correction Level -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">درجه تصحیح خطا (error-correction):</span>
              <select [value]="playEC()" (change)="onECChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="L">سطح L (پایین - ۷٪ بازسازی)</option>
                <option value="M">سطح M (متوسط - ۱۵٪ بازسازی)</option>
                <option value="Q">سطح Q (بالا - ۲۵٪ بازسازی)</option>
                <option value="H">سطح H (بسیار بالا - ۳۰٪ بازسازی - پیشنهاد لوگو)</option>
              </select>
            </div>

            <!-- Center Logo Options -->
            <div class="space-y-3 pt-4">
              <!-- Toggle Logo Overlay -->
              <label class="flex items-center gap-3 bg-[#18181B] p-2.5 rounded border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors">
                <input type="checkbox" [checked]="playLogo()" (change)="toggleLogo()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                <div>
                  <span class="text-xs font-semibold text-slate-205 block select-none">درج نماد مرکزی (favicon.ico Logo)</span>
                </div>
              </label>

              <!-- Logo Space Size slider (only if logo is enabled) -->
              @if (playLogo()) {
                <div class="space-y-1.5">
                  <span class="text-xs font-semibold text-slate-400">اندازه نماد میانی (logo-size):</span>
                  <input type="range" min="20" max="60" step="4" [value]="playLogoSize()" (input)="onLogoSizeChange($event)" class="w-full h-1 bg-[#27272A] rounded-lg appearance-none cursor-pointer accent-indigo-500">
                  <div class="text-[10px] text-slate-400 text-left font-mono" dir="ltr">{{ playLogoSize() }}px</div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Detail Box on Levels -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">سطوح تصحیح خطای کد QR چیست؟</h2>
        <p class="text-xs text-slate-400 leading-relaxed mb-4">مکانیزم تصحیح خطا در کدهای QR بر پایه الگوریتم ریاضی Reed-Solomon طراحی گردیده تا در صورت مخدوش شدن، بریدگی، یا خم شدگی فیزیکی کاغذ بارکد، اسکنر گوشی همچنان قادر به دکد کردن اطلاعات باشد:</p>
        <ul class="space-y-2 text-xs text-slate-400 leading-normal">
          <li><strong>M (Medium)</strong>: انتخاب پیش‌فرض و استاندارد که تعادل فوق‌العاده میان کیفیت رندر و حجم سلول‌های ریز کد ایجاد می‌کند.</li>
          <li><strong>H (High)</strong>: بالاترین محافظ اسکن که به توسعه‌دهنده اجازه می‌دهد تا ۳۰٪ از سطح کلید کد را مخدوش یا لوگوی اختصاصی شرکت را در بخش مرکزی کد حک نماید بدون آن‌که اختلالی در رفتار خوانش ایجاد شود.</li>
        </ul>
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
                <td class="py-3 px-4 font-sans text-right">آدرس URL یا متن خامی که قالب ستون‌های مشکی QR را می‌سازد.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">size</td>
                <td class="py-3 px-4 text-slate-300">number</td>
                <td class="py-3 px-4">160</td>
                <td class="py-3 px-4 font-sans text-right">اندازه کلی طول و عرض مربع خروجی بر حسب پیکسل.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">error-correction</td>
                <td class="py-3 px-4 text-slate-300">"L" | "M" | "Q" | "H"</td>
                <td class="py-3 px-4">"H"</td>
                <td class="py-3 px-4 font-sans text-right">درجه بقاء و مقاومت در برابر مخدوش شدن سطوح کدرمز.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">logo</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">آدرس تصویر یا لوگو برای درج در لایه مرکزی کد.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">logo-size</td>
                <td class="py-3 px-4 text-slate-300">number</td>
                <td class="py-3 px-4">36</td>
                <td class="py-3 px-4 font-sans text-right">قطر لوگوی درج شده در مرکز QR (پیشنهاد می‌شود حداکثر ۲۵٪ کل ابعاد باشد).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code blocks and use cases wrapper -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">نحوه به کارگیری در HTML</h2>
        
        <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
      </div>

      <zen-doc-notes
        ssrNote="رندر بوم SVG/Canvas در مرورگر و پس از اتصال المان انجام می‌شود و از تغییر DOM در SSR پرهیز شده است."
        a11yNote="برای بارکدهای قابل اسکن، توضیح متنی یا لینک معادل قابل کلیک را جهت دسترس‌پذیری کاربران کم‌بینا قرار دهید."
        edgeNote="هنگام درج لوگوی مرکزی، سطح error-correction روی H و اندازه لوگو حداکثر ۲۵٪ کل کد تنظیم شود تا خوانایی حفظ گردد."
      />
    </div>
  `
})
export class ZenQrCodeDoc {
  readonly htmlSnippet = `<!-- به کارگیری درگاه پرداخت الکترونیکی با لوگوی سفارشی -->
<zen-qr-code
  value="https://zarinpal.com/pay/v1/98421"
  size="220"
  error-correction="H"
  logo="/assets/brand/zarinpal-icon.png"
  logo-size="44">
</zen-qr-code>`;
  // Playground state signals
  readonly playValue = signal<string>('https://google.com/search?q=Zenith+UI');
  readonly playSize = signal<string>('180');
  readonly playEC = signal<string>('H');
  readonly playLogo = signal<boolean>(true);
  readonly playLogoSize = signal<string>('36');

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-qr-code`;
    code += `\n  value="${this.playValue()}"`;
    code += `\n  size="${this.playSize()}"`;
    code += `\n  error-correction="${this.playEC()}"`;
    if (this.playLogo()) {
      code += `\n  logo="/favicon.ico"`;
      code += `\n  logo-size="${this.playLogoSize()}"`;
    }
    code += `>\n</zen-qr-code>`;
    return code;
  });

  onValueChange(event: Event) {
    this.playValue.set((event.target as HTMLInputElement).value);
  }

  onSizeChange(event: Event) {
    this.playSize.set((event.target as HTMLInputElement).value);
  }

  onECChange(event: Event) {
    this.playEC.set((event.target as HTMLSelectElement).value);
  }

  toggleLogo() {
    this.playLogo.update(v => !v);
  }

  onLogoSizeChange(event: Event) {
    this.playLogoSize.set((event.target as HTMLInputElement).value);
  }
}
