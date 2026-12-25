import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-context-menu-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-context-menu</h1>
        <p class="text-slate-600 dark:text-slate-400">مدیریت کلیک‌راست سفارشی و دریافت مختصات مکان‌نما</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-context-menu</code> از منوی پیش‌فرض مرورگر جلوگیری کرده و
        مختصات <code class="font-mono" dir="ltr">(x, y)</code> را به متد مشخص‌شده ارسال می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">ناحیه تست تعاملی</h2>
        <div
          (contextmenu)="onContextMenu($event)"
          class="rounded-xl border border-dashed border-slate-300 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-6 text-center text-sm text-slate-700 dark:text-slate-300 select-none"
        >
          روی این کادر راست‌کلیک کنید
          <div class="mt-2 font-mono text-xs text-indigo-600 dark:text-indigo-400" dir="ltr">{{ lastCoords() }}</div>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده contextmenu تنها در سمت مرورگر و پس از فراخوانی apply ثبت می‌شود."
        a11yNote="برای دسترسی‌پذیری کیبورد (کلید Shift+F10 یا Menu)، باز شدن منو را با کیبورد نیز پشتیبانی کنید."
        edgeNote="در صورت باز شدن در نزدیکی لبه‌های صفحه یا موبایل، مختصات منو را نسبت به عرض و ارتفاع viewport محدود کنید."
      />
    </div>
  `,
})
export class ZenContextMenuDoc {
  readonly lastCoords = signal('هنوز راست‌کلیک انجام نشده است');

  readonly htmlExample = `<div zen-context-menu="openMenu">راست‌کلیک کنید</div>

<script type="module">
  import { ZenContextMenu } from 'zenith/directives/zen-context-menu';
  const ctx = {
    openMenu: ({ x, y }) => console.log('Right-clicked at:', x, y),
  };
  ZenContextMenu.apply(document.body, ctx);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-context-menu', kind: 'Attribute', type: 'string (method key)', defaultValue: "''", description: 'نام متد درون آبجکت context که هنگام contextmenu فراخوانی می‌شود.' },
    { name: 'ZenContextMenu.apply(root, context)', kind: 'Method', type: '(root: HTMLElement, context: Record<string, unknown>) => void', defaultValue: '-', description: 'اتصال رویداد contextmenu و ارسال { originalEvent, x, y } به متد هدف.' },
  ];

  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.lastCoords.set(`x=${event.clientX}, y=${event.clientY}`);
  }
}
