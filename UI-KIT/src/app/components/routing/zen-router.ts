import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-router-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">تعریف مسیرها (ZenRouter)</h1>
        <p class="text-slate-600 dark:text-slate-400">سیستم مسیریابی داخلی بدون وابستگی با پشتیبانی از پارامترها و گارد مسیر</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          کلاس <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">ZenRouter</code> مسیریابی برنامه‌های تک‌صفحه‌ای (SPA) را با تطبیق مسیرهای پارامتریک و رندر خودکار در المان خروجی (Outlet) مدیریت می‌کند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="routerSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="در اپلیکیشن‌های Angular تمام مسیرهای صفحه توسط Angular Router و مسیرهای SSR مدیریت می‌شوند؛ از ZenRouter برای ویجت‌ها یا ماژول‌های وانیلا استفاده کنید."
          edgeNote="تطبیق مسیرها از پارامترهای پویا (:id) و مسیر پیش‌فرض (*) پشتیبانی می‌کند."
        />
      </div>
    </div>
  `
})
export class ZenRouterDoc {
  readonly routerSnippet = `import { zenRouter } from '@zenith/index';

zenRouter.register([
  { path: '/', component: 'home-page' },
  { path: '/users/:id', component: 'user-detail' },
  { path: '/admin', component: 'admin-panel', guard: () => true }
]);

const appRoot = document.getElementById('app-root');
if (appRoot) zenRouter.setOutlet(appRoot);

const unsubscribe = zenRouter.subscribe((path) => {
  console.log('Navigated to:', path);
});
// unsubscribe();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zenRouter.register(routes)', kind: 'Method', type: 'void', defaultValue: '-', description: 'ثبت آرایه مسیرها، کامپوننت هدف و گارد دسترسی' },
    { name: 'zenRouter.setOutlet(el)', kind: 'Method', type: 'void', defaultValue: '-', description: 'تعیین المان میزبان برای رندر کامپوننت مسیر فعال' },
    { name: 'zenRouter.navigate(path)', kind: 'Method', type: 'Promise<boolean>', defaultValue: '-', description: 'انتقال به مسیر جدید و اجرای گاردهای مسیر' },
    { name: 'zenRouter.subscribe(listener)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اشتراک در رویداد تغییر مسیر فعال' }
  ];
}
export default ZenRouterDoc;
