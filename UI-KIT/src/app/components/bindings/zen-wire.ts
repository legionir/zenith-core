import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-wire-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenWire — فرمان‌دهی اعلانی</h1>
        <p class="text-slate-600 dark:text-slate-400">اتصال یکپارچه اکشن‌ها و رویدادهای کاربری در DOM</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          ابزار <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">ZenWire</code> رویدادهای DOM را از طریق صفات اعلانی <code class="font-mono" dir="ltr">zen-on-*</code> به متدهای کانتکست متصل می‌کند و در زمان پاکسازی تمام شنونده‌ها را حذف می‌نماید.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="اتصال رویدادهای ZenWire.wireEvents در سمت مرورگر و هنگام مانت اجرا می‌شود و روی SSR اثری ندارد."
          edgeNote="تابع پاکسازی بازگردانده‌شده از wireEvents را هنگام Destroy فراخوانی کنید تا از نشت حافظه جلوگیری شود."
        />
      </div>
    </div>
  `
})
export class ZenWireDoc {
  readonly htmlSnippet = `<button type="button" zen-on-click="submitForm">تایید نهایی</button>`;

  readonly tsSnippet = `import { ZenWire } from '@zenith/index';

const context = {
  submitForm: (e: Event) => {
    e.preventDefault();
    console.log('Form Submitted!');
  }
};

const cleanup = ZenWire.wireEvents(document.body, context);
// cleanup();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenWire.wireEvents(root, context)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اتصال صفات zen-on-* زیرمجموعه root به متدهای context با پاکسازی امن' },
    { name: 'zen-on-{event}', kind: 'Attribute', type: 'string', defaultValue: '-', description: 'نام متد در context که هنگام رخداد رویداد اجرا می‌شود' }
  ];
}
export default ZenWireDoc;
