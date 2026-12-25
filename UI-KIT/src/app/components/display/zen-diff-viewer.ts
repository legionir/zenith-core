import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed, ViewChild, ElementRef, AfterViewInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-diff-viewer-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-105 mb-2">نمایشگر تفاوت نسخه تفاضلی — Diff Viewer</h1>
        <p class="text-slate-400">یک ابزار قدرتمند بومی با قابلیت مقایسه هوشمند خط‌به‌خط متون به دو شکل مجزا (Split) یا یکپارچه (Unified)؛ ایده‌آل برای مقایسه نسخه‌های فایل‌ها، تغییرات پیکربندی، کدهای برنامه‌نویسی و تاریخچه تغییرات.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start mb-8">
        
        <!-- Controls & Editor inputs -->
        <div class="bg-[#121214]/65 border border-[#27272A] rounded-xl p-6 space-y-4">
          <h2 class="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <span class="material-icons text-indigo-400">compare_arrows</span>
            تنظیمات و ورودی اطلاعات تفاضلی
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Left Editor: Old Value -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">متن نسخه قدیمی (نسخه اول):</span>
              <textarea 
                [value]="oldValueInput()" 
                (input)="onOldValueChange($event)" 
                rows="6" 
                class="w-full p-3 font-mono text-xs rounded border border-[#27272A] bg-[#09090B] text-slate-200 outline-none focus:border-indigo-500 transition-colors leading-relaxed" 
                dir="ltr"></textarea>
            </div>

            <!-- Right Editor: New Value -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">متن نسخه جدید (تغییر یافته):</span>
              <textarea 
                [value]="newValueInput()" 
                (input)="onNewValueChange($event)" 
                rows="6" 
                class="w-full p-3 font-mono text-xs rounded border border-[#27272A] bg-[#09090B] text-slate-200 outline-none focus:border-indigo-500 transition-colors leading-relaxed" 
                dir="ltr"></textarea>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <!-- Mode selection -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">نحوه نمایش (mode):</span>
              <select [value]="playMode()" (change)="onModeChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="split">صفحه دو ستونه (Split)</option>
                <option value="unified">نمای یکپارچه (Unified)</option>
              </select>
            </div>

            <!-- Title: Old -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">عنوان ستون چپ:</span>
              <input type="text" [value]="oldTitleInput()" (input)="onOldTitleChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>

            <!-- Title: New -->
            <div class="space-y-1.5 text-right">
              <span class="text-xs font-semibold text-slate-400 block pb-1">عنوان ستون راست:</span>
              <input type="text" [value]="newTitleInput()" (input)="onNewTitleChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>
          </div>
        </div>

        <!-- Live Preview Component -->
        <div class="space-y-4">
          <h2 class="text-sm font-semibold text-slate-350">پیش‌نمایش وب‌کامپوننت (Web Component Live Output)</h2>
          
          <zen-diff-viewer 
            #diffViewer
            [attr.mode]="playMode()"
            [attr.old-title]="oldTitleInput()"
            [attr.new-title]="newTitleInput()">
          </zen-diff-viewer>

          <div class="bg-[#18181B] border border-[#27272A]/50 rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">تگ والد تولید شده</h3>
            <pre class="bg-[#09090B] p-3 rounded font-mono text-xs text-indigo-350 overflow-x-auto text-left" dir="ltr">{{ generatedCode() }}</pre>
          </div>
        </div>

      </div>

      <!-- API Reference -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">جدول مرجع عملکردی (API Reference)</h2>
        
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute / Property</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد در توسعه</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">oldValue</td>
                <td class="py-3 px-4 text-emerald-400">string (Property)</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">مقدار متنی سند اولیه جهت مقایسه. به صورت property مقداردهی می‌شود.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">newValue</td>
                <td class="py-3 px-4 text-emerald-400">string (Property)</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">مقدار متنی نسخه اعمال شده دوم جهت شناسایی تفاضل‌ها.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">mode</td>
                <td class="py-3 px-4 text-slate-300">string ("split" | "unified")</td>
                <td class="py-3 px-4">"split"</td>
                <td class="py-3 px-4 font-sans text-right">تعیین نوع ساختار مقایسه. ستونی (split) یا پیوسته روی خطوط اصلی (unified).</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">old-title</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">"نسخه قبل"</td>
                <td class="py-3 px-4 font-sans text-right">عنوان هدر ستون مربوط به نسخه اولیه.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">new-title</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">"نسخه جدید"</td>
                <td class="py-3 px-4 font-sans text-right">عنوان هدر ستون مربوط به نسخه ثانویه.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Use cases -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">راهنمای استفاده در JS و کدنویسی</h2>
        
        <zen-code-block language="typescript">
          {{ typescriptSample }}
        </zen-code-block>
      </div>

      <zen-doc-notes
        ssrNote="المان <zen-diff-viewer> در زمان SSR اسکلت پایه را رندر کرده و مقایسه خط‌به‌خط و هایلایت تفاوت‌ها پس از اتصال در مرورگر انجام می‌شود."
        a11yNote="کدها با جهت‌گیری ایزوله LTR و تفکیک متنی نمایش داده می‌شوند تا خطاهای خوانش در چیدمان RTL رخ ندهد."
        edgeNote="برای فایل‌های بسیار حجیم (بیش از ۱۰ هزار خط) بهتر است متن‌ها پیش از ارسال به oldValue و newValue صفحه‌بندی یا خلاصه شوند."
      />
    </div>
  `
})
export class ZenDiffViewerDoc implements AfterViewInit {
  @ViewChild('diffViewer', { static: false }) diffViewer!: ElementRef;

  readonly typescriptSample = `interface ZenDiffViewerElement extends HTMLElement {
  oldValue: string;
  newValue: string;
}

