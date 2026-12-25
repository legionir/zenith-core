import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-list-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">لیست (zen-list / zen-list-item)</h1>
        <p class="text-slate-600 dark:text-slate-400">نمایش داده‌ها در قالب لیست همراه با آیکون، آواتار، عنوان و توضیحات</p>
      </div>

      <section class="max-w-md w-full mx-auto space-y-3">
        <div class="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>روی یک آیتم کلیک کنید</span>
          <span>انتخاب فعلی: {{ selectedTitle() }}</span>
        </div>
        <zen-list>
          <zen-list-item title="پروفایل کاربری" description="تنظیمات ناحیه کاربری" icon="person" (click)="selectedTitle.set('پروفایل کاربری')"></zen-list-item>
          <zen-list-item title="امنیت حساب" description="رمز عبور و تایید دو مرحله‌ای" icon="security" (click)="selectedTitle.set('امنیت حساب')"></zen-list-item>
          <zen-list-item title="خروج از حساب" description="پایان نشست فعلی" icon="logout" (click)="selectedTitle.set('خروج از حساب')"></zen-list-item>
        </zen-list>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="codeExample"></zen-code-block>
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="المان‌ها با escapeHtml روی title، description و URL آواتار رندر شده و در کلاینت تکمیل می‌شوند."
        a11yNote="برای آیتم‌های تعاملی و قابل کلیک، قرار دادن role='button' یا تگ <a> داخل اسلات انتهایی توصیه می‌شود."
        edgeNote="اگر همزمان avatar و icon ارسال شود، آواتار در اولویت نمایش قرار می‌گیرد."
      />
    </div>
  `,
})
export class ZenListDoc {
  readonly selectedTitle = signal('هیچ‌کدام');

  readonly codeExample = `<zen-list>
  <zen-list-item
    title="پروفایل کاربری"
    description="تنظیمات ناحیه کاربری"
    icon="person">
  </zen-list-item>
</zen-list>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'title', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'عنوان اصلی ردیف در zen-list-item.' },
    { name: 'description', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'متن فرعی زیر عنوان.' },
    { name: 'icon', kind: 'Attribute', type: 'Material Icon name', defaultValue: "''", description: 'نام آیکون متریال در ابتدای ردیف.' },
    { name: 'avatar', kind: 'Attribute', type: 'image URL', defaultValue: "''", description: 'نشانی تصویر آواتار (پس از اعتبارسنجی sanitizeUrl).' },
  ];
}
