import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, PLATFORM_ID, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

export interface KanbanColumn {
  id: string;
  title: string;
  color: string;
}

export interface KanbanCard {
  id: string;
  title: string;
  column: string;
  assignee?: string | null;
  priority?: string | null;
}

export interface ZenKanbanElement extends HTMLElement {
  columns: KanbanColumn[];
  cards: KanbanCard[];
}

@Component({
  selector: 'app-zen-kanban-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">بورد کانبان (zen-kanban)</h1>
        <p class="text-slate-600 dark:text-slate-400">سازماندهی وظایف در ستون‌های متعدد با قابلیت Drag &amp; Drop و نشانگر اولویت</p>
      </div>

      <section class="w-full space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش تعاملی (کارت‌ها را بکشید و رها کنید)</h2>
          <span class="text-xs font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">{{ lastMove() }}</span>
        </div>
        <zen-kanban id="interactive-kanban" drag-enabled></zen-kanban>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="codeExample"></zen-code-block>
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="مقداردهی ستون‌ها و کارت‌ها از طریق خواص DOM و پس از اتصال در مرورگر انجام می‌شود."
        a11yNote="برای دسترسی‌پذیری بدون ماوس، دکمه تغییر ستون کارت در منوی جزئیات پیشنهاد می‌شود."
        edgeNote="محتوای کارت‌ها در برابر تزریق HTML با escapeHtml ایمن شده و در صفحه موبایل ستون‌ها با اسکرول افقی چیده می‌شوند."
      />
    </div>
  `,
})
export class ZenKanbanDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  readonly lastMove = signal('منتظر جابجایی کارت');

  readonly codeExample = `<zen-kanban id="project-board" drag-enabled></zen-kanban>

<script type="module">
  const kanban = document.getElementById('project-board');
  kanban.columns = [
    { id: 'todo', title: 'باید انجام شود', color: 'gray' },
    { id: 'doing', title: 'در حال انجام', color: 'blue' },
    { id: 'done', title: 'انجام شد', color: 'green' }
  ];
  kanban.cards = [
    { id: '1', title: 'طراحی صفحه اصلی', column: 'done', assignee: 'علی', priority: 'high' }
  ];
  kanban.addEventListener('zen-card-move', (e) => {
    console.log(e.detail.cardId, e.detail.fromColumn, e.detail.toColumn);
  });
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'drag-enabled', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'فعال‌سازی جابجایی کشیدنی کارت‌ها بین ستون‌ها.' },
    { name: 'columns', kind: 'Property', type: 'ZenKanbanColumn[]', defaultValue: '[]', description: 'آرایه ستون‌های بورد شامل id، title و color.' },
    { name: 'cards', kind: 'Property', type: 'ZenKanbanCard[]', defaultValue: '[]', description: 'آرایه کارت‌های وظایف با شناسه ستون، مسئول و اولویت.' },
    { name: 'zen-card-move', kind: 'Event', type: 'CustomEvent<{ cardId, fromColumn, toColumn }>', defaultValue: '-', description: 'هنگام انتقال موفق یک کارت به ستون جدید صادر می‌شود.' },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.setTimeout(() => {
      const kanban = document.getElementById('interactive-kanban') as unknown as ZenKanbanElement | null;
      if (kanban) {
        kanban.columns = [
          { id: 'todo', title: 'باید انجام شود', color: 'gray' },
          { id: 'doing', title: 'در حال انجام', color: 'blue' },
          { id: 'review', title: 'بازبینی', color: 'yellow' },
          { id: 'done', title: 'انجام شده', color: 'green' },
        ];

        kanban.cards = [
          { id: '1', title: 'بهینه‌سازی کدهای هسته اصلی Zenith', column: 'done', assignee: 'سارا رضایی', priority: 'high' },
          { id: '2', title: 'طراحی قالب جدید برای بورد کانبان', column: 'doing', assignee: 'امیر علوی', priority: 'urgent' },
          { id: '3', title: 'افزودن تست‌های اتوماتیک درختی', column: 'todo', assignee: 'رضا کریمی', priority: 'medium' },
          { id: '4', title: 'بازبینی اسناد و کدهای نمونه جدید', column: 'review', assignee: 'مینا امینی', priority: 'low' },
        ];

        kanban.addEventListener('zen-card-move', (e: Event) => {
          const customEvent = e as CustomEvent<{ cardId: string; fromColumn: string; toColumn: string }>;
          if (customEvent.detail) {
            this.lastMove.set(`${customEvent.detail.cardId}: ${customEvent.detail.fromColumn} -> ${customEvent.detail.toColumn}`);
          }
        });
      }
    }, 100);
  }
}
