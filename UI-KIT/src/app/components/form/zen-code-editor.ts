import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-code-editor-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-code-editor&gt;</h1>
        <p class="text-slate-400">یک ادیتور کد فوق پیشرفته و واکنش‌گرا (Interactive Code Editor Component) با مکانیزم شمارش اتوماتیک خطوط، کنترل کلید تب (Indent Capture) و استایل جذاب بومی بر پایه پوسته تیره مونو (Dark Mono Code Theme)</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پنل تعاملی ویرایشگر کدهای پیکربندی پروژه</span>
          <span class="text-xs text-slate-500 font-mono">Real-time Code Playground</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4 flex flex-col justify-between">
            <div>
              <h3 class="text-xs font-semibold text-slate-400 mb-2 font-sans text-right">آزمایشگاه کدنویسی</h3>
              
              <zen-code-editor 
                id="playground-codeeditor"
                label="فایل کانفیگ سرویس (JSON)" 
                language="json"
                height="220px"
                required
                [attr.value]="codeValue()"
                (change)="onChange($event)">
              </zen-code-editor>
            </div>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button
                type="button"
                (click)="loadDemoCode()"
                class="px-3 py-1.5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-600/20 rounded text-xs transition-colors cursor-pointer select-none">
                بارگذاری نمونه JSON
              </button>
              <button
                type="button"
                (click)="resetPlayground()"
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاکسازی کدهای ویرایشگر
              </button>
            </div>
          </div>

          <!-- Output Panel -->
          <div class="w-full bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-4 flex flex-col h-full justify-between">
              <div>
                <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                  <span>وضعیت آنی کدهای استخراج شده (Live Extracted Value)</span>
                  <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">Editor State</span>
                </h4>

                <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs flex flex-col items-start min-h-[220px] relative">
                  @if (codeValue()) {
                    <pre class="text-emerald-400 leading-relaxed text-left w-full h-[180px] overflow-auto whitespace-pre-wrap font-mono text-[11px]">{{ codeValue() }}</pre>
                  } @else {
                    <div class="text-slate-600 text-center text-xs leading-relaxed w-full h-full flex items-center justify-center">کد های نوشته شده به محض تغییر در این قسمت نمایش داده می شوند.</div>
                  }
                </div>
              </div>

              @if (codeValue()) {
                <div class="border-t border-[#27272A]/80 pt-2 flex items-center justify-between">
                  <span class="text-[10px] text-slate-500">حجم محتوا: {{ codeValue().length }} کاراکتر</span>
                  <span class="text-[10px] text-emerald-400 font-sans flex items-center gap-1">
                    <span class="w-1.5 h-1.5 bg-[#10B981] rounded-full animate-ping"></span>
                    <span>همگام سازی شده</span>
                  </span>
                </div>
              }
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 font-sans">جدول پارامترهای ویرایشگر (zen-code-editor Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع دادگانی</th>
                <th class="p-3">مقدار پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیحات تکمیلی کامپوننت</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">'ویرایشگر کد'</td>
                <td class="p-3">برچسب متنی اصلی نمایش داده شده بالای کادر ادیتور</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">language</td>
                <td class="p-3">string</td>
                <td class="p-3">'javascript'</td>
                <td class="p-3">شناسه متنی زبان جهت برچسب گوشه راست (مانند typescript، json، HTML)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">height</td>
                <td class="p-3">string</td>
                <td class="p-3">'200px'</td>
                <td class="p-3">اندازه ارتفاع عمودی کادر ادیتور به صورت پیکسل یا درصد</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">محتوای متنی خام ذخیره شده درون ادیتور کد</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال ساختن قابلیت تایپ کدهای جدید</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Usage Instructions -->
      <div class="my-8 space-y-4">
        <h2 class="text-lg font-semibold text-slate-100 mb-2">طرز استفاده درون کامپوننت ها</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="شماره‌گذاری خطوط و مدیریت Tab در مرورگر و پس از mounted شدن textarea داخلی اجرا می‌شوند."
        a11yNote="برای خروج از تله کلید Tab هنگام حرکت با کیبورد، دکمه Escape یا راهنمای خروج از ویرایشگر توصیه می‌شود."
        edgeNote="متن کد همیشه به‌صورت چپ‌به‌راست (LTR) نمایش داده می‌شود تا خوانایی براکت‌ها و تورفتگی‌ها در محیط RTL حفظ شود."
      />
    </div>
  `
})
export class ZenCodeEditorDoc {
  readonly htmlSnippet = `<zen-code-editor
  label="پیکربندی گیت هاب وب هوک"
  language="json"
  height="220px"
  required>
</zen-code-editor>`;
  codeValue = signal('');

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    this.codeValue.set(detail?.value || '');
  }

  loadDemoCode() {
    const demoJson = `{
  "projectName": "Zenith Web Components",
  "version": "4.2.1-beta",
  "active": true,
  "theme": "Dracula Dark OS",
  "features": [
    "Web Components core",
    "Zoneless Angular support",
    "Tailwind V4 integration"
  ]
}`;
    this.codeValue.set(demoJson);
    const el = document.getElementById('playground-codeeditor') as (HTMLElement & { value?: string }) | null;
    if (el) {
      el.value = demoJson;
    }
  }

  resetPlayground() {
    this.codeValue.set('');
    const el = document.getElementById('playground-codeeditor') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
