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
import type { ZenMention, ZenMentionItem } from '@zenith/components';

@Component({
  selector: 'app-zen-mention-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-mention&gt; — اشاره به کاربر و برچسب</h1>
        <p class="text-slate-600 dark:text-slate-400">با تایپ <code dir="ltr">@</code> یا <code dir="ltr">#</code> لیست پیشنهادها باز می‌شود و با کلیدهای جهت‌دار و Enter قابل انتخاب است.</p>
      </div>
      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] space-y-3">
        <zen-mention #mentionEl (zen-mention-select)="onSelect($event)"></zen-mention>
        <p class="text-xs text-slate-500 dark:text-slate-400">آخرین انتخاب: {{ lastSelected() }}</p>
      </div>
      <zen-doc-api-table title="جدول API کامپوننت zen-mention" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="در SSR فیلد پایه رندر می‌شود و لیست پیشنهادها پس از مقداردهی items در مرورگر فعال می‌شود."
        a11yNote="پشتیبانی از ناوبری ArrowUp/ArrowDown، تایید با Enter و بستن منو با Escape."
        edgeNote="تمامی برچسب‌های پیشنهادی قبل از رندر با escapeHtml ایمن‌سازی می‌شوند."
      />
    </div>
  `,
})
export class ZenMentionDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly mentionRef = viewChild<ElementRef<ZenMention>>('mentionEl');
  readonly lastSelected = signal('—');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'triggers', kind: 'Attribute', type: 'string', defaultValue: "'@'", description: 'کاراکترهای شروع منشن جداشده با کاما (مانند @,#)' },
    { name: 'placeholder', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'متن راهنمای داخل ورودی' },
    { name: 'disabled', kind: 'Attribute', type: 'boolean', defaultValue: 'false', description: 'غیرفعال‌سازی فیلد ورودی' },
    { name: 'items', kind: 'Property', type: 'ZenMentionItem[]', defaultValue: '[]', description: 'فهرست کاربران یا برچسب‌های پیشنهادی' },
    { name: 'zen-mention-select', kind: 'Event', type: 'CustomEvent<{ item: ZenMentionItem; trigger: string }>', defaultValue: '—', description: 'انتشار پس از انتخاب یک پیشنهاد از لیست' },
  ];
  readonly snippet = `<zen-mention triggers="@,#" placeholder="پیام خود را بنویسید..."></zen-mention>`;

  private readonly sampleItems: ZenMentionItem[] = [
    { id: '1', label: 'سارا محمدی', handle: 'sara', role: 'طراح محصول' },
    { id: '2', label: 'علی رضایی', handle: 'ali', role: 'مهندس فرانت‌اند' },
    { id: '3', label: 'نگار کریمی', handle: 'negar', role: 'مدیر پروژه' },
    { id: '4', label: 'انتشار فوری', handle: 'urgent', role: 'برچسب' },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.mentionRef()?.nativeElement;
    if (el) el.items = this.sampleItems;
  }

  onSelect(event: Event): void {
    const detail = (event as CustomEvent<{ item?: ZenMentionItem; trigger?: string }>).detail;
    if (detail?.item) {
      this.lastSelected.set(`${detail.trigger ?? '@'}${detail.item.handle} (${detail.item.label})`);
    }
  }
}

@Component({
  selector: 'app-zen-number-input-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-number-input&gt; — ورودی عددی با دکمه‌های گام</h1>
        <p class="text-slate-600 dark:text-slate-400">پشتیبانی از حداقل/حداکثر، گام دلخواه، جداکننده هزارگان و نمایش ارقام فارسی.</p>
      </div>
      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] flex flex-wrap items-center gap-4">
        <zen-number-input value="12500" min="0" max="50000" step="500" locale="fa" (zen-change)="onChange($event)"></zen-number-input>
        <span class="text-sm text-slate-600 dark:text-slate-400 tabular-nums" dir="ltr">value: {{ currentValue() }}</span>
      </div>
      <zen-doc-api-table title="جدول API کامپوننت zen-number-input" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="ورودی عددی در SSR بدون خطای window رندر می‌شود و کلیدهای گام در مرورگر فعال می‌شوند."
        a11yNote="دکمه‌های افزایش/کاهش دارای برچسب ARIA هستند و کلیدهای ArrowUp/ArrowDown گام را تغییر می‌دهند."
        edgeNote="ارقام فارسی و عربی به صورت خودکار نرمال‌سازی شده و خروجی عددی در بازه min تا max محدود (clamp) می‌شود."
      />
    </div>
  `,
})
export class ZenNumberInputDoc {
  readonly currentValue = signal(12500);
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'value', kind: 'Attribute', type: 'number', defaultValue: '0', description: 'مقدار عددی فعلی' },
    { name: 'min / max', kind: 'Attribute', type: 'number', defaultValue: '-Infinity / Infinity', description: 'حد پایین و بالای مجاز' },
    { name: 'step', kind: 'Attribute', type: 'number', defaultValue: '1', description: 'گام افزایش یا کاهش' },
    { name: 'locale', kind: 'Attribute', type: "'fa' | 'en'", defaultValue: "'fa'", description: 'قالب‌بندی نمایش ارقام' },
    { name: 'zen-change', kind: 'Event', type: 'CustomEvent<{ value: number }>', defaultValue: '—', description: 'هنگام تغییر مقدار معتبر صادر می‌شود' },
  ];
  readonly snippet = `<zen-number-input value="12500" min="0" max="50000" step="500" locale="fa"></zen-number-input>`;

  onChange(event: Event): void {
    const val = (event as CustomEvent<{ value: number }>).detail?.value;
    if (typeof val === 'number') this.currentValue.set(val);
  }
}

