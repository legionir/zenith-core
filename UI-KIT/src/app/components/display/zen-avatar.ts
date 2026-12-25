import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-avatar-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-100 mb-2">تصویر کاربر و آواتار — Avatar Component</h1>
        <p class="text-slate-400">یک جزء مستقل برای نمایش تصویر پروفایل کاربران با پشتیبانی از حروف اختصاری خودکار، رنگ‌های پس‌زمینه پویا بر اساس نام و نشانگرهای وضعیت آنلاین بودن.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        <!-- Live Preview Component -->
        <div class="lg:col-span-1 space-y-4">
          <h2 class="text-sm font-semibold text-slate-350">پیش‌نمایش زنده وب‌کامپوننت</h2>
          <div class="bg-[#121214]/40 border border-[#27272A] p-6 rounded-xl flex items-center justify-center min-h-[175px] relative overflow-hidden">
            <zen-avatar 
              [attr.src]="playSrc() || null"
              [attr.name]="playName()"
              [attr.size]="playSize()"
              [attr.shape]="playShape()"
              [attr.status]="playStatus() || null"
              [attr.fallback-color]="playFallbackColor() || null">
            </zen-avatar>
          </div>
          
          <div class="bg-[#18181B] border border-[#27272A]/50 rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">کد تولید شده</h3>
            <pre class="bg-[#09090B] p-3 rounded font-mono text-xs text-indigo-350 overflow-x-auto text-left" dir="ltr">{{ generatedCode() }}</pre>
          </div>
        </div>

        <!-- Playground Controls -->
        <div class="lg:col-span-2 bg-[#121214]/60 border border-[#27272A] rounded-xl p-6 space-y-4">
          <h2 class="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <span class="material-icons text-indigo-400">tune</span>
            تنظیمات و شخصی‌سازی آواتار
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Source URL -->
            <div class="space-y-1.5 md:col-span-2">
              <div class="flex justify-between items-center bg-[#18181B] p-1.5 rounded border border-[#27272A]">
                <button (click)="usePresetImage()" class="px-2.5 py-1 text-[11px] rounded bg-indigo-650/20 text-indigo-300 hover:bg-indigo-600/30 transition-colors">استفاده از تصویر پیش‌فرض</button>
                <button (click)="clearImage()" class="px-2.5 py-1 text-[11px] rounded bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200 transition-colors">حذف تصویر (نمایش حروف)</button>
              </div>
              <label for="avatar-play-src" class="text-xs font-bold text-slate-400 mt-2 block">آدرس اینترنتی تصویر (src)</label>
              <input id="avatar-play-src" type="text" [value]="playSrc()" (input)="onSrcInput($event)" placeholder="مثال: https://images.unsplash.com/..." class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors" dir="ltr">
            </div>

            <!-- Name (fallback label) -->
            <div class="space-y-1.5">
              <label for="avatar-play-name" class="text-xs font-bold text-slate-400">نام کاربر (Name) جهت حروف اختصاری</label>
              <input id="avatar-play-name" type="text" [value]="playName()" (input)="onNameInput($event)" placeholder="یاسر خوانساری" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>

            <!-- Custom fallback-color -->
            <div class="space-y-1.5">
              <label for="avatar-play-fallback" class="text-xs font-bold text-slate-400">رنگ پس‌زمینه سفارشی حروف (اختیاری)</label>
              <input id="avatar-play-fallback" type="text" [value]="playFallbackColor()" (input)="onFallbackColorInput($event)" placeholder="کلاس Tailwind مانند: bg-emerald-700/20 text-emerald-400" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors" dir="ltr">
            </div>

            <!-- Size -->
            <div class="space-y-1.5">
              <label for="avatar-play-size" class="text-xs font-bold text-slate-400">اندازه (Size)</label>
              <select id="avatar-play-size" [value]="playSize()" (change)="onSizeChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="sm">کوچک (sm — 32px)</option>
                <option value="md">متوسط (md — 40px)</option>
                <option value="lg">بزرگ (lg — 56px)</option>
                <option value="xl">بسیار بزرگ (xl — 80px)</option>
              </select>
            </div>

            <!-- Shape -->
            <div class="space-y-1.5">
              <label for="avatar-play-shape" class="text-xs font-bold text-slate-400">شکل کادر (Shape)</label>
              <select id="avatar-play-shape" [value]="playShape()" (change)="onShapeChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="circle">دایره‌ای (circle — Profile standard)</option>
                <option value="square">مربعی مدرن (square — rounded-xl)</option>
              </select>
            </div>

            <!-- Status Indicator -->
            <div class="space-y-1.5 md:col-span-2">
              <label for="avatar-play-status" class="text-xs font-bold text-slate-400">وضعیت حضور کاربر (Status Overlay)</label>
              <select id="avatar-play-status" [value]="playStatus()" (change)="onStatusChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="">بدون وضعیت (none)</option>
                <option value="online">آنلاین (online — سبز متحرک)</option>
                <option value="away">غایب موقت (away — نارنجی)</option>
                <option value="busy">مشغول کار (busy — قرمز)</option>
                <option value="offline">آفلاین (offline — دایره توخالی)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Feature Highlights -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <span class="material-icons text-indigo-400">auto_awesome</span>
          قابلیت‌های هوشمند آواتار
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px] text-slate-400">
          <div class="space-y-2 border-l border-[#27272A]/45 pl-4 ml-2">
            <h3 class="font-semibold text-slate-200">تبدیل هوشمند نام به حروف اختصاری</h3>
            <p class="leading-relaxed">اگر تصویر پروفایل لود نشود یا وجود نداشته باشد، کامپوننت به طور خودکار حرف اول و آخر کلمات مجزای نام کاربر را استخراج کرده و به عنوان حروف اختصاری (مانند «یاسر خوانساری» به «یخ» یا «John Doe» به «JD») نمایش می‌دهد.</p>
          </div>
          <div class="space-y-2">
            <h3 class="font-semibold text-slate-200">رنگ‌های پس‌زمینه پویا و زیبا</h3>
            <p class="leading-relaxed">برای جلوگیری از تکراری شدن پس‌زمینه کاربران فاقد عکس، کامپوننت با محاسبه تابع هش اختصاصی (String Hash) بر اساس نام کاربر، به صورت خودکار یکی از گرادیان‌های رنگی هماهنگ با تم تاریک را تعیین می‌نماید.</p>
          </div>
        </div>
      </div>

      <!-- Static Examples Grid -->
      <div class="space-y-4 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span class="material-icons text-indigo-400">style</span>
          نمونه‌های آماده برای طرح‌بندی‌های مختلف
        </h2>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <!-- Item 1: Shapes Contrast -->
          <div class="bg-[#121214]/50 border border-[#27272A] rounded-xl p-5 space-y-4 flex flex-col items-center text-center">
            <h3 class="text-xs font-semibold text-slate-400 border-b border-[#27272A] pb-2 w-full">مقایسه اشکال پروفایل (Shapes)</h3>
            <div class="flex items-center gap-6">
              <div class="flex flex-col items-center gap-1.5">
                <zen-avatar name="امیرعلی حسینی" shape="circle" size="lg"></zen-avatar>
                <span class="text-[10px] text-slate-500 font-medium">ساده (circle)</span>
              </div>
              <div class="flex flex-col items-center gap-1.5">
                <zen-avatar name="امیرعلی حسینی" shape="square" size="lg"></zen-avatar>
                <span class="text-[10px] text-slate-500 font-medium">مربعی مدرن (square)</span>
              </div>
            </div>
          </div>

          <!-- Item 2: Status Indicator States -->
          <div class="bg-[#121214]/50 border border-[#27272A] rounded-xl p-5 space-y-4 flex flex-col items-center text-center">
            <h3 class="text-xs font-semibold text-slate-400 border-b border-[#27272A] pb-2 w-full">وضعیت‌های مختلف حضور (Status)</h3>
            <div class="flex items-center gap-4 flex-wrap justify-center">
              <zen-avatar name="Status Online" status="online" size="md"></zen-avatar>
              <zen-avatar name="Status Away" status="away" size="md"></zen-avatar>
              <zen-avatar name="Status Busy" status="busy" size="md"></zen-avatar>
              <zen-avatar name="Status Offline" status="offline" size="md"></zen-avatar>
            </div>
            <span class="text-[10px] text-slate-500">نشانگرهای وضعیت همراه با پالس نرم برای حالت‌های فعال</span>
          </div>

          <!-- Item 3: Sizing System Presets -->
          <div class="bg-[#121214]/50 border border-[#27272A] rounded-xl p-5 space-y-4 flex flex-col items-center justify-between text-center">
            <h3 class="text-xs font-semibold text-slate-400 border-b border-[#27272A] pb-2 w-full">ابعاد و اندازه‌ها (Sizes)</h3>
            <div class="flex items-end gap-3 justify-center">
              <div class="flex flex-col items-center gap-1">
                <zen-avatar name="SM" size="sm"></zen-avatar>
                <span class="text-[8px] text-slate-500 font-mono">sm (32px)</span>
              </div>
              <div class="flex flex-col items-center gap-1">
                <zen-avatar name="MD" size="md"></zen-avatar>
                <span class="text-[8px] text-slate-500 font-mono">md (40px)</span>
              </div>
              <div class="flex flex-col items-center gap-1">
                <zen-avatar name="LG" size="lg"></zen-avatar>
                <span class="text-[8px] text-slate-500 font-mono">lg (56px)</span>
              </div>
              <div class="flex flex-col items-center gap-1">
                <zen-avatar name="XL" size="xl"></zen-avatar>
                <span class="text-[8px] text-slate-500 font-mono">xl (80px)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- API Documentation Table -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">جدول مشخصات ابزار (API Reference)</h2>
        
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد و شرح فنی</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">src</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">آدرس اینترنتی تصویر مستقیم پروفایل کاربر جهت نمایش.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">name</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">نام کاربر برای محاسبه حروف اختصاری و هش رنگ پس‌زمینه.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">size</td>
                <td class="py-3 px-4 text-slate-300">'sm' | 'md' | 'lg' | 'xl'</td>
                <td class="py-3 px-4">'md'</td>
                <td class="py-3 px-4 font-sans text-right">اندازه کلی آواتار؛ از کوچک تا تصویر تمام‌قد داشبورد.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">shape</td>
                <td class="py-3 px-4 text-slate-300">'circle' | 'square'</td>
                <td class="py-3 px-4">'circle'</td>
                <td class="py-3 px-4 font-sans text-right">میزان انحنای لایه‌های بیرونی آواتار.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">status</td>
                <td class="py-3 px-4 text-slate-305">'online' | 'offline' | 'away' | 'busy' | ''</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">نشان دادن نقطه وضعیت حضور کاربر در گوشه پایینی آواتار.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">fallback-color</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">اعمال کلاس پس‌زمینه رنگی دستی کادر حروف اختصاری.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code Block Section -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">نمونه کد استفاده شده (HTML Integration)</h2>
        
        <zen-code-block language="html">
