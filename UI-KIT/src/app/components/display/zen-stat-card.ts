import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-stat-card-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-100 mb-2">کارت آمار — Stat Card Component</h1>
        <p class="text-slate-400">یک جزء ایده‌آل و مدرن برای بخش داشبورد، نمایش آمار، ارقام کلیدی، نرخ رشد و شاخص‌های کارکرد (KPI).</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        <!-- Live Preview Component -->
        <div class="lg:col-span-1 space-y-4">
          <h2 class="text-sm font-semibold text-slate-350">پیش‌نمایش زنده وب‌کامپوننت</h2>
          <div class="bg-[#121214]/40 border border-[#27272A] p-6 rounded-xl flex items-center justify-center min-h-[170px] relative overflow-hidden">
            <zen-stat-card 
              [attr.label]="playLabel()"
              [attr.value]="playValue()"
              [attr.change]="playChange()"
              [attr.change-type]="playChangeType()"
              [attr.icon]="playIcon()"
              [attr.icon-color]="playIconColor()"
              [attr.trend-label]="playTrendLabel()"
              class="w-full">
            </zen-stat-card>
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
            تنظیمات و شخصی‌سازی کارت آمار
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Label -->
            <div class="space-y-1.5">
              <label for="stat-play-label" class="text-xs font-bold text-slate-400">عنوان شاخص (Label)</label>
              <input id="stat-play-label" type="text" [value]="playLabel()" (input)="onLabelInput($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>

            <!-- Value -->
            <div class="space-y-1.5">
              <label for="stat-play-value" class="text-xs font-bold text-slate-400">مقدار عددی (Value)</label>
              <input id="stat-play-value" type="text" [value]="playValue()" (input)="onValueInput($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>

            <!-- Change -->
            <div class="space-y-1.5">
              <label for="stat-play-change" class="text-xs font-bold text-slate-400">میزان نوسان / رشد (Change)</label>
              <input id="stat-play-change" type="text" [value]="playChange()" (input)="onChangeInput($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>

            <!-- Change Type -->
            <div class="space-y-1.5">
              <label for="stat-play-change-type" class="text-xs font-bold text-slate-400">نوع نوسان (Change Type)</label>
              <select id="stat-play-change-type" [value]="playChangeType()" (change)="onTypeChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="increase">رشد صعودی (increase)</option>
                <option value="decrease">افت نزولی (decrease)</option>
                <option value="neutral">خنثی / بدون تغییر (neutral)</option>
              </select>
            </div>

            <!-- Icon -->
            <div class="space-y-1.5">
              <label for="stat-play-icon" class="text-xs font-bold text-slate-400">کد آیکون متریال (Icon)</label>
              <input id="stat-play-icon" type="text" [value]="playIcon()" (input)="onIconInput($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>

            <!-- Icon Color -->
            <div class="space-y-1.5">
              <label for="stat-play-icon-color" class="text-xs font-bold text-slate-400">رنگ آیکون (Icon Color)</label>
              <select id="stat-play-icon-color" [value]="playIconColor()" (change)="onIconColorChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="indigo">بنفش (indigo)</option>
                <option value="emerald">سبز (emerald)</option>
                <option value="rose">قرمز (rose)</option>
                <option value="sky">آبی (sky)</option>
                <option value="amber">نارنجی (amber)</option>
                <option value="default">خاکستری (default)</option>
              </select>
            </div>

            <!-- Trend Label -->
            <div class="space-y-1.5 md:col-span-2">
              <label for="stat-play-trend-label" class="text-xs font-bold text-slate-400">توضیح زیرین نوسان (Trend Label)</label>
              <input id="stat-play-trend-label" type="text" [value]="playTrendLabel()" (input)="onTrendLabelInput($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>
          </div>
        </div>
      </div>

      <!-- Dashboard Layout Simulation -->
      <div class="space-y-4 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span class="material-icons text-indigo-400">dashboard</span>
          طراحی داشبورد آمار واکنش‌گرا (Dashboard Grid)
        </h2>
        <p class="text-sm text-slate-400">با چیدمان مناسب کارت‌های آمار در یک شبکه واکنش‌گرا، جذابیت و خوانایی داشبورد خود را بهبود ببخشید.</p>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 pt-2">
          <zen-stat-card 
            label="فروش کل ماه" 
            value="۱۲۲,۳۴۰,۰۰۰ ریال" 
            change="+۱۹.۴%" 
            change-type="increase" 
            icon="monetization_on" 
            icon-color="emerald" 
            trend-label="نسبت به کل ماه قبل">
          </zen-stat-card>

          <zen-stat-card 
            label="ثبت‌نام اعضای حدید" 
            value="۱,۴۳۰ کاربر" 
            change="+۸.۲%" 
            change-type="increase" 
            icon="person_add" 
            icon-color="indigo" 
            trend-label="در ۳۰ روز گذشته">
          </zen-stat-card>

          <zen-stat-card 
            label="لغو تراکنش‌ها" 
            value="۱۸ مورد" 
            change="-۱۲.۵%" 
            change-type="decrease" 
            icon="cancel_presentation" 
            icon-color="rose" 
            trend-label="کاهش عالی عودت‌ها">
          </zen-stat-card>

          <zen-stat-card 
            label="سرعت پردازش توکن" 
            value="۳۲۰ms" 
            change="پایدار" 
            change-type="neutral" 
            icon="speed" 
            icon-color="sky" 
            trend-label="وضعیت سرورها سبز">
          </zen-stat-card>
        </div>
      </div>

      <!-- API Documentation -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مستندات مشخصه‌ها و ویژگی‌ها (API Document)</h2>
        
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">مشخصه (Attribute)</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">توضیحات عملکرد</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">label</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">'شاخص کلیدی'</td>
                <td class="py-3 px-4 font-sans text-right">عنوان اصلی نمایش داده شده در بالای کارت.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">value</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">'۰'</td>
                <td class="py-3 px-4 font-sans text-right">نرخ یا آمار کلیدی عددی/متنی.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">change</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">میزان افزایش یا کاهش در دوره تناوب فعلی.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">change-type</td>
                <td class="py-3 px-4 text-slate-300">'increase' | 'decrease' | 'neutral'</td>
                <td class="py-3 px-4">'neutral'</td>
                <td class="py-3 px-4 font-sans text-right">تعیین نوع رنگ‌بندی و آیکون جهت دار نوسان.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">icon</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">آیکون متریال قرار گرفته در هدر کارت.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">icon-color</td>
                <td class="py-3 px-4 text-slate-305">'indigo' | 'emerald' | 'rose' | 'sky' | 'amber' | 'default'</td>
                <td class="py-3 px-4">'default'</td>
                <td class="py-3 px-4 font-sans text-right">تعیین رنگ و پس‌زمینه افکت آیکون.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">trend-label</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">متن مکمل آوزا رشد، نمایش داده شده در پایین کارت.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code Block Section -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">نحوه استفاده در کدهای HTML</h2>
        
        <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
      </div>

      <zen-doc-notes
        ssrNote="در SSR بدون وابستگی به آبجکت‌های سراسری رندر شده و در کلاینت صفات تغییر یافته بلافاصله بروزرسانی می‌شوند."
        a11yNote="شاخص‌های رشد/افت (increase/decrease) علاوه بر رنگ، توسط علامت و آیکون متمایز نیز نمایش داده می‌شوند."
        edgeNote="از escapeHtml برای مقادیر متنی label، value، change و trend-label استفاده می‌شود تا ایمنی XSS تضمین گردد."
      />
    </div>
  `
})
export class ZenStatCardDoc {
  readonly htmlSnippet = `<!-- نمونه ساده -->
