import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import type { ZenCalendar, ZenGantt, ZenGanttTask, ZenPivotTable } from '@zenith/components';

@Component({
  selector: 'app-zen-gantt-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-gantt&gt; — نمودار گانت و زمان‌بندی</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش نوارهای فعالیت، درصد پیشرفت، نقاط عطف و کنترل بزرگ‌نمایی.</p>
      </div>
      <zen-gantt #ganttEl (zen-task-select)="onSelect($event)"></zen-gantt>
      <p class="text-xs text-slate-500 dark:text-slate-400">فعالیت انتخاب‌شده: {{ selectedTask() }}</p>
      <zen-doc-api-table title="جدول API کامپوننت zen-gantt" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="در SSR کانتینر پایه رندر می‌شود و ترسیم نوارهای زمانی پس از تخصیص آرایه tasks در مرورگر انجام می‌گیرد."
        a11yNote="هر نوار وظیفه دارای دکمه تعاملی قابل فوکوس با اعلام برچسب و درصد پیشرفت است."
        edgeNote="برای پروژه‌هایی با تعداد زیاد روز، ناحیه جدول زمانی با اسکرول افقی مستقل کنترل می‌شود."
      />
    </div>
  `,
})
export class ZenGanttDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ganttRef = viewChild<ElementRef<ZenGantt>>('ganttEl');
  readonly selectedTask = signal('—');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'scale', kind: 'Attribute', type: 'number', defaultValue: '28', description: 'عرض هر واحد روز به پیکسل' },
    { name: 'tasks', kind: 'Property', type: 'ZenGanttTask[]', defaultValue: '[]', description: 'آرایه فعالیت‌ها، پیشرفت و نقاط عطف (milestone)' },
    { name: 'zen-task-select', kind: 'Event', type: 'CustomEvent<{ task: ZenGanttTask }>', defaultValue: '—', description: 'هنگام کلیک روی هر فعالیت یا نقطه عطف صادر می‌شود' },
  ];
  readonly snippet = `<zen-gantt scale="28"></zen-gantt>`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.ganttRef()?.nativeElement;
    if (!el) return;
    el.tasks = [
      { id: '1', label: 'تحلیل و طراحی', startDay: 0, duration: 4, progress: 100, color: '#4f46e5' },
      { id: '2', label: 'پیاده‌سازی هسته', startDay: 3, duration: 6, progress: 70, color: '#0d9488' },
      { id: '3', label: 'نسخه بتا', startDay: 9, duration: 1, milestone: true, color: '#d97706' },
      { id: '4', label: 'تست و انتشار', startDay: 9, duration: 5, progress: 30, color: '#7c3aed' },
    ];
  }

  onSelect(event: Event): void {
    const task = (event as CustomEvent<{ task?: ZenGanttTask }>).detail?.task;
    if (task) this.selectedTask.set(task.label);
  }
}

@Component({
  selector: 'app-zen-calendar-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-calendar&gt; — تقویم شمسی و میلادی</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش ماه، هفته و روز با تبدیل زنده بین تقویم جلالی و میلادی و نشانگر رویدادها.</p>
      </div>
      <zen-calendar #calEl mode="jalali" view="month" (zen-date-select)="onDate($event)"></zen-calendar>
      <p class="text-xs text-slate-500 dark:text-slate-400 tabular-nums" dir="ltr">selected: {{ selectedDate() }}</p>
      <zen-doc-api-table title="جدول API کامپوننت zen-calendar" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="محاسبات تبدیل جلالی/میلادی بدون وابستگی به DOM است و رندر شبکه تقویم در مرورگر انجام می‌شود."
        a11yNote="دکمه‌های تغییر ماه، سوییچ حالت jalali/gregorian و روزهای قابل انتخاب دارای برچسب متنی شفاف هستند."
        edgeNote="رویدادها با تاریخ ISO یا جلالی نگاشت شده و در روزهای سال کبیسه نیز دقیق عمل می‌کنند."
      />
    </div>
  `,
})
export class ZenCalendarDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly calRef = viewChild<ElementRef<ZenCalendar>>('calEl');
  readonly selectedDate = signal('—');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'mode', kind: 'Attribute', type: "'jalali' | 'gregorian'", defaultValue: "'jalali'", description: 'نظام تقویم نمایشی و ناوبری' },
    { name: 'view', kind: 'Attribute', type: "'month' | 'week' | 'day'", defaultValue: "'month'", description: 'نمای ماهانه، هفتگی یا روزانه' },
    { name: 'events', kind: 'Property', type: 'ZenCalendarEvent[]', defaultValue: '[]', description: 'لیست رویدادهای روزانه همراه با رنگ و عنوان' },
    { name: 'zen-date-select', kind: 'Event', type: 'CustomEvent<{ date: string }>', defaultValue: '—', description: 'هنگام انتخاب تاریخ توسط کاربر منتشر می‌شود' },
  ];
  readonly snippet = `<zen-calendar mode="jalali" view="month"></zen-calendar>`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.calRef()?.nativeElement;
    if (!el) return;
    const today = new Date();
    const iso = (offset: number) => {
      const d = new Date(today.getTime());
      d.setDate(d.getDate() + offset);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    el.events = [
      { id: '1', date: iso(0), title: 'جلسه بررسی محصول', color: '#4f46e5' },
      { id: '2', date: iso(2), title: 'بازبینی طراحی', color: '#0d9488' },
    ];
  }

  onDate(event: Event): void {
    const date = (event as CustomEvent<{ date?: string }>).detail?.date;
    if (date) this.selectedDate.set(date);
  }
}

