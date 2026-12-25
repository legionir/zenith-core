import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { ZenNotificationService } from '@zenith/angular';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-swipeout-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">کشیدن آیتم (zen-swipeout)</h1>
        <p class="text-slate-600 dark:text-slate-400">کشیدن آیتم‌های لیست به چپ یا راست برای نمایش اکشن‌های سریع</p>
      </div>

      <section class="max-w-md w-full mx-auto space-y-2">
        <div class="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>آیتم را بکشید یا دکمه‌ها را امتحان کنید</span>
          <span>آخرین عملیات: {{ lastAction() }}</span>
        </div>
        <zen-list>
          <zen-swipeout>
            <button type="button" (click)="onDelete()" class="zen-swipeout-left bg-red-500 text-white w-20 flex items-center justify-center font-medium cursor-pointer border-0">حذف</button>
            <zen-list-item title="آیتم قابل کشیدن" description="به راست یا چپ بکشید" icon="swipe"></zen-list-item>
            <button type="button" (click)="onSave()" class="zen-swipeout-right bg-blue-500 text-white w-20 flex items-center justify-center font-medium cursor-pointer border-0">ذخیره</button>
          </zen-swipeout>
        </zen-list>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="codeExample"></zen-code-block>
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده‌های pointer/touch و محاسبات جابجایی پس از اتصال کامپوننت در مرورگر اجرا و در disconnectedCallback آزاد می‌شوند."
        a11yNote="دکمه‌های اکشن چپ و راست از تگ بومی <button type='button'> استفاده می‌کنند تا با کیبورد نیز قابل فعال‌سازی باشند."
        edgeNote="برای عملکرد صحیح، کلاس‌های zen-swipeout-left و zen-swipeout-right باید عرض مشخص (مثلا w-20) داشته باشند."
      />
    </div>
  `,
})
export class ZenSwipeoutDoc {
  private readonly notifications = inject(ZenNotificationService);
  readonly lastAction = signal('هیچ‌کدام');

  readonly codeExample = `<zen-list>
  <zen-swipeout>
    <button type="button" class="zen-swipeout-left w-20 bg-red-500 text-white">حذف</button>
    <zen-list-item title="آیتم" icon="swipe"></zen-list-item>
    <button type="button" class="zen-swipeout-right w-20 bg-blue-500 text-white">ذخیره</button>
  </zen-swipeout>
</zen-list>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '.zen-swipeout-left', kind: 'Slot', type: 'CSS class slot', defaultValue: '-', description: 'کانتینر دکمه‌های اکشن در سمت چپ آیتم.' },
    { name: '.zen-swipeout-right', kind: 'Slot', type: 'CSS class slot', defaultValue: '-', description: 'کانتینر دکمه‌های اکشن در سمت راست آیتم.' },
  ];

  onDelete(): void {
    this.lastAction.set('حذف');
    this.notifications.error('آیتم حذف شد.');
  }

  onSave(): void {
    this.lastAction.set('ذخیره');
    this.notifications.success('آیتم ذخیره شد.');
  }
}