@Component({
  selector: 'app-zen-markdown-editor-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-markdown-editor&gt; — ویرایشگر مارک‌داون ایمن</h1>
        <p class="text-slate-600 dark:text-slate-400">نوار ابزار قالب‌بندی، نمای دوستونه و پیش‌نمایش کاملاً ایمن در برابر XSS.</p>
      </div>
      <zen-markdown-editor [attr.value]="initialMd"></zen-markdown-editor>
      <zen-doc-api-table title="جدول API کامپوننت zen-markdown-editor" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="تابع renderSafeMarkdown مستقل از DOM بوده و در سرور و کلاینت خروجی یکسان تولید می‌کند."
        a11yNote="دکمه‌های نوار ابزار با عنوان و نقش button مشخص شده و نمای دوستونه در موبایل به شکل عمودی می‌چیند."
        edgeNote="تمامی تگ‌های HTML خام و لینک‌های javascript:/data: پیش از نمایش توسط renderSafeMarkdown خنثی می‌شوند."
      />
    </div>
  `,
})
export class ZenMarkdownEditorDoc {
  readonly initialMd = `## سلام زنیث\nاین یک متن **ضخیم** و *مورب* با \`کد درون‌خطی\` است.\n- مورد اول\n- مورد دوم\n> نقل‌قول نمونه`;
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'value', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'محتوای مارک‌داون اولیه یا جاری' },
    { name: 'placeholder', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'متن راهنمای ویرایشگر' },
    { name: 'zen-change', kind: 'Event', type: 'CustomEvent<{ value: string; html: string }>', defaultValue: '—', description: 'در هر تغییر متن همراه با HTML ایمن‌شده ارسال می‌شود' },
    { name: 'renderSafeMarkdown(md)', kind: 'Method', type: 'string => string', defaultValue: '—', description: 'تبدیل ایمن مارک‌داون به HTML بدون خطر XSS' },
  ];
  readonly snippet = `<zen-markdown-editor value="## عنوان\nمتن **نمونه**"></zen-markdown-editor>`;
}

@Component({
  selector: 'app-zen-formula-input-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-formula-input&gt; — ورودی محاسباتی ایمن</h1>
        <p class="text-slate-600 dark:text-slate-400">ارزیابی زنده عبارت‌های ریاضی با پارسر اختصاصی بازگشتی و بدون <code dir="ltr">eval()</code>.</p>
      </div>
      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] space-y-2">
        <zen-formula-input value="(1200 + 350) * 1.09" (zen-formula-change)="onFormula($event)"></zen-formula-input>
        <p class="text-xs text-slate-500 dark:text-slate-400 tabular-nums" dir="ltr">result: {{ resultLabel() }}</p>
      </div>
      <zen-doc-api-table title="جدول API کامپوننت zen-formula-input" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="پارسر evaluateFormula کاملاً خالص بوده و روی سرور و کلاینت بدون eval یا Function اجرا می‌شود."
        a11yNote="نتیجه زنده و خطای عبارت در زیر ورودی با کنتراست خوانا نمایش داده می‌شود."
        edgeNote="تقسیم بر صفر، پرانتزهای نابرابر و عبارات نامعتبر با پیام خطا و ok: false گزارش می‌شوند؛ ارقام فارسی پشتیبانی می‌شوند."
      />
    </div>
  `,
})
export class ZenFormulaInputDoc {
  readonly resultLabel = signal('1689.5');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'value', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'عبارت ریاضی ورودی' },
    { name: 'placeholder', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'متن راهنمای فرمول' },
    { name: 'zen-formula-change', kind: 'Event', type: 'CustomEvent<ZenFormulaResult>', defaultValue: '—', description: 'نتیجه ارزیابی ({ ok, value, error })' },
    { name: 'evaluateFormula(expr)', kind: 'Method', type: 'string => ZenFormulaResult', defaultValue: '—', description: 'پارسر بازگشتی ایمن با پشتیبانی از + - * / ^ ()' },
  ];
  readonly snippet = `<zen-formula-input value="(1200 + 350) * 1.09"></zen-formula-input>`;

  onFormula(event: Event): void {
    const detail = (event as CustomEvent<{ ok: boolean; value: number | null; error: string | null }>).detail;
    this.resultLabel.set(detail?.ok ? String(detail.value ?? '—') : detail?.error ?? 'error');
  }
}
