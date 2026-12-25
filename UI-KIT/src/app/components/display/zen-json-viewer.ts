import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed, ViewChild, ElementRef, AfterViewInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-json-viewer-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-105 mb-2">نمایشگر هوشمند ساختار JSON Viewer — JSON</h1>
        <p class="text-slate-400">یک جزء پیشرفته، تعاملی و زیبا جهت خطایابی و آنالیز پاسخ شبکه‌ها (REST APIs)، مستندسازی ساختارهای داده و کاوش درختی اشیاء چندلایه‌ای پیچیده با قابلیت باز و بسته کردن نودها.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start mb-8">
        
        <!-- Controls & Text Editor -->
        <div class="bg-[#121214]/65 border border-[#27272A] rounded-xl p-6 space-y-4">
          <h2 class="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <span class="material-icons text-indigo-400">edit_note</span>
            مخزن ورودی داده‌های خام (Raw Data Input)
          </h2>
          
          <div class="space-y-1.5">
            <span class="text-xs font-semibold text-slate-400 block pb-1">ویرایش متن خام JSON برای شبیه‌سازی زنده:</span>
            <textarea 
              [value]="rawJsonText()" 
              (input)="onJsonInput($event)" 
              rows="12" 
              class="w-full p-4 font-mono text-xs rounded border border-[#27272A] bg-[#09090B] text-slate-200 outline-none focus:border-indigo-505 transition-colors leading-relaxed" 
              dir="ltr"></textarea>
            @if (jsonError()) {
              <div class="text-xs text-rose-450 flex items-center gap-1.5 mt-1">
                <span class="material-icons text-[14px]">error_outline</span>
                <span>فرمت جی‌سان وارد شده غیر معتبر است!</span>
              </div>
            } @else {
              <div class="text-xs text-emerald-450 flex items-center gap-1.5 mt-1">
                <span class="material-icons text-[14px]">done_all</span>
                <span>فرمت ساختار داده هماهنگ و تایید شد.</span>
              </div>
            }
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <!-- Depth Control -->
            <div class="space-y-1.5">
              <span class="text-xs font-bold text-slate-400 block pb-1">عمق باز شدن اولیه (depth)</span>
              <select [value]="playDepth()" (change)="onDepthChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="1">فقط ساختار اصلی (عمق ۱)</option>
                <option value="2">ستون‌های سطح متوسط (عمق ۲)</option>
                <option value="3">تمام کلیدها و آرایه‌ها (عمق ۳)</option>
                <option value="5">نمایش کامل آبجکت (عمق ۵)</option>
              </select>
            </div>

            <!-- Copy button enable/disable -->
            <div class="space-y-1.5 flex flex-col justify-end">
              <label class="flex items-center gap-2 bg-[#18181B] p-2 rounded border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors">
                <input type="checkbox" [checked]="playCopyButton()" (change)="toggleCopyButton()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                <span class="text-xs font-medium text-slate-300 select-none">نمایش دکمه کپی در هدر</span>
              </label>
            </div>
          </div>
        </div>

        <!-- Live Preview Component -->
        <div class="space-y-4">
          <h2 class="text-sm font-semibold text-slate-350">خروجی تعاملی رندر شده (Interactive Web Component Output)</h2>
          
          <zen-json-viewer 
            #jsonViewer
            [attr.depth]="playDepth()"
            [attr.copy-button]="playCopyButton() ? '' : null">
          </zen-json-viewer>

          <div class="bg-[#18181B] border border-[#27272A]/50 rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">تگ مورد استفاده</h3>
            <pre class="bg-[#09090B] p-3 rounded font-mono text-xs text-indigo-350 overflow-x-auto text-left" dir="ltr">{{ generatedCode() }}</pre>
          </div>
        </div>

      </div>

      <!-- Features lists -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های برجسته و استثنایی</h2>
        <ul class="space-y-2.5 text-xs text-slate-400 leading-normal">
          <li class="flex items-start gap-2">
            <span class="material-icons text-indigo-400 text-sm mt-0.5">check_circle</span>
            <span><strong>رنگ‌بندی موضوعی هوشمند (Syntax Colors)</strong>: نمایش متمایز رشته‌ها (String)، اعداد (Number)، مقادیر منطقی (Boolean)، آرایه‌ها و مقادیر null با کنتراست رنگ عالی و جذاب.</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="material-icons text-indigo-400 text-sm mt-0.5">check_circle</span>
            <span><strong>برچسب‌های خلاصه هوشمند</strong>: هنگامی که یک آبجکت یا آرایه را مینیفای و بسته می‌کنید، تعداد کلیدها یا آیتم‌های درونی آن به عنوان راهنما نمایش داده می‌شود (مثلا <code class="bg-zinc-800 px-1 py-0.5 rounded text-indigo-300">Object(5)</code>).</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="material-icons text-indigo-400 text-sm mt-0.5">check_circle</span>
            <span><strong>سیستم بر پایه Delegation</strong>: برخلاف سیستم‌های رندرینگ دیگر که به ازای هر لایه ده‌ها EventListener مجزا ثبت می‌کنند، این ابزار با داشتن یک شنونده رویداد مرکزی روی بدنه والد، بی‌نهایت سریع عمل کرده و حافظه مرورگر را فرسوده نمی‌سازد.</span>
          </li>
        </ul>
      </div>

      <!-- API Reference -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">جدول مرجع خط عملکردی (API Reference)</h2>
        
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute / property</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد در توسعه</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">data</td>
                <td class="py-3 px-4 text-emerald-400">unknown</td>
                <td class="py-3 px-4">null</td>
                <td class="py-3 px-4 font-sans text-right">مهمترین ویژگی که داده خام شیء یا آرایه را جهت رندر درختی برای وب‌کامپوننت ارسال می‌کند (باید از طریق پروپرتی ست شود).</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">depth</td>
                <td class="py-3 px-4 text-emerald-400">string / number</td>
                <td class="py-3 px-4">2</td>
                <td class="py-3 px-4 font-sans text-right">تعیین عمق پیش‌فرض باز بودن شاخه‌های درختی زمان رندر اولیه.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">copy-button</td>
                <td class="py-3 px-4 text-slate-300">boolean (attribute)</td>
                <td class="py-3 px-4">false</td>
                <td class="py-3 px-4 font-sans text-right">نمایش نوار ابزار بالا شامل دکمه "کپی اطلاعات" با کپی مستقیم سیستمی در کلیپ‌بورد.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code blocks and use cases wrapper -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">نحوه به کارگیری در فریمورک‌ها (TypeScript / Vanilla JS)</h2>
        
        <zen-code-block language="typescript">
