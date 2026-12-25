import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-rich-text-editor-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-rich-text-editor&gt;</h1>
        <p class="text-slate-400">یک ادیتور متن پیشرفته و جذاب با امکان درج فرمت‌های غنی (WYSIWYG Rich Text Component) مجهز به ابزار نوار قالب‌بندی سریع (Bold, Italic, Underline, Dynamic Lists, Alignments) و پیاده‌سازی مبتنی بر بوم محلی</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پنل تعاملی ویرایشگر بیوگرافی و رزومه پرسنل</span>
          <span class="text-xs text-slate-500 font-mono">Real-time WYSIWYG Editor</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4 flex flex-col justify-between">
            <div>
              <h3 class="text-xs font-semibold text-slate-400 mb-2 font-sans text-right">آزمایشگاه متن فرمت‌دار</h3>
              
              <zen-rich-text-editor 
                id="playground-rte"
                label="شرح کامل دستاوردهای شغلی" 
                required
                [attr.value]="rteValue()"
                (change)="onChange($event)">
              </zen-rich-text-editor>
            </div>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button 
                (click)="loadDemoContent()"
                class="px-3 py-1.5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-600/20 rounded text-xs transition-colors cursor-pointer select-none">
                بارگذاری قالب نمونه
              </button>
              <button 
                (click)="resetPlayground()" 
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاکسازی قالب کادر
              </button>
            </div>
          </div>

          <!-- Output Panel -->
          <div class="w-full bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-4 flex flex-col h-full justify-between">
              <div>
                <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                  <span>خروجی کدهای نهایی تولید شده (Generated HTML Output)</span>
                  <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">HTML Source</span>
                </h4>

                <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs flex flex-col items-start min-h-[160px] max-h-[220px] overflow-y-auto relative select-all">
                  @if (rteValue()) {
                    <code class="text-indigo-300 leading-relaxed text-left w-full h-[180px] overflow-auto whitespace-pre-wrap font-mono text-[10px]" dir="ltr">{{ rteValue() }}</code>
                  } @else {
                    <div class="text-slate-600 text-center text-xs leading-relaxed w-full h-full flex items-center justify-center">به محض ویرایش متن بالا کدهای HTML تگ ها در این بند خودکار بروز می شوند.</div>
                  }
                </div>
              </div>

              <!-- Real HTML View Preview -->
              @if (rteValue()) {
                <div class="border-t border-[#27272A]/80 pt-4">
                  <h4 class="text-xs font-semibold text-slate-400 select-none mb-2">پیش‌نمایش تفسیری نهایی (Rendered View Preview):</h4>
                  <div class="bg-[#0c0c0e] border border-[#27272a] rounded p-4 text-slate-300 text-xs leading-relaxed overflow-y-auto" [innerHTML]="rteValue()"></div>
                </div>
              }
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 font-sans">جدول پارامترهای ادیتور متنی (zen-rich-text-editor Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع کاراکتر</th>
                <th class="p-3">پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیحات تکمیلی کامپوننت</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">'ویرایشگر متن پیشرفته'</td>
                <td class="p-3">برچسب متنی زیبای بالای فریم فیلد ادیتور</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">متن راهنمای خاکستری درون کادر در فرورفتگی های خالی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string (HTML)</td>
                <td class="p-3">''</td>
                <td class="p-3">متن قالب‌بندی شده خروجی نهایی به همراه همه استایل‌ها و تگ‌های تودرتو</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">قفل ویرایشگر و مسدود ساختن دسترسی به نوار ابزارها</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Usage Instructions -->
      <div class="my-8 space-y-4">
        <h2 class="text-lg font-semibold text-slate-100 mb-2">طرز استفاده کدهای Zenith</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <zen-code-block language="html">
&lt;zen-rich-text-editor 
  label="شرح کامل مشکلات بوجود آمده" 
  placeholder="توضیحات گام های بازتولید..." 
  required&gt;
&lt;/zen-rich-text-editor&gt;
          </zen-code-block>
        </div>
      </div>

    </div>
  `
})
export class ZenRichTextEditorDoc {
  rteValue = signal('');

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    this.rteValue.set(detail?.value || '');
  }

  loadDemoContent() {
    const demoHTML = `<strong>آقای آرش رادمنش</strong><br><em>سرپرست دپارتمان توسعه فرانت‌اند</em><ul><li>طراحی سیستم مدرن Zenith UI</li><li>تضمین صد در صدی انطباق با ملاک های دسترس‌پذیری WAI-ARIA</li><li>پیاده سازی لایه کلاینت با لودر هوشمند</li></ul><div style="text-align: right;">امضا و تایید نهایی پاییز ۱۴۰۵</div>`;
    this.rteValue.set(demoHTML);
    const el = document.getElementById('playground-rte') as (HTMLElement & { value?: string }) | null;
    if (el) {
      el.value = demoHTML;
    }
  }

  resetPlayground() {
    this.rteValue.set('');
    const el = document.getElementById('playground-rte') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
