import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-atom-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenAtom — کوچکترین واحد State</h1>
        <p class="text-slate-600 dark:text-slate-400">یک ابزار مینیمال، قدرتمند و بدون وابستگی برای مدیریت وضعیت واکنشی</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          سیستم مدیریت وضعیت زنیث بر اساس مفهوم <strong>اتم (Atom)</strong> طراحی شده است. هر اتم یک واحد داده واکنش‌گرا است که بدون نیاز به Zone.js یا کتابخانه‌های سنگین، تغییرات خود را به مشترکان اعلان می‌کند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="atomSnippet" language="typescript"></zen-code-block>

        <div class="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-4 text-sm text-indigo-800 dark:text-indigo-300 mt-6">
          <strong class="font-medium text-indigo-900 dark:text-indigo-200">الگوی پیشنهادی:</strong> زمانی که مقدار جدید به مقدار قبلی وابسته است از متد <code dir="ltr">counterAtom.update(prev => prev + 1)</code> استفاده کنید.
        </div>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="اتم‌های وضعیت بدون نیاز به DOM کار می‌کنند و می‌توان مقدار اولیه آن‌ها را روی سرور نیز خواند و مقداردهی کرد."
          edgeNote="همیشه تابع unsubscribe بازگشتی از subscribe را هنگام خروج از کامپوننت صدا بزنید تا نشت حافظه رخ ندهد."
        />
      </div>
    </div>
  `
})
export class ZenAtomDoc {
  readonly atomSnippet = `import { atom } from '@zenith/index';

export const counterAtom = atom(0);

console.log(counterAtom.get()); // 0
counterAtom.set(10);
counterAtom.update((prev) => prev + 1);

const unsubscribe = counterAtom.subscribe((newValue) => {
  console.log('Value changed:', newValue);
});
unsubscribe();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'atom<T>(initialValue, options?)', kind: 'Method', type: 'Atom<T>', defaultValue: '-', description: 'ایجاد یک اتم جدید با مقدار اولیه و پشتیبانی اختیاری از persistence' },
    { name: 'atom.get()', kind: 'Method', type: 'T', defaultValue: '-', description: 'خواندن مقدار فعلی اتم' },
    { name: 'atom.set(value)', kind: 'Method', type: 'void', defaultValue: '-', description: 'تنظیم مقدار جدید و اطلاع‌رسانی در صورت تغییر' },
    { name: 'atom.update(fn)', kind: 'Method', type: 'void', defaultValue: '-', description: 'به‌روزرسانی مقدار بر پایه مقدار قبلی' },
    { name: 'atom.subscribe(listener)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'ثبت شنونده تغییر و دریافت تابع لغو اشتراک' }
  ];
}
export default ZenAtomDoc;