const diffViewer = document.querySelector('zen-diff-viewer') as ZenDiffViewerElement | null;

if (diffViewer) {
  diffViewer.oldValue = 'const name = "Poya";\\nconsole.log("Hello " + name);';
  diffViewer.newValue = 'const name = "Poya Rahimi";\\nconsole.log(\`Hello \${name}\`);\\n// Added new comment here!';
}`;

  // Signal States
  readonly oldValueInput = signal<string>(`{\n  "appName": "Zenith Kit",\n  "version": "1.4.0",\n  "status": "beta",\n  "packages": ["auth", "store"]\n}`);
  readonly newValueInput = signal<string>(`{\n  "appName": "Zenith UI Kit",\n  "version": "1.5.0",\n  "status": "stable",\n  "author": "Zenith Team",\n  "packages": ["auth", "store", "charts"]\n}`);

  readonly playMode = signal<string>('split');
  readonly oldTitleInput = signal<string>('نسخه قبلی (v1.4)');
  readonly newTitleInput = signal<string>('نسخه جدید (v1.5)');

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-diff-viewer`;
    code += `\n  mode="${this.playMode()}"`;
    code += `\n  old-title="${this.oldTitleInput()}"`;
    code += `\n  new-title="${this.newTitleInput()}"`;
    code += `>\n</zen-diff-viewer>`;
    return code;
  });

  constructor() {
    // Reactively update original web component values when signal inputs are altered
    effect(() => {
      const oldVal = this.oldValueInput();
      const newVal = this.newValueInput();
      if (this.diffViewer && this.diffViewer.nativeElement) {
        this.diffViewer.nativeElement.oldValue = oldVal;
        this.diffViewer.nativeElement.newValue = newVal;
      }
    });

    // Handle attributes rerender effect trigger
    effect(() => {
      this.playMode();
      this.oldTitleInput();
      this.newTitleInput();
      setTimeout(() => {
        if (this.diffViewer && this.diffViewer.nativeElement) {
          this.diffViewer.nativeElement.oldValue = this.oldValueInput();
          this.diffViewer.nativeElement.newValue = this.newValueInput();
        }
      }, 50);
    });
  }

  ngAfterViewInit() {
    if (this.diffViewer && this.diffViewer.nativeElement) {
      this.diffViewer.nativeElement.oldValue = this.oldValueInput();
      this.diffViewer.nativeElement.newValue = this.newValueInput();
    }
  }

  onOldValueChange(event: Event) {
    this.oldValueInput.set((event.target as HTMLTextAreaElement).value);
  }

  onNewValueChange(event: Event) {
    this.newValueInput.set((event.target as HTMLTextAreaElement).value);
  }

  onModeChange(event: Event) {
    this.playMode.set((event.target as HTMLSelectElement).value);
  }

  onOldTitleChange(event: Event) {
    this.oldTitleInput.set((event.target as HTMLInputElement).value);
  }

  onNewTitleChange(event: Event) {
    this.newTitleInput.set((event.target as HTMLInputElement).value);
  }
}
