import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, PLATFORM_ID, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

export interface TableRow {
  id: number;
  customer: string;
  amount: number;
  status: string;
}

export interface ZenDataTableElement extends HTMLElement {
  columns: unknown[];
  data: TableRow[];
}

@Component({
  selector: 'app-zen-data-table-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">جدول داده (zen-data-table)</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش داده‌ها به‌صورت ساختاریافته همراه با جستجو، مرتب‌سازی، صفحه‌بندی و انتخاب ردیف‌ها</p>
      </div>

      <section class="w-full space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش تعاملی</h2>
          <span class="text-xs font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">Selected rows: {{ selectedCount() }}</span>
        </div>
        <zen-data-table
          id="orders-table"
          searchable
          sortable
          selectable
          pagination
          page-size="5"
          striped>
        </zen-data-table>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="codeExample"></zen-code-block>
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="تنظیم columns و data در مرورگر (ngAfterViewInit با گارد isPlatformBrowser) انجام می‌شود تا در SSR خطایی رخ ندهد."
        a11yNote="جستجو، سرستون‌های قابل مرتب‌سازی و چک‌باکس انتخاب ردیف‌ها به‌طور کامل با کیبورد قابل کنترل هستند."
        edgeNote="در نمایشگرهای باریک (موبایل 375px) کانتینر جدول دارای اسکرول افقی ایمن overflow-x-auto است."
      />
    </div>
  `,
})
export class ZenDataTableDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  readonly selectedCount = signal(0);

  readonly codeExample = `<zen-data-table
  id="orders-table"
  searchable
  sortable
  selectable
  pagination
  page-size="10"
  striped
  sticky-header>
</zen-data-table>

<script type="module">
  const table = document.getElementById('orders-table');
  table.columns = [
    { key: 'id', label: 'شماره', sortable: true, width: '80px' },
    { key: 'customer', label: 'مشتری', sortable: true },
    { key: 'amount', label: 'مبلغ', sortable: true, align: 'left' },
    { key: 'status', label: 'وضعیت', align: 'center' }
  ];
  table.data = [
    { id: 1, customer: 'محمد علیزاده', amount: 1250000, status: 'پرداخت شده' },
    { id: 2, customer: 'سارا رضایی', amount: 450000, status: 'در انتظار پرداخت' }
  ];
  table.addEventListener('zen-row-select', (e) => console.log(e.detail.selected));
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'searchable', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'نمایش باکس جستجوی آنی روی ردیف‌های جدول.' },
    { name: 'sortable', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'فعال‌سازی مرتب‌سازی برای ستون‌های دارای sortable: true.' },
    { name: 'selectable', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'افزودن ستون چک‌باکس انتخاب فردی و انتخاب همه.' },
    { name: 'pagination / page-size', kind: 'Attribute', type: 'boolean / number', defaultValue: 'false / 10', description: 'فعال‌سازی صفحه‌بندی و تعداد ردیف در هر صفحه.' },
    { name: 'striped / sticky-header', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'خط‌کشی راه‌راه ردیف‌ها و چسبیدن سرستون هنگام اسکرول.' },
    { name: 'columns / data', kind: 'Property', type: 'ZenDataTableColumn[] / ZenDataTableRow[]', defaultValue: '[]', description: 'تعریف ساختار ستون‌ها و آرایه رکوردهای جدول.' },
    { name: 'zen-row-select', kind: 'Event', type: 'CustomEvent<{ selected: ZenDataTableRow[] }>', defaultValue: '-', description: 'انتشار لیست ردیف‌های انتخاب‌شده پس از تغییر وضعیت چک‌باکس.' },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.setTimeout(() => {
      const table = document.getElementById('orders-table') as unknown as ZenDataTableElement | null;
      if (table) {
        table.columns = [
          { key: 'id', label: 'شناسه', sortable: true, width: '85px', align: 'right' },
          { key: 'customer', label: 'مشتری', sortable: true, align: 'right' },
          {
            key: 'amount',
            label: 'مبلغ سفارش',
            sortable: true,
            align: 'left',
            render: (val: number) => `${val.toLocaleString('fa-IR')} تومان`,
          },
          {
            key: 'status',
            label: 'وضعیت',
            align: 'center',
            render: (val: string) => {
              const variant = val === 'پرداخت شده' ? 'success' : val === 'لغو شده' ? 'destructive' : 'warning';
              return `<zen-badge variant="${variant}">${val}</zen-badge>`;
            },
          },
        ];

        table.data = [
          { id: 1024, customer: 'علیرضا حسینی', amount: 1540000, status: 'پرداخت شده' },
          { id: 1025, customer: 'زهرا احمدی', amount: 320000, status: 'در انتظار پرداخت' },
          { id: 1026, customer: 'بهرام محمدی', amount: 4500000, status: 'پرداخت شده' },
          { id: 1027, customer: 'مینا کریمی', amount: 980000, status: 'لغو شده' },
          { id: 1028, customer: 'پوریا رضایی', amount: 1120000, status: 'پرداخت شده' },
          { id: 1029, customer: 'میترا نصیری', amount: 2350000, status: 'در انتظار پرداخت' },
          { id: 1030, customer: 'امیر قاسمی', amount: 154000, status: 'پرداخت شده' },
        ];

        table.addEventListener('zen-row-select', (e: Event) => {
          const customEvent = e as CustomEvent<{ selected?: TableRow[] }>;
          this.selectedCount.set(customEvent.detail?.selected?.length ?? 0);
        });
      }
    }, 100);
  }
}
