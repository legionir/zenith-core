import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-page-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-page</h1>
        <p class="text-slate-600 dark:text-slate-400">کانتینر صفحه با پشتیبانی از Safe Area، قفل جهت و محافظت از Pull-to-Refresh</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        کامپوننت <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-page&gt;</code> چارچوب استاندارد هر صفحه در روتینگ بوده و
        امکاناتی مانند فاصله داخلی، نوار عنوان و کنترل رفتار موبایل را ارائه می‌دهد.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش کانتینر صفحه</h2>
          <button type="button" (click)="safeArea.set(!safeArea())" class="px-3 py-1.5 rounded-lg text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
            Safe Area: {{ safeArea() ? 'فعال' : 'غیرفعال' }}
          </button>
        </div>
        <zen-page padding="1.25rem" [attr.safe-area]="safeArea() ? '' : null" class="block rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B]">
          <p class="text-xs text-slate-700 dark:text-slate-300">محتوای داخل کامپوننت zen-page با حاشیه امن {{ safeArea() ? 'فعال' : 'عادی' }}.</p>
        </zen-page>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="در SSR قفل جهت (Screen Orientation) یا fullscreen اجرا نمی‌شوند و تمام APIهای مرورگر با گارد ایمن محافظت شده‌اند."
        a11yNote="برای عنوان اصلی صفحه داخل محتوا یک تگ <h1> یکتا قرار دهید."
        edgeNote="ویژگی safe-area به‌طور خودکار از env(safe-area-inset-*) در نمایشگرهای ناچ‌دار موبایل بهره می‌برد."
      />
    </div>
  `,
})
export class ZenPageDoc {
  readonly safeArea = signal(true);

  readonly htmlExample = `<zen-page padding="2rem" safe-area pull-guard title="داشبورد">
  <h1>نمای کلی</h1>
</zen-page>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'padding', kind: 'Attribute', type: 'CSS length', defaultValue: "'1rem'", description: 'فاصله داخلی محتوای صفحه.' },
    { name: 'safe-area', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'اعمال حاشیه امن سیستم‌عامل (ناچ موبایل و نوار وضعیت).' },
    { name: 'pull-guard', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'جلوگیری از کشیده شدن ناخواسته صفحه به پایین (Pull-to-Refresh).' },
    { name: 'zen-orientation', kind: 'Attribute', type: "'portrait' | 'landscape'", defaultValue: 'undefined', description: 'درخواست قفل جهت نمایشگر در مرورگرهای پشتیبانی‌کننده.' },
    { name: 'layout / title', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'تنظیم چیدمان صفحه و عنوان هدر داخلی در صورت استفاده از layout.' },
    { name: 'navbarActions', kind: 'Property', type: 'ZenPageNavbarAction[]', defaultValue: '[]', description: 'تنظیم دکمه‌های عملیات نوار بالای صفحه.' },
  ];
}
