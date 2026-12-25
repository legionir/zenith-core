import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-effect-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenEffect — اثرات جانبی</h1>
        <p class="text-slate-600 dark:text-slate-400">مدیریت خودکار اثرات جانبی هم‌زمان با تغییر اتم‌ها و استورها</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          ابزار <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">effect</code> وابستگی‌های خوانده‌شده توسط تابع <code dir="ltr">get</code> را به صورت خودکار ردیابی می‌کند و با هر تغییر در آن‌ها، اثر جانبی را همراه با پاکسازی قبلی اجرا می‌نماید.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="effectSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="از دستکاری مستقیم document/window در داخل effect روی سرور بدون شرط محیط مرورگر خودداری کنید."
          edgeNote="توقف افکت با فراخوانی تابع cleanup بازگشتی، تمام اشتراک‌های ثبت‌شده به وابستگی‌ها را بلافاصله لغو می‌کند."
        />
      </div>
    </div>
  `
})
export class ZenEffectDoc {
  readonly effectSnippet = `import { atom, effect } from '@zenith/index';

const themeAtom = atom('dark');

const cleanup = effect(({ get }) => {
  const currentTheme = get(themeAtom);
  document.documentElement.setAttribute('data-theme', currentTheme);

  return () => {
    console.log('Cleanup before next run or destroy');
  };
});

themeAtom.set('light');
cleanup();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'effect(fn, options?)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اجرای واکنشی تابع اثر جانبی و بازگرداندن تابع توقف کامل' },
    { name: 'get(subscribable)', kind: 'API', type: '<T>(s: Subscribable<T>) => T', defaultValue: '-', description: 'خواندن مقدار وابستگی و ثبت خودکار آن برای اجرای مجدد افکت' }
  ];
}
export default ZenEffectDoc;
