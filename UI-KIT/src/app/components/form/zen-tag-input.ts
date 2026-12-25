import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, AfterViewInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-tag-input-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-tag-input&gt;</h1>
        <p class="text-slate-400">فیلد ورودی برچسب (Custom Tag/Token Input) با ایجاد نشان‌ها به صورت پویا با فشردن کلید Enter یا ویرگول فارسی و انگلیسی، پشتیبانی از پس‌زمینه فکوس، حذف با کیبورد و محدودسازی تعداد برچسب‌ها</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">ورودی چندگزینه‌ای تگ‌ها یا علاقه‌مندی‌ها</span>
          <span class="text-xs text-slate-500 font-mono">Dynamic Interactive Tag Input</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">برچسب‌های موضوعی مقاله (تا ۵ مورد)</h3>
            
            <zen-tag-input 
              id="playground-taginput"
              label="برچسب‌ها" 
              placeholder="برچسب جدید را بنویسید و Enter بزنید..." 
              max-tags="5"
              required
              [attr.value]="tagsValue()"
              (change)="onChange($event)">
            </zen-tag-input>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button 
                (click)="resetPlayground()" 
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاک کردن همه برچسب‌ها
              </button>
            </div>
          </div>

          <!-- Output Log Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>رویداد تغییر برچسب‌ها (Live Tag Array)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">State View</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs space-y-3">
                <p class="text-slate-400">Comma-separated Value: <span class="text-indigo-400 font-bold">"{{ tagsValue() }}"</span></p>
                <p class="text-slate-400">Total Count: <span class="text-slate-200 font-bold">{{ tagsCount() }} / ۵</span></p>
                <div class="border-t border-[#27272A] pt-2 mt-2">
                  <p class="text-[10px] text-slate-500 leading-relaxed">
                    با افزودن برچسب جدید یا حذف برچسب‌های فعلی، المان رویداد <code class="bg-[#18181B] px-1 py-0.5 rounded text-[#10B981]">change</code> را با مقدار رشته جدا شده به وسیله کاما صادر می‌کند.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">ویژگی‌های المان (zen-tag-input Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع کاراکتر</th>
                <th class="p-3">پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">برچسب متنی زیبای بالای فیلد ورودی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'برچسب وارد کنید...'</td>
                <td class="p-3">متن راهنمای اینپوت داخل درگاه در زمان خالی بودن فیلد برچسب‌ها</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">max-tags</td>
                <td class="p-3">number | string</td>
                <td class="p-3">Infinity</td>
                <td class="p-3">حداکثر تعداد کلمات/تگ‌های مجاز جهت درج در فیلد</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">تگ‌های درج شده که به صورت رشته ادغام شده از طریق کاما (,) قابل واکشی هستند</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">change (Event)</td>
                <td class="p-3">CustomEvent&lt;&#123; tags: string[]; value: string &#125;&gt;</td>
                <td class="p-3">—</td>
                <td class="p-3">هنگام افزودن یا حذف برچسب با جزئیات آرایه و رشته ارسال می‌شود</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">validate() / reset()</td>
                <td class="p-3">Method</td>
                <td class="p-3">—</td>
                <td class="p-3">اعتبارسنجی وضعیت الزامی و پاکسازی کامل برچسب‌ها و خطاها</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code Examples -->
      <section class="space-y-4">
        <h2 class="text-lg font-semibold text-slate-100">نمونه کد HTML و Angular Standalone</h2>
        <zen-code-block [code]="htmlSnippet" language="html" />
        <zen-code-block [code]="tsSnippet" language="typescript" />
      </section>

      <zen-doc-notes
        ssrNote="کامپوننت در SSR ساختار پایه را رندر کرده و مدیریت لیست برچسب‌ها پس از اتصال در مرورگر فعال می‌شود."
        a11yNote="دکمه حذف هر تگ دارای برچسب aria-label اختصاصی است و با کلید Backspace در ورودی خالی آخرین تگ حذف می‌شود."
        edgeNote="افزودن برچسب تکراری نادیده گرفته می‌شود و در صورت رسیدن به max-tags پیام خطای متناسب نمایش داده می‌شود؛ تمامی برچسب‌ها با escapeHtml ایمن‌سازی می‌شوند."
      />
    </div>
  `
})
export class ZenTagInputDoc implements AfterViewInit {
  tagsValue = signal('طراحی,کدنویسی,هاب,پشتیبانی');
  tagsCount = signal(4);

  readonly htmlSnippet = `<zen-tag-input
  label="مهارت‌ها"
  placeholder="برچسب بنویسید و Enter بزنید..."
  max-tags="5"
  required
  value="Angular,TypeScript">
</zen-tag-input>`;

  readonly tsSnippet = `import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';

@Component({
  selector: 'app-tags-form',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <zen-tag-input
      [attr.value]="tags()"
      max-tags="5"
      (change)="onTagsChange($event)">
    </zen-tag-input>
  \`,
})
export class TagsFormComponent {
  readonly tags = signal('UI,RTL');

  onTagsChange(event: Event): void {
    const detail = (event as CustomEvent<{ value?: string }>).detail;
    this.tags.set(detail?.value ?? '');
  }
}`;

  ngAfterViewInit() {
    this.updateTagsCount();
  }

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    const val = detail?.value || '';
    this.tagsValue.set(val);
    this.updateTagsCount();
  }

  updateTagsCount() {
    const arr = this.tagsValue() ? this.tagsValue().split(',') : [];
    this.tagsCount.set(arr.length);
  }

  resetPlayground() {
    this.tagsValue.set('');
    this.tagsCount.set(0);
    const el = document.getElementById('playground-taginput') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
