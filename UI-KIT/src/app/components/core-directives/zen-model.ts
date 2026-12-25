import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-model-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-model</h1>
        <p class="text-slate-600 dark:text-slate-400">اتصال دوطرفه میان لایه منطق و کنترل‌های فرم (Two-way Data Binding)</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          دایرکتیو <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">zen-model</code> مقدار فیلدهای <code dir="ltr">input</code>، <code dir="ltr">select</code> و <code dir="ltr">textarea</code> را به صورت دوطرفه با اتم‌های وضعیت همگام می‌کند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">مثال کاربردی</h3>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="مقدار اولیه اتم در کلاینت روی فیلد فرم اعمال می‌شود و اتصال رویداد تنها در مرورگر انجام می‌گیرد."
          a11yNote="برای دسترس‌پذیری فرم، فیلد متصل به zen-model را با صفت id و label مناسب همراه کنید."
        />
      </div>
    </div>
  `
})
export class ZenModelDoc {
  readonly htmlSnippet = `<label for="username-field">نام کاربری</label>
<input id="username-field" type="text" zen-model="username" />`;

  readonly tsSnippet = `import { atom, ZenReactive } from '@zenith/index';

const usernameAtom = atom('کاربر مهمان');
const dispose = ZenReactive.applyModel(document.body, { username: usernameAtom });
// dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-model', kind: 'Attribute', type: 'string', defaultValue: '-', description: 'نام کلید اتم متناظر برای همگام‌سازی دوطرفه مقدار فرم' },
    { name: 'ZenReactive.applyModel(root, map)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'فعال‌سازی بایندینگ دوطرفه و بازگرداندن تابع لغو شنونده‌ها' }
  ];
}
export default ZenModelDoc;
