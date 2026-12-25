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
import type {
  ZenDock,
  ZenDockItem,
  ZenMegaMenu,
  ZenMiniMap,
  ZenSpeedDial,
  ZenSpeedDialAction,
  ZenSpotlight,
  ZenSpotlightItem,
} from '@zenith/components';

@Component({
  selector: 'app-zen-mini-map-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-mini-map&gt; — نقشه کوچک صفحه</h1>
        <p class="text-slate-600 dark:text-slate-400">نمای فشرده و قابل درگ برای جابه‌جایی سریع در بخش‌های محتوای طولانی.</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-4">
        <div id="mini-map-demo-scroll" class="h-44 overflow-y-auto rounded-xl border border-slate-200 dark:border-[#27272A] p-4 space-y-6 text-sm text-slate-600 dark:text-slate-300">
          <section class="min-h-24"><strong>مقدمه:</strong> این ناحیه برای آزمایش همگام‌سازی اسکرول است.</section>
          <section class="min-h-24"><strong>معماری:</strong> ریل سمت چپ موقعیت فعلی را نشان می‌دهد.</section>
          <section class="min-h-24"><strong>پایان:</strong> با کلیک یا کشیدن روی نقشه، اسکرول جابه‌جا می‌شود.</section>
        </div>
        <zen-mini-map #mapEl target="#mini-map-demo-scroll"></zen-mini-map>
      </div>
      <zen-doc-api-table title="جدول API کامپوننت zen-mini-map" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="شنونده اسکرول هدف تنها در مرورگر متصل شده و هنگام حذف المان پاکسازی می‌شود."
        a11yNote="بخش‌های نقشه برچسب متنی مشخص داشته و با کلیک یا درگ قابل پیمایش هستند."
        edgeNote="اگر سلکتور target پیدا نشود کامپوننت بدون خطا حالت ایستاده رندر می‌کند."
      />
    </div>
  `,
})
export class ZenMiniMapDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly mapRef = viewChild<ElementRef<ZenMiniMap>>('mapEl');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'target', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'سلکتور CSS کانتینر قابل اسکرول هدف' },
    { name: 'sections', kind: 'Property', type: 'ZenMiniMapSection[]', defaultValue: '[]', description: 'آرایه بخش‌ها شامل id، label و ratio' },
    { name: 'zen-minimap-seek', kind: 'Event', type: 'CustomEvent<{ ratio: number }>', defaultValue: '—', description: 'هنگام جابه‌جایی موقعیت در نقشه کوچک صادر می‌شود' },
  ];
  readonly snippet = `<zen-mini-map target="#content-area"></zen-mini-map>`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.mapRef()?.nativeElement;
    if (el) {
      el.sections = [
        { id: 'intro', label: 'مقدمه', ratio: 1 },
        { id: 'arch', label: 'معماری', ratio: 1.2 },
        { id: 'end', label: 'پایان', ratio: 1 },
      ];
    }
  }
}

@Component({
  selector: 'app-zen-dock-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-dock&gt; — نوار ابزار داک</h1>
        <p class="text-slate-600 dark:text-slate-400">نوار ابزار تعاملی با افکت بزرگ‌نمایی هنگام حرکت نشانگر و پشتیبانی کامل کیبورد.</p>
      </div>
      <div class="p-6 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] flex flex-col items-center gap-3">
        <zen-dock #dockEl position="bottom" (zen-dock-select)="onSelect($event)"></zen-dock>
        <p class="text-xs text-slate-500 dark:text-slate-400">آیتم انتخاب‌شده: {{ activeLabel() }}</p>
      </div>
      <zen-doc-api-table title="جدول API کامپوننت zen-dock" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="آیتم‌های داک پس از اتصال کلاینت مقداردهی می‌شوند تا SSR بدون خطا اجرا شود."
        a11yNote="هر دکمه داک دارای title و aria-label بوده و با Tab قابل پیمایش است."
        edgeNote="در صفحات موبایل عرض نوار داک درون کانتینر مهار شده و سرریز افقی ایجاد نمی‌کند."
      />
    </div>
  `,
})
export class ZenDockDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly dockRef = viewChild<ElementRef<ZenDock>>('dockEl');
  readonly activeLabel = signal('خانه');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'position', kind: 'Attribute', type: "'bottom' | 'top' | 'left' | 'right'", defaultValue: "'bottom'", description: 'موقعیت چسبندگی نوار ابزار' },
    { name: 'items', kind: 'Property', type: 'ZenDockItem[]', defaultValue: '[]', description: 'آرایه دکمه‌ها شامل id، label، icon و active' },
    { name: 'zen-dock-select', kind: 'Event', type: 'CustomEvent<{ item: ZenDockItem }>', defaultValue: '—', description: 'هنگام انتخاب یک آیتم از داک صادر می‌شود' },
  ];
  readonly snippet = `<zen-dock position="bottom"></zen-dock>`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.dockRef()?.nativeElement;
    if (el) {
      el.items = [
        { id: 'home', label: 'خانه', icon: 'home', active: true },
        { id: 'search', label: 'جستجو', icon: 'search' },
        { id: 'mail', label: 'پیام‌ها', icon: 'mail' },
        { id: 'settings', label: 'تنظیمات', icon: 'settings' },
      ];
    }
  }

  onSelect(event: Event): void {
    const item = (event as CustomEvent<{ item?: ZenDockItem }>).detail?.item;
    if (item) this.activeLabel.set(item.label);
  }
}

