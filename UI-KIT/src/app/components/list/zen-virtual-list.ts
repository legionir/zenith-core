import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, PLATFORM_ID, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

export interface TransactionItem {
  title: string;
  time: string;
}

export interface ZenVirtualListElement extends HTMLElement {
  renderItem: (item: TransactionItem, index: number) => string;
  items: TransactionItem[];
}

@Component({
  selector: 'zen-virtual-list-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">لیست مجازی (zen-virtual-list)</h1>
        <p class="text-slate-600 dark:text-slate-400">رندر بهینه هزاران ردیف داده با ایجاد تنها آیتم‌های قابل مشاهده در کادر</p>
      </div>

      <section class="max-w-md w-full mx-auto space-y-2">
        <div class="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>۵,۰۰۰ ردیف تراکنش مجازی</span>
          <span class="font-mono" dir="ltr">items: {{ count() }}</span>
        </div>
        <div class="bg-white dark:bg-[#09090B] border border-slate-200 dark:border-[#27272A] rounded-xl overflow-hidden">
          <zen-virtual-list id="transactions-list" item-height="72" height="320px"></zen-virtual-list>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="codeExample"></zen-code-block>
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="تزریق items و renderItem در مرورگر و پس از اتصال DOM انجام می‌شود تا بار رندر سمت سرور ثابت بماند."
        a11yNote="برای ثبات ارتفاع محاسبات مجازی، مقدار دقیق item-height را متناسب با ارتفاع واقعی هر ردیف قرار دهید."
        edgeNote="از قرار دادن تصاویر بدون ابعاد مشخص در renderItem خودداری کنید تا پرش اسکرول ایجاد نشود."
      />
    </div>
  `,
})
export class ZenVirtualListDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  readonly count = signal(5000);

  readonly codeExample = `<zen-virtual-list id="transactions-list" item-height="72" height="400px"></zen-virtual-list>

<script type="module">
  const list = document.getElementById('transactions-list');
  list.renderItem = (item) => \`
    <zen-list-item title="\${item.title}" description="\${item.time}" icon="receipt"></zen-list-item>
  \`;
  list.items = Array.from({ length: 10000 }).map((_, i) => ({
    title: \`تراکنش شماره \${i + 1}\`,
    time: new Date().toLocaleTimeString('fa-IR')
  }));
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'item-height', kind: 'Attribute', type: 'number (px)', defaultValue: "'64'", description: 'ارتفاع ثابت هر ردیف بر حسب پیکسل جهت محاسبه پنجره رندر.' },
    { name: 'height', kind: 'Attribute', type: 'CSS length', defaultValue: "'400px'", description: 'ارتفاع کانتینر قابل اسکرول لیست مجازی.' },
    { name: 'items', kind: 'Property', type: 'T[]', defaultValue: '[]', description: 'آرایه کل داده‌های لیست بدون محدودیت تعداد.' },
    { name: 'renderItem', kind: 'Property', type: '(item: T, index: number) => string', defaultValue: '-', description: 'تابع سازنده HTML برای هر ردیف قابل مشاهده.' },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.setTimeout(() => {
      const list = document.getElementById('transactions-list') as unknown as ZenVirtualListElement | null;
      if (list) {
        list.renderItem = (item: TransactionItem) => `
          <zen-list-item
            title="${item.title}"
            description="${item.time}"
            icon="receipt">
          </zen-list-item>
        `;

        list.items = Array.from({ length: 5000 }).map((_, i) => ({
          title: `تراکنش شماره ${i + 1}`,
          time: new Date().toLocaleTimeString('fa-IR') || '',
        }));
      }
    }, 100);
  }
}
