import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  inject,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import type { ZenAvatarGroup } from '@zenith/components';

@Component({
  selector: 'app-zen-avatar-group-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-avatar-group&gt; — گروه آواتار</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش هم‌پوشان اعضای تیم با شمارنده مازاد <code dir="ltr">+N</code> و نام هر کاربر.</p>
      </div>
      <div class="p-6 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] flex items-center gap-4">
        <zen-avatar-group #groupEl max="4" size="40"></zen-avatar-group>
        <span class="text-xs text-slate-500 dark:text-slate-400">۶ عضو (نمایش ۴ نفر اول)</span>
      </div>
      <zen-doc-api-table title="جدول API کامپوننت zen-avatar-group" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="المان در SSR بدون وابستگی به DOM کلاینت رندر شده و آرایه members پس از اتصال مقداردهی می‌شود."
        a11yNote="هر آواتار دارای متن جایگزین یا عنوان نام عضو بوده و شمارنده مازاد تعداد نفرات باقی‌مانده را نمایش می‌دهد."
        edgeNote="اگر آدرس عکس عضو معتبر نباشد، حروف اول نام به عنوان آواتار متنی امن با escapeHtml نمایش داده می‌شود."
      />
    </div>
  `,
})
export class ZenAvatarGroupDoc implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly groupRef = viewChild<ElementRef<ZenAvatarGroup>>('groupEl');
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'max', kind: 'Attribute', type: 'number', defaultValue: '4', description: 'حداکثر آواتار قابل نمایش قبل از شمارنده +N' },
    { name: 'size', kind: 'Attribute', type: 'number', defaultValue: '36', description: 'قطر هر دایره آواتار به پیکسل' },
    { name: 'members', kind: 'Property', type: 'ZenAvatarGroupMember[]', defaultValue: '[]', description: 'آرایه اعضا شامل name و اختیاری src' },
  ];
  readonly snippet = `<zen-avatar-group max="4" size="40"></zen-avatar-group>`;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.groupRef()?.nativeElement;
    if (el) {
      el.members = [
        { name: 'سارا محمدی' },
        { name: 'علی رضایی' },
        { name: 'نگار کریمی' },
        { name: 'مهدی احمدی' },
        { name: 'مینا کاظمی' },
        { name: 'رضا نوری' },
      ];
    }
  }
}

@Component({
  selector: 'app-zen-panorama-doc',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">&lt;zen-panorama&gt; — نمایشگر پانوراما ۳۶۰ درجه</h1>
        <p class="text-slate-600 dark:text-slate-400">امکان چرخش با درگ اشاره‌گر، کلیدهای جهت‌دار و بزرگ‌نمایی با اسکرول ماوس.</p>
      </div>
      <zen-panorama height="260px" alt="نمای آزمایشی پانوراما"></zen-panorama>
      <zen-doc-api-table title="جدول API کامپوننت zen-panorama" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="html" />
      <zen-doc-notes
        ssrNote="ابعاد قاب در SSR تنظیم شده و رویدادهای درگ/چرخ ماوس تنها در مرورگر متصل می‌شوند."
        a11yNote="کلیدهای جهت‌دار چپ/راست زاویه دید را تغییر می‌دهند و صفت alt برای متن جایگزین تصویر تنظیم می‌شود."
        edgeNote="مسیر تصویر پیش از اعمال از sanitizeUrl عبور می‌کند و در نبود src نمای پیش‌نمایش شبکه‌ای ایمن نمایش داده می‌شود."
      />
    </div>
  `,
})
export class ZenPanoramaDoc {
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'src', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'آدرس تصویر عریض ۳۶۰ درجه' },
    { name: 'height', kind: 'Attribute', type: 'string', defaultValue: "'300px'", description: 'ارتفاع قاب نمایشگر پانوراما' },
    { name: 'alt', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'متن جایگزین دسترس‌پذیر تصویر' },
  ];
  readonly snippet = `<zen-panorama src="https://example.com/pano.jpg" height="320px" alt="تور مجازی"></zen-panorama>`;
}
