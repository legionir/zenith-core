import { ChangeDetectionStrategy, Component, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { zenEventBus } from '@zenith/core/zen-event-bus';

@Component({
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-event-bus-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-6">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenEventBus — اتوبوس رویداد</h1>
        <p class="text-slate-600 dark:text-slate-400">سیستم انتشار/اشتراک (Pub/Sub) سراسری و بی‌نیاز از چارچوب</p>
      </div>

      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] flex flex-wrap items-center justify-between gap-3">
        <button type="button" (click)="emitSample()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium cursor-pointer">
          انتشار رویداد آزمایشی
        </button>
        <span class="text-xs font-mono text-emerald-600 dark:text-emerald-400" dir="ltr">{{ lastEvent() }}</span>
      </div>

      <zen-doc-api-table title="جدول API کلاس ZenEventBus" [rows]="apiRows" />

      <div class="space-y-3">
        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="snippet" language="typescript" />
      </div>

      <zen-doc-notes
        ssrNote="zenEventBus بدون وابستگی به مرورگر عمل می‌کند؛ از آن در SSR فقط در محدوده یک عملیات استفاده کنید."
        edgeNote="برای جلوگیری از نشت حافظه، تابع unsubscribe بازگشتی از متد on() را حتماً در ngOnDestroy فراخوانی کنید."
      />
    </div>
  `,
})
export class ZenEventBusDoc implements OnDestroy {
  readonly lastEvent = signal('در انتظار رویداد...');
  private readonly unsub = zenEventBus.on('DOC_PING', (payload: unknown) => {
    this.lastEvent.set(`DOC_PING: ${JSON.stringify(payload)}`);
  });

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zenEventBus.on(event, listener)', kind: 'Method', type: '() => void', defaultValue: '—', description: 'اشتراک در یک کانال رویداد (یا "*" برای همه رویدادها)' },
    { name: 'zenEventBus.emit(event, payload?)', kind: 'Method', type: 'void', defaultValue: '—', description: 'انتشار همزمان رویداد برای تمامی مشترکان فعال' },
    { name: 'zenEventBus.off(event, listener)', kind: 'Method', type: 'void', defaultValue: '—', description: 'حذف دستی یک شنونده از کانال رویداد' },
  ];

  readonly snippet = `import { zenEventBus } from '@zenith/core/zen-event-bus';

const unsubscribe = zenEventBus.on('USER_LOGIN', (userData) => {
  console.log('User logged in!', userData);
});

zenEventBus.emit('USER_LOGIN', { id: 1, name: 'Reza' });
unsubscribe();`;

  emitSample(): void {
    zenEventBus.emit('DOC_PING', { seq: Math.floor(Math.random() * 100) });
  }

  ngOnDestroy(): void {
    this.unsub();
  }
}
