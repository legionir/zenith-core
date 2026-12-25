import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, PLATFORM_ID, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-treeview-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">درخت داده (zen-treeview / zen-tree-item)</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش داده‌های سلسله‌مراتبی با قابلیت باز/بسته‌شدن، چک‌باکس و انتخاب</p>
      </div>

      <section class="max-w-md w-full mx-auto space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>پیش‌نمایش تعاملی</span>
          <span class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">{{ lastEvent() }}</span>
        </div>
        <zen-treeview id="demo-treeview" checkable selectable>
          <zen-tree-item label="مدیریت محتوا" icon="folder" expanded>
            <zen-tree-item label="مقالات منتشر شده" icon="description" count="24"></zen-tree-item>
            <zen-tree-item label="فایل‌های رسانه‌ای" icon="image" count="156"></zen-tree-item>
            <zen-tree-item label="پیشنویس‌ها" icon="edit" count="7"></zen-tree-item>
          </zen-tree-item>
          <zen-tree-item label="تنظیمات سیستم" icon="settings">
            <zen-tree-item label="مدیریت کاربران" icon="people"></zen-tree-item>
            <zen-tree-item label="سطوح دسترسی" icon="security"></zen-tree-item>
          </zen-tree-item>
        </zen-treeview>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="codeExample"></zen-code-block>
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="اتصال رویدادهای درختی تنها در محیط مرورگر و پس از mounted شدن کامپوننت اجرا می‌شود."
        a11yNote="از کلیدهای Tab و Enter می‌توان برای پیمایش بین گره‌ها و تغییر وضعیت انتخاب یا چک‌باکس استفاده کرد."
        edgeNote="برای گره‌های تودرتو، تگ <zen-tree-item> می‌تواند به‌صورت بازگشتی درون خودش قرار گیرد."
      />
    </div>
  `,
})
export class ZenTreeviewDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  readonly lastEvent = signal('روی یکی از گره‌ها کلیک کنید');

  readonly codeExample = `<zen-treeview checkable selectable>
  <zen-tree-item label="مدیریت محتوا" icon="folder" expanded>
    <zen-tree-item label="مقالات" icon="description" count="24"></zen-tree-item>
    <zen-tree-item label="تصاویر" icon="image" count="156"></zen-tree-item>
  </zen-tree-item>
</zen-treeview>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'checkable / selectable (zen-treeview)', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'نمایش چک‌باکس کنار گره‌ها و فعال‌سازی انتخاب گره.' },
    { name: 'label / icon / count (zen-tree-item)', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'عنوان گره، نام آیکون متریال و نشانگر تعداد.' },
    { name: 'expanded / selected / checked', kind: 'Property', type: 'boolean', defaultValue: 'false', description: 'وضعیت باز بودن شاخه، انتخاب یا تیک خوردن گره.' },
    { name: 'zen-tree-select', kind: 'Event', type: 'CustomEvent<{ label, node }>', defaultValue: '-', description: 'هنگام انتخاب یک گره در حالت selectable صادر می‌شود.' },
    { name: 'zen-tree-check-change', kind: 'Event', type: 'CustomEvent<{ label, checked }>', defaultValue: '-', description: 'هنگام تغییر وضعیت چک‌باکس یک گره صادر می‌شود.' },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.setTimeout(() => {
      const tree = document.getElementById('demo-treeview');
      if (tree) {
        tree.addEventListener('zen-tree-select', (e: Event) => {
          const customEvent = e as CustomEvent<{ label?: string }>;
          this.lastEvent.set(`selected: ${customEvent.detail?.label ?? ''}`);
        });

        tree.addEventListener('zen-tree-check-change', (e: Event) => {
          const customEvent = e as CustomEvent<{ label?: string; checked?: boolean }>;
          this.lastEvent.set(`checked(${customEvent.detail?.label ?? ''}): ${Boolean(customEvent.detail?.checked)}`);
        });
      }
    }, 100);
  }
}
