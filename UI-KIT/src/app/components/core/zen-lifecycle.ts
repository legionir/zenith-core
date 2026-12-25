import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-lifecycle-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenLifecycle — چرخه حیات</h1>
        <p class="text-slate-600 dark:text-slate-400">یکپارچه‌سازی و مدیریت چرخه حیات و جلوگیری از نشت حافظه</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          کلاس <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">ZenLifecycle</code> راهکاری مستقل برای ثبت توابع Mount و پاکسازی خودکار تایمرها، رویدادها و اشتراک‌ها هنگام Unmount فراهم می‌کند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="lifecycleSnippet" language="typescript"></zen-code-block>

        <div class="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-4 text-sm text-indigo-800 dark:text-indigo-300 mt-6">
          <strong class="font-medium text-indigo-900 dark:text-indigo-200">الگوی پیاده‌سازی:</strong> با بازگرداندن تابع Cleanup از <code dir="ltr">onMount</code> یا ثبت آن در <code dir="ltr">onDestroy</code>، هیچ شنونده‌ای پس از حذف المان در حافظه باقی نمی‌ماند.
        </div>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="کلاس ZenLifecycle فاقد وابستگی مستقیم به DOM است و در SSR بدون خطا نمونه‌سازی و پاکسازی می‌شود."
          edgeNote="فراخوانی مجدد destroy() امن (Idempotent) است و تمام پاکسازی‌های ثبت‌شده را فقط یک بار اجرا می‌کند."
        />
      </div>
    </div>
  `
})
export class ZenLifecycleDoc {
  readonly lifecycleSnippet = `import { ZenLifecycle } from '@zenith/index';

const lifecycle = new ZenLifecycle();

lifecycle.onMount(() => {
  const timer = setInterval(() => console.log('tick'), 1000);
  return () => clearInterval(timer);
});

lifecycle.mount();
// در زمان خروج:
lifecycle.destroy();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'onMount(callback)', kind: 'Method', type: 'void', defaultValue: '-', description: 'ثبت هوک اتصال و دریافت تابع اختیاری cleanup به عنوان خروجی' },
    { name: 'onDestroy(cleanup)', kind: 'Method', type: 'void', defaultValue: '-', description: 'ثبت مستقیم تابع پاکسازی برای اجرا هنگام نابودی چرخه حیات' },
    { name: 'mount()', kind: 'Method', type: 'void', defaultValue: '-', description: 'اجرای هوک‌های ثبت‌شده و جمع‌آوری توابع cleanup' },
    { name: 'destroy()', kind: 'Method', type: 'void', defaultValue: '-', description: 'اجرای تمام توابع پاکسازی و آزادسازی کامل منابع' }
  ];
}
export default ZenLifecycleDoc;
