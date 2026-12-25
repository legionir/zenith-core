import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { zenDI } from '@zenith/core/zen-di';

@Component({
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-di-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-6">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenDI — تزریق وابستگی</h1>
        <p class="text-slate-600 dark:text-slate-400">یک سیستم Dependency Injection مینیمال و مستقل برای هسته زنیث</p>
      </div>

      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] flex flex-wrap items-center justify-between gap-3">
        <button type="button" (click)="testDI()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium cursor-pointer">
          آزمایش ثبت و بازیابی سرویس
        </button>
        <span class="text-xs font-mono text-emerald-600 dark:text-emerald-400" dir="ltr">{{ resolvedValue() }}</span>
      </div>

      <zen-doc-api-table title="جدول API کانتینر ZenDI" [rows]="apiRows" />

      <div class="space-y-3">
        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="snippet" language="typescript" />
      </div>

      <zen-doc-notes
        ssrNote="توجه در SSR: کانتینر Singleton است؛ برای داده‌های اختصاصی هر درخواست در سرور از Injector اختصاصی انگولار استفاده کنید."
        edgeNote="واکشی سرویس ثبت‌نشده خطای توصیفی صادر می‌کند؛ از has(token) برای بررسی ایمن پیش از resolve استفاده نمایید."
      />
    </div>
  `,
})
export class ZenDIDoc {
  readonly resolvedValue = signal('آماده برای تست');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zenDI.provide(token, instance)', kind: 'Method', type: 'void', defaultValue: '—', description: 'ثبت یک نمونه یا سرویس تحت توکن رشته‌ای یا سمبل' },
    { name: 'zenDI.resolve<T>(token)', kind: 'Method', type: 'T', defaultValue: '—', description: 'دریافت نمونه ثبت‌شده با استنتاج نوع ژنریک' },
    { name: 'zenDI.has(token)', kind: 'Method', type: 'boolean', defaultValue: 'false', description: 'بررسی وجود توکن در کانتینر پیش از resolve' },
  ];

  readonly snippet = `import { zenDI } from '@zenith/core/zen-di';

class Logger {
  log(msg: string): void {
    console.log(msg);
  }
}

zenDI.provide('LOGGER', new Logger());
const logger = zenDI.resolve<Logger>('LOGGER');
logger.log('Hello Zenith DI!');`;

  testDI(): void {
    zenDI.provide('DEMO_SERVICE', { status: 'ready', ts: Date.now() });
    const item = zenDI.resolve<{ status: string; ts: number }>('DEMO_SERVICE');
    this.resolvedValue.set(`resolved: ${item.status} @ ${item.ts}`);
  }
}