<zen-stat-card
  label="کاربران آنلاین"
  value="۱۲٫۴۵۰ نفر">
</zen-stat-card>

<!-- نمونه کامل همراه با آیکون و نوسان صعودی -->
<zen-stat-card
  label="نرخ کلیک بنر"
  value="۴٫۸۲٪"
  change="+۰٫۷٪"
  change-type="increase"
  icon="mouse"
  icon-color="indigo"
  trend-label="نسبت به هفته پیش">
</zen-stat-card>`;
  // Playground state signals
  readonly playLabel = signal<string>('فروش کل روزانه');
  readonly playValue = signal<string>('۴,۸۵۰,۰۰۰ ریال');
  readonly playChange = signal<string>('+۱۸.۳%');
  readonly playChangeType = signal<string>('increase');
  readonly playIcon = signal<string>('payments');
  readonly playIconColor = signal<string>('emerald');
  readonly playTrendLabel = signal<string>('پیشرفت نسبت به دیروز');

  readonly generatedCode = computed<string>(() => {
    return `<zen-stat-card
  label="${this.playLabel()}"
  value="${this.playValue()}"
  change="${this.playChange()}"
  change-type="${this.playChangeType()}"
  icon="${this.playIcon()}"
  icon-color="${this.playIconColor()}"
  trend-label="${this.playTrendLabel()}">
</zen-stat-card>`;
  });

  // Playground handlers
  onLabelInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playLabel.set(input.value);
  }

  onValueInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playValue.set(input.value);
  }

  onChangeInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playChange.set(input.value);
  }

  onTypeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.playChangeType.set(select.value);
  }

  onIconInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playIcon.set(input.value);
  }

  onIconColorChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.playIconColor.set(select.value);
  }

  onTrendLabelInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playTrendLabel.set(input.value);
  }
}