interface ZenJsonViewerElement extends HTMLElement &#123;
  data: unknown;
&#125;

// دسترسی به وب‌کامپوننت و پاس دادن اطلاعات به شکل مستقیم
const viewer = document.getElementById('my-viewer') as ZenJsonViewerElement | null;

if (viewer) &#123;
  viewer.data = &#123;
    status: "success",
    code: 200,
    data: &#123;
      userName: "آریا امینی",
      role: "Super Admin",
      activeProjectCount: 14
    &#125;
  &#125;;
&#125;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenJsonViewerDoc implements AfterViewInit {
  @ViewChild('jsonViewer', { static: false }) jsonViewer!: ElementRef;

  // States
  readonly playDepth = signal<string>('2');
  readonly playCopyButton = signal<boolean>(true);
  readonly jsonError = computed<boolean>(() => {
    try {
      JSON.parse(this.rawJsonText());
      return false;
    } catch {
      return true;
    }
  });
  
  // Default raw JSON text
  readonly rawJsonText = signal<string>(JSON.stringify({
    transaction: {
      id: "tx-98218-a",
      amount: 1450000,
      verified: true
    },
    client: {
      name: "شرکت پویا پیشرو",
      members: ["مریم اسدی", "علی رضایی"],
      location: null
    },
    meta: {
      origin: "European Gateway",
      nodes: [102, 105, { active: true, backup: "node-b" }]
    }
  }, null, 2));

  // Computed data object parsed from text
  readonly parsedData = computed<unknown>(() => {
    try {
      return JSON.parse(this.rawJsonText());
    } catch {
      return null;
    }
  });

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-json-viewer`;
    code += `\n  depth="${this.playDepth()}"`;
    if (this.playCopyButton()) {
      code += `\n  copy-button`;
    }
    code += `>\n</zen-json-viewer>`;
    return code;
  });

  constructor() {
    // Watch for parsing changes and update custom element property reactively
    effect(() => {
      const data = this.parsedData();
      if (this.jsonViewer && this.jsonViewer.nativeElement && data !== null) {
        this.jsonViewer.nativeElement.data = data;
      }
    });

    // Watch for depth or other changes and trigger re-assignment just in case
    effect(() => {
      this.playDepth();
      this.playCopyButton();
      setTimeout(() => {
        const data = this.parsedData();
        if (this.jsonViewer && this.jsonViewer.nativeElement && data !== null) {
          this.jsonViewer.nativeElement.data = data;
        }
      }, 50);
    });
  }

  ngAfterViewInit() {
    // Initial data load on view mount
    const data = this.parsedData();
    if (this.jsonViewer && this.jsonViewer.nativeElement && data !== null) {
      this.jsonViewer.nativeElement.data = data;
    }
  }

  onDepthChange(event: Event) {
    this.playDepth.set((event.target as HTMLSelectElement).value);
  }

  toggleCopyButton() {
    this.playCopyButton.update(v => !v);
  }

  onJsonInput(event: Event) {
    this.rawJsonText.set((event.target as HTMLTextAreaElement).value);
  }
}
