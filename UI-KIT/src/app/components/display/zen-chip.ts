import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenNotificationManager } from '@zenith/core';

@Component({
  selector: 'app-zen-chip-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-100 mb-2">تگ هوشمند و چیپ — Chip Component</h1>
        <p class="text-slate-400">یک جزء کوچک پویا برای دسته‌بندی موضوعی، انتخاب برچسب‌ها، فیلترهای چندگانه و نمایش آیتم‌های قابل حذف با پشتیبانی از آیکون و تصویر آواتار.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        <!-- Live Preview Component -->
        <div class="lg:col-span-1 space-y-4">
          <h2 class="text-sm font-semibold text-slate-350">پیش‌نمایش زنده وب‌کامپوننت</h2>
          <div class="bg-[#121214]/40 border border-[#27272A] p-6 rounded-xl flex items-center justify-center min-h-[175px] relative overflow-hidden">
            <zen-chip 
              [attr.variant]="playVariant()"
              [attr.icon]="playIcon() || null"
              [attr.avatar]="playAvatar() || null"
              [attr.disabled]="playDisabled() ? '' : null"
              [attr.selected]="playSelected() ? '' : null"
              [attr.removable]="playRemovable() ? '' : null"
              (remove)="onChipRemoved()">
              {{ playLabel() }}
            </zen-chip>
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
            تنظیمات شخصی‌سازی چیپ
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Label (text) -->
            <div class="space-y-1.5 md:col-span-2">
              <label for="chip-play-label" class="text-xs font-bold text-slate-400">نوشته داخل چیپ (Label)</label>
              <input id="chip-play-label" type="text" [value]="playLabel()" (input)="onLabelInput($event)" placeholder="مثلا: رابط کاربری" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
            </div>

            <!-- Variant -->
            <div class="space-y-1.5">
              <label for="chip-play-variant" class="text-xs font-bold text-slate-400">تم رنگ‌بندی (Variant)</label>
              <select id="chip-play-variant" [value]="playVariant()" (change)="onVariantChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="default">معمولی / خاکستری (default)</option>
                <option value="primary">رنگ اصلی بنفش (primary)</option>
                <option value="success">سبز موفقیت (success)</option>
                <option value="warning">نارنجی هشدار (warning)</option>
                <option value="destructive">قرمز مخرب (destructive)</option>
                <option value="info">آبی کارهای اطلاعاتی (info)</option>
              </select>
            </div>

            <!-- Material Icon -->
            <div class="space-y-1.5">
              <label for="chip-play-icon" class="text-xs font-bold text-slate-400">آیکون متریال (Icon — اختیاری)</label>
              <input id="chip-play-icon" type="text" [value]="playIcon()" (input)="onIconInput($event)" placeholder="کدهای متریال مانند: label, local_offer, tag" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors" dir="ltr">
            </div>

            <!-- Avatar Image URL -->
            <div class="space-y-1.5 md:col-span-2">
              <label for="chip-play-avatar" class="text-xs font-bold text-slate-400">عکس آواتار پروفرایل (Avatar URL — اختیاری)</label>
              <input id="chip-play-avatar" type="text" [value]="playAvatar()" (input)="onAvatarInput($event)" placeholder="آدرس تصویر جهت نمایش در سمت راست نوشته" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors" dir="ltr">
            </div>

            <!-- Checkboxes Toggle Attributes -->
            <div class="space-y-2 pt-2 md:col-span-2">
              <span class="text-xs font-bold text-slate-400 block mb-1">ویژگی‌های رفتاری (Attributes)</span>
              
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <!-- Removable mode -->
                <label class="flex items-center gap-2 bg-[#18181B] p-2.5 rounded border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors">
                  <input type="checkbox" [checked]="playRemovable()" (change)="toggleRemovable()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                  <span class="text-xs font-medium text-slate-300 select-none">قابل حذف (removable)</span>
                </label>

                <!-- Selected mode -->
                <label class="flex items-center gap-2 bg-[#18181B] p-2.5 rounded border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors">
                  <input type="checkbox" [checked]="playSelected()" (change)="toggleSelected()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                  <span class="text-xs font-medium text-slate-300 select-none">انتخاب شده (selected)</span>
                </label>

                <!-- Disabled mode -->
                <label class="flex items-center gap-2 bg-[#18181B] p-2.5 rounded border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors">
                  <input type="checkbox" [checked]="playDisabled()" (change)="toggleDisabled()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                  <span class="text-xs font-medium text-slate-300 select-none">غیرفعال (disabled)</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters & Action Demo -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <span class="material-icons text-indigo-400">filter_alt</span>
          نمونه تعاملی: فیلترینگ و انتخاب تگ‌ها
        </h2>
        <p class="text-xs text-slate-405 mb-4 leading-relaxed">روی تگ‌های زیر کلیک کنید تا انتخاب شوند. همچنین می‌توانید مواردی که علامت ضربدر دارند را حذف کنید.</p>
        
        <div class="flex flex-wrap items-center gap-2.5 p-4 rounded-lg bg-[#09090B] border border-[#27272A]/50">
          @for (tag of dynamicTags(); track tag.id) {
            <zen-chip 
              [attr.variant]="tag.variant"
              [attr.selected]="tag.selected ? '' : null"
              [attr.removable]="tag.removable ? '' : null"
              [attr.icon]="tag.icon || null"
              (click)="toggleTag(tag.id)"
              (remove)="removeTag(tag.id)">
              {{ tag.name }}
            </zen-chip>
          } @empty {
            <div class="text-xs text-slate-500 w-full text-center py-2">همه برچسب‌ها حذف شدند. <button (click)="resetTags()" class="text-indigo-400 hover:underline">بازنشانی تگ‌ها</button></div>
          }
        </div>
      </div>

      <!-- Static Gallery -->
      <div class="space-y-4 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span class="material-icons text-indigo-400">grid_view</span>
          نمونه‌های آماده طرح‌بندی (Use Cases)
        </h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <!-- Card 1: User Avatars Chips -->
          <div class="bg-[#121214]/50 border border-[#27272A] rounded-xl p-5 space-y-4">
            <h3 class="text-sm font-semibold text-slate-300 border-b border-[#27272A] pb-2">لیست اعضای تیم (User Chips)</h3>
            <p class="text-xs text-slate-450 leading-relaxed mb-4">مناسب برای نمایش اعضای پروژه، تخصیص کار یا فیلد گیرندگان در نامه‌ها.</p>
            <div class="flex items-center gap-2 flex-wrap">
              <zen-chip avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80">مریم اسدی</zen-chip>
              <zen-chip avatar="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=128&q=80" removable>رضا علوی</zen-chip>
              <zen-chip avatar="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=128&q=80">سارا راد</zen-chip>
            </div>
          </div>

          <!-- Card 2: Technologies and Categories -->
          <div class="bg-[#121214]/50 border border-[#27272A] rounded-xl p-5 space-y-4">
            <h3 class="text-sm font-semibold text-slate-300 border-b border-[#27272A] pb-2">دسته‌بندی‌های فنی (Tags & Topics)</h3>
            <p class="text-xs text-slate-450 leading-relaxed mb-4">آیکون‌های شخصی‌سازی شده برای نمایش پشته فناوری یا ویژگی‌های مقاله.</p>
            <div class="flex items-center gap-2 flex-wrap">
              <zen-chip variant="primary" icon="code">Angular</zen-chip>
              <zen-chip variant="success" icon="electric_bolt">Reactive</zen-chip>
              <zen-chip variant="warning" icon="palette">Tailwind CSS</zen-chip>
              <zen-chip variant="info" icon="cloud">Cloud Run</zen-chip>
            </div>
          </div>
        </div>
      </div>

      <!-- API Reference -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">جدول مرجع مشخصات (API Reference)</h2>
        
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute / Event</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد در توسعه</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">label</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">عنوان نوشته شده در چیپ؛ در صورت نبودن، نوشته درونی خوانده می‌شود.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">variant</td>
                <td class="py-3 px-4 text-slate-300">'default' | 'primary' | 'success' | 'warning' | 'destructive' | 'info'</td>
                <td class="py-3 px-4">'default'</td>
                <td class="py-3 px-4 font-sans text-right">رنگ تم و استایل اصلی چیپ.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">icon</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">نام آیکون متریال کادربندی برای نمایش جلوی متن.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">avatar</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">آدرس عکس کوچکی که در بدنه چیپ قبل از متن نمایش داده می‌شود.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">removable</td>
                <td class="py-3 px-4 text-slate-300">boolean (attribute)</td>
                <td class="py-3 px-4">false</td>
                <td class="py-3 px-4 font-sans text-right">فعال‌سازی دکمه ضربدر برای لغو یا حذف تگ.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">selected</td>
                <td class="py-3 px-4 text-slate-300">boolean (attribute)</td>
                <td class="py-3 px-4">false</td>
                <td class="py-3 px-4 font-sans text-right">تنظیم تگ روی حالت تایید یا فعال (با تغییر رنگ پس‌زمینه خیره‌کننده).</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">disabled</td>
                <td class="py-3 px-4 text-slate-300">boolean (attribute)</td>
                <td class="py-3 px-4">false</td>
                <td class="py-3 px-4 font-sans text-right">غیرفعال‌سازی کلیکی و تغییر رنگ به طیف فاقد کنتراست.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">(remove)</td>
                <td class="py-3 px-4 text-orange-400">Event Class</td>
                <td class="py-3 px-4">-</td>
                <td class="py-3 px-4 font-sans text-right">رویداد ارسالی هنگام فشرده شدن دکمه ضربدر حذف (removable).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code Block -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">راهنمای به کارگیری در HTML</h2>
        
        <zen-code-block language="html">
&lt;!-- تگ کپسولی بنفش رنگ همراه با آیکون و ضربدر لغو --&gt;
&lt;zen-chip variant="primary" icon="label" removable (remove)="handleRemove($event)"&gt;
  رابط کاربری
&lt;/zen-chip&gt;

&lt;!-- تگ پروفایل کاربر انتخاب شده --&gt;
&lt;zen-chip avatar="https://picsum.photos/32" selected&gt;
  آریا امینی
&lt;/zen-chip&gt;

&lt;!-- چیپ غیرقابل ویرایش خاکستری --&gt;
&lt;zen-chip variant="default" disabled&gt;
  بایگانی شده
&lt;/zen-chip&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenChipDoc {
  // Playground state signals
  readonly playLabel = signal<string>('مباحث پیشرفته انگولار');
  readonly playVariant = signal<string>('primary');
  readonly playIcon = signal<string>('school');
  readonly playAvatar = signal<string>('');
  readonly playDisabled = signal<boolean>(false);
  readonly playSelected = signal<boolean>(false);
  readonly playRemovable = signal<boolean>(true);

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-chip`;
    code += `\n  variant="${this.playVariant()}"`;
    if (this.playIcon()) {
      code += `\n  icon="${this.playIcon()}"`;
    }
    if (this.playAvatar()) {
      code += `\n  avatar="${this.playAvatar()}"`;
    }
    if (this.playSelected()) {
      code += `\n  selected`;
    }
    if (this.playDisabled()) {
      code += `\n  disabled`;
    }
    if (this.playRemovable()) {
      code += `\n  removable`;
    }
    code += `>\n  ${this.playLabel()}\n</zen-chip>`;
    return code;
  });

  onChipRemoved() {
    ZenNotificationManager.show('رویداد حذف (remove) برای وب‌کامپوننت چیپ صادر شد!', 'info');
  }

  // Playground handlers
  onLabelInput(event: Event) {
    this.playLabel.set((event.target as HTMLInputElement).value);
  }

  onVariantChange(event: Event) {
    this.playVariant.set((event.target as HTMLSelectElement).value);
  }

  onIconInput(event: Event) {
    this.playIcon.set((event.target as HTMLInputElement).value);
  }

  onAvatarInput(event: Event) {
    this.playAvatar.set((event.target as HTMLInputElement).value);
  }

  toggleDisabled() {
    this.playDisabled.update(v => !v);
  }

  toggleSelected() {
    this.playSelected.update(v => !v);
  }

  toggleRemovable() {
    this.playRemovable.update(v => !v);
  }

  // Tags filter demo state
  readonly dynamicTags = signal<{ id: number; name: string; variant: string; selected: boolean; removable: boolean; icon?: string }[]>([
    { id: 1, name: 'توسعه وب', variant: 'primary', selected: true, removable: false, icon: 'web' },
    { id: 2, name: 'طراحی سیستم', variant: 'info', selected: false, removable: true },
    { id: 3, name: 'امنیت داده', variant: 'destructive', selected: false, removable: true, icon: 'security' },
    { id: 4, name: 'اتوماسیون', variant: 'success', selected: true, removable: true, icon: 'bolt' },
    { id: 5, name: 'جلسه توسعه', variant: 'warning', selected: false, removable: false }
  ]);

  toggleTag(id: number) {
    this.dynamicTags.update(tags => tags.map(tag => {
      if (tag.id === id) {
        return { ...tag, selected: !tag.selected };
      }
      return tag;
    }));
  }

  removeTag(id: number) {
    this.dynamicTags.update(tags => tags.filter(tag => tag.id !== id));
  }

  resetTags() {
    this.dynamicTags.set([
      { id: 1, name: 'توسعه وب', variant: 'primary', selected: true, removable: false, icon: 'web' },
      { id: 2, name: 'طراحی سیستم', variant: 'info', selected: false, removable: true },
      { id: 3, name: 'امنیت داده', variant: 'destructive', selected: false, removable: true, icon: 'security' },
      { id: 4, name: 'اتوماسیون', variant: 'success', selected: true, removable: true, icon: 'bolt' },
      { id: 5, name: 'جلسه توسعه', variant: 'warning', selected: false, removable: false }
    ]);
  }
}
