import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, PLATFORM_ID, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-infinite-scroll-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">اسکرول بی‌نهایت (zen-infinite-scroll)</h1>
        <p class="text-slate-600 dark:text-slate-400">بارگذاری خودکار صفحات بعدی با رسیدن اسکرول به انتهای لیست</p>
      </div>

      <section class="max-w-md w-full mx-auto space-y-2">
        <div class="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>اسکرول کنید تا دسته‌های بعدی لود شوند</span>
          <span class="font-mono" dir="ltr">page {{ loadedPage() }}/{{ maxPages }}</span>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-2" style="height: 320px; overflow-y: auto;">
          <zen-list id="products-list"></zen-list>
          <zen-infinite-scroll id="products-scroll" threshold="20%"></zen-infinite-scroll>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="codeExample"></zen-code-block>
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="اتصال IntersectionObserver و صدور رویداد zen-infinite تنها در سمت مرورگر و بعد از اتصال المان اجرا می‌شود."
        a11yNote="برای کاربران صفحه‌خوان قرار دادن پیام وضعیت زنده (aria-live='polite') در حالت اتمام داده یا خطا توصیه می‌شود."
        edgeNote="پس از اتمام صفحات سرور حتماً متد complete() را صدا بزنید تا از درخواست‌های تکراری جلوگیری شود."
      />
    </div>
  `,
})
export class ZenInfiniteScrollDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  readonly loadedPage = signal(0);
  readonly maxPages = 4;
  private page = 0;
  private loading = false;

  readonly codeExample = `<zen-list id="products-list"></zen-list>
<zen-infinite-scroll id="products-scroll" threshold="20%">
  <div slot="loading">در حال لود...</div>
</zen-infinite-scroll>

<script type="module">
  const scroller = document.getElementById('products-scroll');
  scroller.addEventListener('zen-infinite', async () => {
    const hasMore = await fetchNextPage();
    if (!hasMore) scroller.complete();
    else scroller.reset();
  });
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'threshold', kind: 'Attribute', type: 'string (CSS length/%)', defaultValue: "'10%'", description: 'حاشیه rootMargin پیش از رسیدن به انتهای کانتینر جهت آغاز لود.' },
    { name: 'disabled', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'توقف موقت تشخیص اسکرول و عدم انتشار رویداد zen-infinite.' },
    { name: 'complete()', kind: 'Method', type: '() => void', defaultValue: '-', description: 'علامت‌گذاری پایان لیست و توقف لودهای بعدی.' },
    { name: 'reset()', kind: 'Method', type: '() => void', defaultValue: '-', description: 'بازنشانی وضعیت جهت آماده‌سازی دریافت صفحه بعدی.' },
    { name: 'zen-infinite', kind: 'Event', type: 'CustomEvent', defaultValue: '-', description: 'هنگام دیده شدن انتهای لیست توسط IntersectionObserver منتشر می‌شود.' },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const list = document.getElementById('products-list');
    const scroller = document.getElementById('products-scroll') as (HTMLElement & { complete(): void; reset(): void }) | null;

    const loadMore = () => {
      if (this.loading || !list || !scroller || this.page >= this.maxPages) return;
      this.loading = true;

      window.setTimeout(() => {
        this.page++;
        this.loadedPage.set(this.page);
        for (let i = 0; i < 6; i++) {
          const item = document.createElement('zen-list-item');
          item.setAttribute('title', `محصول شماره ${(this.page - 1) * 6 + i + 1}`);
          item.setAttribute('description', 'توضیحات کوتاه برای محصول');
          item.setAttribute('icon', 'inventory_2');
          list.appendChild(item);
        }

        this.loading = false;
        if (this.page >= this.maxPages) {
          scroller.complete();
        } else {
          scroller.reset();
        }
      }, 300);
    };

    if (scroller) {
      scroller.addEventListener('zen-infinite', loadMore);
      loadMore();
    }
  }
}