&lt;!-- تصویر ساده پروفایل با سایز متوسط --&gt;
&lt;zen-avatar 
  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&amp;fit=crop&amp;w=256&amp;q=80"
  name="زهرا اسدی"&gt;
&lt;/zen-avatar&gt;

&lt;!-- آواتار مربعی با حروف اختصاری اتوماتیک و وضعیت آنلاین بودن --&gt;
&lt;zen-avatar 
  name="آرش کشاورز" 
  shape="square" 
  size="lg" 
  status="online"&gt;
&lt;/zen-avatar&gt;

&lt;!-- آواتار بزرگ بدون تصویر با رنگ پس‌زمینه زرد گندمی --&gt;
&lt;zen-avatar 
  name="سپهر راد" 
  size="xl" 
  fallback-color="bg-amber-600/30 text-amber-200 border border-amber-500/30"&gt;
&lt;/zen-avatar&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenAvatarDoc {
  // Preset online photo resource
  private readonly defaultPresetUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80';

  // Playground state signals
  readonly playSrc = signal<string>(this.defaultPresetUrl);
  readonly playName = signal<string>('سعید رادوین');
  readonly playSize = signal<string>('xl');
  readonly playShape = signal<string>('circle');
  readonly playStatus = signal<string>('online');
  readonly playFallbackColor = signal<string>('');

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-avatar`;
    if (this.playSrc()) {
      code += `\n  src="${this.playSrc()}"`;
    }
    code += `\n  name="${this.playName()}"`;
    code += `\n  size="${this.playSize()}"`;
    code += `\n  shape="${this.playShape()}"`;
    if (this.playStatus()) {
      code += `\n  status="${this.playStatus()}"`;
    }
    if (this.playFallbackColor()) {
      code += `\n  fallback-color="${this.playFallbackColor()}"`;
    }
    code += `>\n</zen-avatar>`;
    return code;
  });

  // Playground handlers
  usePresetImage() {
    this.playSrc.set(this.defaultPresetUrl);
  }

  clearImage() {
    this.playSrc.set('');
  }

  onSrcInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playSrc.set(input.value);
  }

  onNameInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playName.set(input.value);
  }

  onFallbackColorInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playFallbackColor.set(input.value);
  }

  onSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.playSize.set(select.value);
  }

  onShapeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.playShape.set(select.value);
  }

  onStatusChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.playStatus.set(select.value);
  }
}