@Component({
  selector: 'app-zen-pivot-table-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-pivot-table&gt; — جدول محوری تحلیلی</h1>
        <p class="text-slate-600 dark:text-slate-400">تجمیع پویای داده‌ها با توابع sum، avg، count، min و max.</p>
      </div>
      <zen-pivot-table #pivotEl></zen-pivot-table>
      <zen-doc-api-table title="جدول API کامپوننت zen-pivot-table" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="در SSR ساختار جدول خالی رندر شده و تجمیع سطرها پس از ست کردن data و config در کلاینت اجرا می‌شود."
        a11yNote="جداول خروجی دارای هدرهای استاندارد ستونی/سطری و اسکرول افقی ایمن در نمایشگرهای کوچک هستند."
        edgeNote="مقادیر غیرعددی هنگام محاسبه sum/avg به شکل ایمن فیلتر می‌شوند تا NaN تولید نشود."
      />
    </div>
  `,
})
export class ZenPivotTableDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly pivotRef = viewChild<ElementRef<ZenPivotTable>>('pivotEl');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'config', kind: 'Property', type: 'ZenPivotConfig', defaultValue: '—', description: 'تنظیمات rowField، colField، valueField و نوع تجمیع (aggregator)' },
    { name: 'data', kind: 'Property', type: 'Record<string, unknown>[]', defaultValue: '[]', description: 'مجموعه رکوردهای خام جهت ساخت جدول محوری' },
  ];
  readonly snippet = `pivot.config = { rowField: 'region', colField: 'quarter', valueField: 'sales', aggregator: 'sum' };`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.pivotRef()?.nativeElement;
    if (!el) return;
    el.config = { rowField: 'region', colField: 'quarter', valueField: 'sales', aggregator: 'sum' };
    el.data = [
      { region: 'تهران', quarter: 'Q1', sales: 120 },
      { region: 'تهران', quarter: 'Q2', sales: 165 },
      { region: 'اصفهان', quarter: 'Q1', sales: 80 },
      { region: 'اصفهان', quarter: 'Q2', sales: 95 },
      { region: 'شیراز', quarter: 'Q1', sales: 72 },
      { region: 'شیراز', quarter: 'Q2', sales: 110 },
    ];
  }
}
