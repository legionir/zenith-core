import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-selector-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenSelector — مشتق‌گیری از Atom</h1>
        <p class="text-slate-600 dark:text-slate-400">ساخت وضعیت‌های ترکیبی و محاسبه‌شده به صورت خودکار</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          ابزار <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">selector</code> وابستگی‌های خود را به صورت خودکار کشف کرده و تنها زمانی که اتم‌های ورودی تغییر کنند مقدار مشتق‌شده را بازمحاسبه می‌کند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="selectorSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="سلکتورها محاسبات خالص حافظه هستند و در اجرای SSR به صورت هم‌گام و ایمن مقداردهی می‌شوند."
          edgeNote="از ایجاد حلقه وابستگی متقابل بین دو سلکتور خودداری کنید."
        />
      </div>
    </div>
  `
})
export class ZenSelectorDoc {
  readonly selectorSnippet = `import { atom, selector } from '@zenith/index';

const priceAtom = atom(100);
const discountAtom = atom(10);

const finalPriceSelector = selector({
  get: ({ get }) => {
    const originalPrice = get(priceAtom);
    const discount = get(discountAtom);
    return originalPrice - originalPrice * (discount / 100);
  }
});

console.log(finalPriceSelector.get()); // 90
priceAtom.set(200);
console.log(finalPriceSelector.get()); // 180`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'selector({ get })', kind: 'Method', type: 'Subscribable<T>', defaultValue: '-', description: 'ایجاد مقدار محاسبه‌شده واکنشی از یک یا چند اتم' },
    { name: 'selector.get()', kind: 'Method', type: 'T', defaultValue: '-', description: 'خواندن آخرین مقدار کش‌شده یا بازمحاسبه آن' },
    { name: 'selector.subscribe(fn)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اشتراک در تغییرات مقدار خروجی سلکتور' }
  ];
}
export default ZenSelectorDoc;
