import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-highlight-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-highlight</h1>
        <p class="text-slate-600 dark:text-slate-400">برجسته‌سازی ایمن کلمات کلیدی در متن بدون ریسک XSS</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-highlight</code> با پیمایش
        <code class="font-mono" dir="ltr">TreeWalker</code> روی گره‌های متنی، کلیدواژه‌ها را داخل تگ ایمن
        <code class="font-mono" dir="ltr">&lt;mark&gt;</code> قرار می‌دهد.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center gap-3">
          <label for="highlight-kw" class="text-xs font-medium text-slate-700 dark:text-slate-300">کلیدواژه:</label>
          <input
            id="highlight-kw"
            type="text"
            [value]="keyword()"
            (input)="onKeywordInput($event)"
            class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#27272A] bg-white dark:bg-[#18181B] text-slate-900 dark:text-slate-100 text-xs"
          />
        </div>
        <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed rounded-xl bg-slate-50 dark:bg-[#18181B] p-4 border border-slate-200 dark:border-[#27272A]">
          فریمورک @if (keyword().trim() && text.includes(keyword().trim())) {
            <mark class="bg-amber-300 text-slate-950 rounded px-1">{{ keyword().trim() }}</mark>
          } برای ساخت رابط‌های کاربری سریع و امن طراحی شده است.
        </p>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="در متد apply شرط typeof document === 'undefined' بررسی می‌شود و در SSR خطایی ایجاد نمی‌کند."
        a11yNote="از تگ استاندارد HTML <mark> همراه با کنتراست بالای متن تیره (#09090b) استفاده می‌شود."
        edgeNote="رنگ ورودی توسط RegExp اعتبارسنجی می‌شود و از تزریق innerHTML جلوگیری می‌گردد."
      />
    </div>
  `,
})
export class ZenHighlightDoc {
  readonly keyword = signal('زنیث');
  readonly text = 'زنیث';

  onKeywordInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.keyword.set(target?.value ?? '');
  }

  readonly htmlExample = `<div zen-highlight="زنیث" data-zen-color="#fbbf24">فریمورک زنیث بسیار زیباست</div>

<script type="module">
  import { ZenHighlight } from 'zenith/directives/zen-highlight';
  ZenHighlight.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-highlight', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'کلمه یا عبارت کلیدی برای برجسته‌سازی در گره‌های متنی.' },
    { name: 'data-zen-color', kind: 'Attribute', type: 'CSS color', defaultValue: "'#fbbf24'", description: 'رنگ پس‌زمینه تگ <mark> (پس از اعتبارسنجی فرمت رنگ).' },
    { name: 'ZenHighlight.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'جستجو و برجسته‌سازی ایمن کلمات درون المان‌های [zen-highlight].' },
  ];
}
