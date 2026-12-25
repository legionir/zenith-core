import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-reactive-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenReactive — مدل واکنشی فرم</h1>
        <p class="text-slate-600 dark:text-slate-400">بایندینگ دو-طرفه (Two-way Binding) بین ورودی‌ها و State</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          ابزار <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">ZenReactive</code> ارتباط دوطرفه بین کنترل‌های فرم و اتم‌های وضعیت را بدون نیاز به فریم‌ورک برقرار می‌کند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="اتصال ورودی‌های DOM با ZenReactive.applyModel تنها در مرورگر انجام می‌شود."
          a11yNote="حتماً برای المان‌های ورودی دارای zen-model از برچسب <label for> مناسب استفاده کنید."
        />
      </div>
    </div>
  `
})
export class ZenReactiveDoc {
  readonly htmlSnippet = `<label for="email-input">ایمیل</label>
<input id="email-input" type="email" zen-model="email" placeholder="ایمیل شما" />`;

  readonly tsSnippet = `import { atom, ZenReactive } from '@zenith/index';

const emailAtom = atom('');
const dispose = ZenReactive.applyModel(document.body, { email: emailAtom });

emailAtom.subscribe((val) => console.log('Email Input:', val));
// پس از خروج از صفحه:
dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenReactive.applyModel(root, models)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'برقراری اتصال دوطرفه بین فیلدهای [zen-model] و اتم‌ها با بازگرداندن تابع cleanup' },
    { name: 'zen-model', kind: 'Attribute', type: 'string', defaultValue: '-', description: 'نام کلید اتم در آبجکت مدل‌ها برای input، checkbox و select' }
  ];
}
export default ZenReactiveDoc;
