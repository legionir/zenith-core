import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-popup-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">پنجره پاپ‌آپ تعاملی (Interactive Popup)</h1>
        <p class="text-slate-400">یک پنجره شناور سبک برای نمایش کدهای تخفیف، بنرهای تبلیغاتی، و اعلان‌های سریع با کنترل کامل صفت بک‌دراپ</p>
      </div>

      <!-- Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">پیش‌نمایش زنده پاپ‌آپ</h3>
        <p class="text-xs text-slate-500 mb-4 text-right">با زدن دکمه زیر، پاپ‌آپ کوپن تخفیف نمونه پدیدار می‌شود که صفت بستن با کلیک روی پس‌زمینه (close-on-backdrop) روی آن فعال است.</p>

        <div class="flex flex-wrap gap-2">
          <button type="button" (click)="openPopup()" class="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-md shadow-indigo-500/10">
            نمایش پاپ‌آپ تخفیف ویژه
          </button>
        </div>
      </div>

      <!-- Declarative Popup element -->
      <zen-popup id="doc-promo-popup" close-on-backdrop width="360px" (zen-copied)="onCopied($event)">
        <div class="p-6 text-center">
          <div class="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mx-auto mb-3">
            <span class="material-icons text-indigo-500 text-2xl">card_giftcard</span>
          </div>
          <h2 class="text-xl font-bold text-slate-800 dark:text-slate-100">کد تخفیف ویژه!</h2>
          <p class="text-slate-500 dark:text-slate-400 text-sm mt-2">با کد زیر برای خریدهای اول خود <strong>۲۰٪ تخفیف</strong> دریافت کنید.</p>
          
          <div class="my-4 p-2.5 bg-slate-50 dark:bg-[#18181b] border border-slate-155 dark:border-[#27272A] rounded-xl font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
            ZEN20
          </div>

          <button type="button" class="mt-2 w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-all"
                  zen-action="copy" data-text="ZEN20">
            کپی کردن کد تخفیف
          </button>

          <button type="button" class="mt-3.5 text-xs text-slate-400 hover:text-slate-350" zen-action="modal-close">نه ممنون، بعداً</button>
        </div>
      </zen-popup>

      <!-- Status banner -->
      @if (copiedCode) {
        <div class="p-3 bg-emerald-500/10 border border-emerald-555/20 text-emerald-400 rounded-xl text-xs font-medium text-center">
          رویداد کپی دریافت شد! کد تخفیف کپی شده: <strong>{{copiedCode}}</strong>
        </div>
      }

      <!-- Docs Code -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه تگ اچ‌تی‌ام‌ال</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <!-- API Attributes -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 mt-6">
        <h3 class="text-base font-semibold text-slate-250 mb-3 text-right">ویژگی‌ها و صفت‌ها (Attributes)</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs text-right">
                <th class="pb-2 font-semibold">صفت</th>
                <th class="pb-2 font-semibold">توضیحات</th>
                <th class="pb-2 font-semibold">مقدار پیش‌فرض</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">close-on-backdrop</td>
                <td class="py-2.5">در صورت تنظیم، کلیک بر روی ناحیه تیره پس‌زمینه باعث بستن پاپ‌آپ می‌شود.</td>
                <td class="py-2.5 text-xs">false</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">width</td>
                <td class="py-2.5">عرض حداکثر پنجره پاپ‌آپ را معین می‌کند (مانند 360px یا 400px).</td>
                <td class="py-2.5 text-xs">auto</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <zen-doc-notes
        ssrNote="نمایش، مدیریت کلیک بک‌دراپ و انتقال فوکوس تنها در محیط مرورگر و با متد show() فعال می‌شوند."
        a11yNote="بستن سریع با کلید Escape و کنترل بازگشت با ZenBackHandler به‌طور داخلی پشتیبانی می‌شود."
        edgeNote="برای جلوگیری از بیرون‌زدگی در موبایل (375px)، عرض پنجره به حداکثر 92vw محدود می‌شود."
      />
    </div>
  `
})
export class ZenPopupDoc {
  copiedCode = '';

  htmlExample = `
<zen-popup id="promo-popup" close-on-backdrop width="360px">
  <div class="p-6 text-center">
    <span class="material-icons text-indigo-500 text-4xl">gift</span>
    <h2 class="text-xl font-bold mt-3">کد تخفیف ویژه!</h2>
    <p class="text-slate-400 mt-2 text-sm">با کد <strong>ZEN20</strong> ۲۰٪ تخفیف بگیرید</p>
    
    <button class="mt-4 w-full py-2 bg-indigo-600 text-white rounded-xl"
            zen-action="copy" data-text="ZEN20">
      کپی کد تخفیف
    </button>
    <button zen-action="modal-close" class="mt-2 text-sm text-slate-500">نه ممنون</button>
  </div>
</zen-popup>

<script>
// نمایش پاپ آپ
document.getElementById('promo-popup').show();

// بستن پاپ آپ
document.getElementById('promo-popup').close();
</script>
`;

  openPopup() {
    const popup = document.getElementById('doc-promo-popup') as unknown as { show: () => void };
    if (popup) {
      popup.show();
    }
  }

  onCopied(event: Event) {
    const customEvent = event as CustomEvent<{ text: string }>;
    if (customEvent.detail) {
      this.copiedCode = customEvent.detail.text;
      setTimeout(() => {
        this.copiedCode = '';
      }, 3500);
    }
  }
}
