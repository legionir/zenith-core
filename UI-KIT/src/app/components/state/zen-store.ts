import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-store-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenStore — استور پیشرفته</h1>
        <p class="text-slate-600 dark:text-slate-400">مدیریت وضعیت‌های چندبخشی و ساختاریافته با به‌روزرسانی‌های جزئی</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          ابزار <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">createStore</code> برای نگهداری آبجکت‌های وضعیت پیچیده (مانند اطلاعات کاربر، فرم‌ها یا سبد خرید) همراه با پشتیبانی از آپدیت مقطعی و بررسی تساوی ساخته شده است.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="storeSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="استورها را برای هر درخواست SSR به صورت مستقل بسازید یا پس از اتمام عملیات ریست کنید تا داده بین کاربران نشت نکند."
          edgeNote="آپدیت مقطعی با مقایسه کلیدها از اعلان تغییرات غیرضروری جلوگیری می‌کند."
        />
      </div>
    </div>
  `
})
export class ZenStoreDoc {
  readonly storeSnippet = `import { createStore } from '@zenith/index';

const userStore = createStore({
  id: 1,
  name: 'Ali',
  theme: 'dark'
});

const unsub = userStore.subscribe((newState) => {
  console.log('Store updated:', newState);
});

userStore.set({ theme: 'light' });
userStore.set((state) => ({ name: state.name + ' Rezaei' }));
unsub();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'createStore<T>(initialState, options?)', kind: 'Method', type: 'ZenStore<T>', defaultValue: '-', description: 'ایجاد استور شیءمحور با قابلیت به‌روزرسانی مقطعی' },
    { name: 'store.get()', kind: 'Method', type: 'T', defaultValue: '-', description: 'دریافت وضعیت فعلی استور' },
    { name: 'store.set(partialOrUpdater)', kind: 'Method', type: 'void', defaultValue: '-', description: 'به‌روزرسانی بخشی از فیلدهای استور با آبجکت یا تابع' },
    { name: 'store.subscribe(listener)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'ثبت شنونده تغییرات استور' }
  ];
}
export default ZenStoreDoc;
