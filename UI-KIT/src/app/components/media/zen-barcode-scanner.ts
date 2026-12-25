import { Component, CUSTOM_ELEMENTS_SCHEMA, AfterViewInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-barcode-scanner-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">دوربین اسکنر بارکد (Barcode Scanner)</h1>
        <p class="text-slate-400">یک واسط مدرن با لایه گرافیکی شناور و هوشمند برای خواندن انواع بارکدها و کدهای QR به صورت آنی از روی دوربین دستگاه. با قابلیت استفاده از محیط وب به صورت پایدار و سریع.</p>
      </div>

      <!-- Live Demo Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">رابط درگاهی اسکن دوربین با لایه راهنما</h3>
        
        <div class="mt-6">
          <zen-barcode-scanner 
            id="qr-scanner-demo"
            formats='["qr_code","ean_13"]' 
            camera="environment" 
            beep 
            overlay>
          </zen-barcode-scanner>
        </div>
        
        <div class="mt-4 p-4 rounded-xl bg-slate-900 border border-slate-700 font-mono text-sm text-green-400 text-center min-h-[4rem] flex flex-col items-center justify-center transition-all duration-300" id="scan-result">
          <span class="text-slate-500 animate-pulse text-xs">در انتظار اسکن بارکد...</span>
        </div>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی دوربین اسکنر (HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-6 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">ایونت خواندن موفق بارکد (TS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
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
                <td class="py-2.5 font-mono text-xs text-indigo-400">formats</td>
                <td class="py-2.5">آرایه‌ای از فرمت‌های مجاز برای اسکن (مانند qr_code, ean_13)</td>
                <td class="py-2.5 text-xs">کدهای پرکاربرد</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">camera</td>
                <td class="py-2.5">انتخاب دوربین پشت دستگاه (environment) یا دوربین سلفی جلو (user).</td>
                <td class="py-2.5 text-xs">"environment"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">height</td>
                <td class="py-2.5">ارتفاع کنترل اسکنر که در صورت خالی بودن نسبت ۴ به ۳ و فول‌عرض حفظ می‌شود.</td>
                <td class="py-2.5 text-xs">"auto"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">beep</td>
                <td class="py-2.5">پخش یک هشدار صوتی استاندارد سریع (بوق ۸۸۰ هرتز) بلافاصله پس از اسکن موفق.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">overlay</td>
                <td class="py-2.5">ترسیم یک لایه گرافیکی پیکسلی تاریک با شبیه‌سازی حاشیه، انیمیشن لیزر و دکمه‌ها روی دوربین.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenBarcodeScannerDoc implements AfterViewInit {
  htmlExample = `
<zen-barcode-scanner
  id="qr-scanner"
  formats='["qr_code","ean_13","code_128"]'
  camera="environment"
  beep
  overlay>
</zen-barcode-scanner>
`;

  tsExample = `
document.getElementById('qr-scanner')!
  .addEventListener('zen-scan', (e: CustomEvent) => {
    
    // مقدار خام خوانده شده از بارکد
    console.log('بارکد:', e.detail.value);
    
    // نوع فرمت شناسایی شده (مثلا QR یا EAN_13)
    console.log('فرمت:', e.detail.format);
});
`;

  ngAfterViewInit() {
    if (typeof document === 'undefined') return;
    const scanner = document.getElementById('qr-scanner-demo');
    const resultDiv = document.getElementById('scan-result');
    
    if (scanner && resultDiv) {
      scanner.addEventListener('zen-scan', ((e: CustomEvent) => {
        resultDiv.innerHTML = `
          <span class="text-[10px] text-slate-400 uppercase tracking-widest pl-2 border-l border-slate-700/50 ml-2">${e.detail.format}</span>
          <span class="font-bold">${e.detail.value}</span>
        `;
        resultDiv.classList.add('bg-indigo-900/40', 'border-indigo-500/50');
        
        setTimeout(() => {
          resultDiv.classList.remove('bg-indigo-900/40', 'border-indigo-500/50');
        }, 800);
      }) as EventListener);
    }
  }
}