@Component({
  selector: 'app-zen-spotlight-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-spotlight&gt; — جستجوی سراسری</h1>
        <p class="text-slate-600 dark:text-slate-400">جستجوی دسته‌بندی‌شده با میانبر <code dir="ltr">Ctrl/Cmd + Shift + K</code> و بستن با Escape یا دکمه بازگشت.</p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <button type="button" (click)="openSpotlight()" class="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors cursor-pointer">
          باز کردن Spotlight
        </button>
        <span class="text-xs text-slate-500 dark:text-slate-400">انتخاب اخیر: {{ picked() }}</span>
      </div>
      <zen-spotlight #spotEl (zen-spotlight-select)="onPick($event)"></zen-spotlight>
      <zen-doc-api-table title="جدول API کامپوننت zen-spotlight" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="شنونده‌های سراسری کلید Ctrl/Cmd+Shift+K و Escape در disconnectedCallback کاملاً حذف می‌شوند."
        a11yNote="بستن مودال با کلید Escape فوکوس را به المان مبدا برمی‌گرداند و با ZenBackHandler در موبایل هماهنگ است."
        edgeNote="نتایج جستجو پیش از درج در DOM با escapeHtml ایمن‌سازی می‌شوند."
      />
    </div>
  `,
})
export class ZenSpotlightDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly spotRef = viewChild<ElementRef<ZenSpotlight>>('spotEl');
  readonly picked = signal('—');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'items', kind: 'Property', type: 'ZenSpotlightItem[]', defaultValue: '[]', description: 'آرایه آیتم‌های قابل جستجو و دسته‌بندی' },
    { name: 'open() / close() / toggle()', kind: 'Method', type: '() => void', defaultValue: '—', description: 'کنترل برنامه‌نویسی باز/بسته شدن جستجوی سراسری' },
    { name: 'zen-spotlight-select', kind: 'Event', type: 'CustomEvent<{ item: ZenSpotlightItem }>', defaultValue: '—', description: 'انتشار هنگام انتخاب نتیجه' },
    { name: 'zen-close', kind: 'Event', type: 'CustomEvent<void>', defaultValue: '—', description: 'انتشار هنگام بسته شدن دیالوگ جستجو' },
  ];
  readonly snippet = `<zen-spotlight></zen-spotlight>\n<!-- shortcut: Ctrl/Cmd + Shift + K -->`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.spotRef()?.nativeElement;
    if (el) {
      el.items = [
        { id: '1', title: 'داشبورد اصلی', category: 'صفحات', subtitle: 'نمای کلی', icon: 'dashboard' },
        { id: '2', title: 'مدیریت کاربران', category: 'صفحات', icon: 'group' },
        { id: '3', title: 'تغییر تم روشن/تاریک', category: 'دستورات', icon: 'contrast' },
      ];
    }
  }

  openSpotlight(): void {
    this.spotRef()?.nativeElement.open();
  }

  onPick(event: Event): void {
    const item = (event as CustomEvent<{ item?: ZenSpotlightItem }>).detail?.item;
    if (item) this.picked.set(item.title);
  }
}

@Component({
  selector: 'app-zen-speed-dial-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-speed-dial&gt; — دکمه اقدام سریع</h1>
        <p class="text-slate-600 dark:text-slate-400">دکمه شناور بازشونده با چیدمان خطی یا شعاعی و بستن خودکار با Escape.</p>
      </div>
      <div class="h-52 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 flex items-end justify-between">
        <span class="text-xs text-slate-500 dark:text-slate-400">آخرین اقدام: {{ lastAction() }}</span>
        <zen-speed-dial #dialEl layout="linear" (zen-action)="onAction($event)"></zen-speed-dial>
      </div>
      <zen-doc-api-table title="جدول API کامپوننت zen-speed-dial" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="شنونده‌های Escape و کلیک خارج از محدوده فقط در مرورگر ثبت شده و در disconnectedCallback حذف می‌شوند."
        a11yNote="دکمه اصلی دارای aria-expanded بوده و هر اقدام زیرمجموعه برچسب خوانا دارد."
        edgeNote="حالت radial مختصات دکمه‌ها را به صورت ایمن درون زاویه ربع محاسبه می‌کند تا از لبه صفحه خارج نشود."
      />
    </div>
  `,
})
export class ZenSpeedDialDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly dialRef = viewChild<ElementRef<ZenSpeedDial>>('dialEl');
  readonly lastAction = signal('—');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'layout', kind: 'Attribute', type: "'linear' | 'radial'", defaultValue: "'linear'", description: 'نحوه چیدمان دکمه‌های فرعی' },
    { name: 'icon', kind: 'Attribute', type: 'string', defaultValue: "'add'", description: 'آیکون متریال دکمه اصلی' },
    { name: 'actions', kind: 'Property', type: 'ZenSpeedDialAction[]', defaultValue: '[]', description: 'لیست اقدامات سریع' },
    { name: 'zen-action', kind: 'Event', type: 'CustomEvent<{ action: ZenSpeedDialAction }>', defaultValue: '—', description: 'هنگام کلیک روی هر اقدام صادر می‌شود' },
  ];
  readonly snippet = `<zen-speed-dial layout="radial" icon="add"></zen-speed-dial>`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.dialRef()?.nativeElement;
    if (el) {
      el.actions = [
        { id: 'note', label: 'یادداشت جدید', icon: 'edit' },
        { id: 'upload', label: 'بارگذاری فایل', icon: 'upload' },
        { id: 'share', label: 'اشتراک‌گذاری', icon: 'share' },
      ];
    }
  }

  onAction(event: Event): void {
    const action = (event as CustomEvent<{ action?: ZenSpeedDialAction }>).detail?.action;
    if (action) this.lastAction.set(action.label);
  }
}

