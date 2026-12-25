import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-swipe-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-swipe</h1>
        <p class="text-slate-600 dark:text-slate-400">تشخیص چهار جهت حرکت سوایپ روی دستگاه‌های لمسی</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-swipe</code> جابجایی بیش از ۳۰ پیکسل بین
        <code class="font-mono" dir="ltr">touchstart</code> و <code class="font-mono" dir="ltr">touchend</code> را به جهات چهارگانه تبدیل می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">شبیه‌سازی جهت</h2>
        <div class="flex flex-wrap items-center gap-2">
          @for (dir of ['left', 'right', 'up', 'down']; track dir) {
            <button type="button" (click)="direction.set(dir)" class="px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-[#27272A] hover:border-indigo-500">
              {{ dir }}
            </button>
          }
          <span class="text-xs font-mono text-indigo-600 dark:text-indigo-400 ms-2" dir="ltr">direction = {{ direction() }}</span>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده touchstart با passive: true و touchend تنها در مرورگر ثبت می‌شوند."
        a11yNote="برای ژست‌های سوایپ موبایل حتماً جایگزین دکمه‌ای در دسکتاپ و دسترس‌پذیری قرار دهید."
        edgeNote="آستانه تشخیص حداقل ۳۰ پیکسل است تا کلیک یا لمس تصادفی به‌عنوان سوایپ ثبت نشود."
      />
    </div>
  `,
})
export class ZenSwipeDoc {
  readonly direction = signal('none');

  readonly htmlExample = `<div zen-swipe="handleSwipe">روی این کارت سوایپ کنید</div>

<script type="module">
  import { ZenSwipe } from 'zenith/directives/zen-swipe';
  ZenSwipe.apply(document.body, {
    handleSwipe: ({ direction }) => console.log('Swipe direction:', direction),
  });
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-swipe', kind: 'Attribute', type: 'string (method key)', defaultValue: "''", description: 'نام متد داخل context جهت دریافت { direction, originalEvent } با یکی از مقادیر left/right/up/down.' },
    { name: 'ZenSwipe.apply(root, context)', kind: 'Method', type: '(root: HTMLElement, context: Record<string, unknown>) => void', defaultValue: '-', description: 'اتصال تشخیص سوایپ به تمام المان‌های [zen-swipe] داخل root.' },
  ];
}