@Component({
  selector: 'app-zen-mega-menu-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-mega-menu&gt; — مگامنو چندستونه</h1>
        <p class="text-slate-600 dark:text-slate-400">منوی ناوبری دسته‌بندی‌شده با چیدمان چندستونه واکنش‌گرا و پشتیبانی Escape.</p>
      </div>
      <zen-mega-menu #menuEl (zen-menu-select)="onSelect($event)"></zen-mega-menu>
      <p class="text-xs text-slate-500 dark:text-slate-400">لینک انتخاب‌شده: {{ selectedLink() }}</p>
      <zen-doc-api-table title="جدول API کامپوننت zen-mega-menu" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="پنل منو در SSR بدون وابستگی به رویدادهای document رندر شده و در کلاینت تعاملی می‌شود."
        a11yNote="دکمه‌های دسته‌ها از aria-expanded پشتیبانی می‌کنند و با کلید Escape منوی باز بسته می‌شود."
        edgeNote="در نمایشگرهای موبایل چیدمان چندستونه به شبکه تک‌ستونه یا دوستونه پاسخگو تبدیل می‌شود."
      />
    </div>
  `,
})
export class ZenMegaMenuDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly menuRef = viewChild<ElementRef<ZenMegaMenu>>('menuEl');
  readonly selectedLink = signal('—');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'sections', kind: 'Property', type: 'ZenMegaMenuSection[]', defaultValue: '[]', description: 'درخت دسته‌ها، گروه‌ها و لینک‌های ناوبری' },
    { name: 'zen-menu-select', kind: 'Event', type: 'CustomEvent<{ link: ZenMegaMenuLink }>', defaultValue: '—', description: 'هنگام کلیک روی هر لینک زیرمجموعه صادر می‌شود' },
  ];
  readonly snippet = `<zen-mega-menu></zen-mega-menu>`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.menuRef()?.nativeElement;
    if (el) {
      el.sections = [
        {
          id: 'products',
          label: 'محصولات',
          groups: [
            {
              title: 'زیرساخت',
              links: [
                { label: 'هسته زنیث', description: 'مدیریت وضعیت و تزریق وابستگی' },
                { label: 'مسیریاب تودرتو', description: 'کنترل لایه‌ها و گاردها' },
              ],
            },
            {
              title: 'رابط کاربری',
              links: [
                { label: 'کامپوننت‌های فرم', description: 'ورودی‌های تخصصی فارسی' },
                { label: 'نمایش داده', description: 'گانت، تقویم و پیوت' },
              ],
            },
          ],
        },
        {
          id: 'resources',
          label: 'منابع',
          groups: [
            {
              title: 'مستندات',
              links: [{ label: 'راهنمای مهاجرت', description: 'گام‌های ارتقا' }],
            },
          ],
        },
      ];
    }
  }

  onSelect(event: Event): void {
    const link = (event as CustomEvent<{ link?: { label: string } }>).detail?.link;
    if (link) this.selectedLink.set(link.label);
  }
}
