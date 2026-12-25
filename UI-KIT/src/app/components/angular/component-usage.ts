import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { ZenNotificationService, ZenThemeService } from '@zenith/angular';

interface Product {
  readonly id: number;
  readonly name: string;
  readonly price: number;
  readonly stock: number;
  readonly categoryId: number;
}

interface CategoryItem {
  readonly id: number;
  readonly name: string;
}

@Component({
  selector: 'app-zen-angular-component-usage',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-angular-component-usage-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">استفاده در کامپوننت Angular 21</h1>
        <p class="text-slate-600 dark:text-slate-400">مدیریت واکنش‌پذیر محصولات با Signal، فرم افزودن داخلی و سرویس‌های تزریق‌شده Zenith بدون وابستگی به popup مرورگر.</p>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div class="bg-slate-50 dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-200 dark:border-[#27272A]/40 pb-3">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <mat-icon class="text-emerald-500 text-sm">play_circle_filled</mat-icon>
              مدیریت تعاملی محصولات
            </h3>
            <span class="text-[11px] font-mono text-slate-500 dark:text-slate-400" dir="ltr">
              theme: {{ themeService.theme() }}
            </span>
          </div>

          <div class="bg-white dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
            <input
              type="text"
              [value]="searchQuery()"
              (input)="onSearchInput($event)"
              placeholder="جستجو در محصولات..."
              class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 outline-none text-xs text-slate-900 dark:text-slate-100 rounded-xl px-3 py-2 text-right transition-colors"
            />

            <div class="grid grid-cols-1 sm:grid-cols-[1fr_120px_auto] gap-2">
              <input
                type="text"
                [value]="newProductName()"
                (input)="onNewNameInput($event)"
                placeholder="نام محصول جدید"
                class="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
              />
              <input
                type="number"
                min="0"
                [value]="newProductPrice()"
                (input)="onNewPriceInput($event)"
                placeholder="قیمت (ریال)"
                dir="ltr"
                class="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                (click)="addProduct()"
                class="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-3 py-2 font-bold text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <mat-icon class="text-[14px] w-auto h-auto leading-none">add</mat-icon>
                افزودن
              </button>
            </div>

            <div class="flex gap-1.5 overflow-x-auto pb-1">
              @for (cat of categories(); track cat.id) {
                <button
                  type="button"
                  (click)="setCategory(cat.id)"
                  [class]="activeCategory() === cat.id ? 'bg-indigo-600 text-white border-transparent' : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800'"
                  class="px-3 py-1 text-[10px] rounded-full border transition-all select-none"
                >
                  {{ cat.name }}
                </button>
              }
            </div>

            @if (filteredProducts().length === 0) {
              <div class="text-center py-8 text-slate-500 text-xs">
                محصولی مطابق با فیلتر یافت نشد.
              </div>
            } @else {
              <div class="space-y-2">
                @for (prod of filteredProducts(); track prod.id) {
                  <div class="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/70 p-3 rounded-xl flex justify-between items-center gap-3">
                    <div class="min-w-0">
                      <p class="text-xs font-bold text-slate-900 dark:text-slate-200 truncate">{{ prod.name }}</p>
                      <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-mono text-left" dir="ltr">IRT {{ prod.price | number }}</p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <span
                        [class]="prod.stock > 0 ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20'"
                        class="px-2 py-0.5 rounded text-[9px] border font-bold"
                      >
                        {{ prod.stock > 0 ? 'موجود' : 'ناموجود' }}
                      </span>
                      <button
                        type="button"
                        (click)="deleteProduct(prod.id)"
                        aria-label="حذف محصول"
                        class="text-rose-500 hover:bg-rose-500/10 p-1 rounded-lg transition-colors"
                      >
                        <mat-icon class="text-[14px] w-auto h-auto leading-none">delete</mat-icon>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <div class="bg-slate-50 dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A]/70 rounded-2xl p-6 min-w-0">
          <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A]/40 pb-3">
            <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
            نمای کد پیاده‌سازی در کامپوننت
          </h3>
          <zen-code-block [code]="snippet" language="typescript"></zen-code-block>
        </div>
      </div>

      <zen-doc-api-table title="الگوهای استاندارد مصرف در کامپوننت Angular" [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="با استفاده از signal و computed بدون تغییر مستقیم window/document، رندر اولیه در سرور کامل و بدون عدم‌تطابق (Hydration Mismatch) انجام می‌شود."
        a11yNote="از OnPush و track روی تمام @forها استفاده کنید و از alert/prompt مرورگر پرهیز نمایید."
        edgeNote="برای وب‌کامپوننت‌های سفارشی، CUSTOM_ELEMENTS_SCHEMA را در کامپوننت Standalone تعریف کنید."
      />
    </div>
  `,
})
export class ZenAngularComponentUsage {
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'CUSTOM_ELEMENTS_SCHEMA', kind: 'API', type: 'SchemaMetadata', defaultValue: '—', description: 'اجازه استفاده مستقیم از تگ‌های <zen-*> در قالب کامپوننت‌های Standalone' },
    { name: 'ZenNotificationService', kind: 'API', type: 'Injectable', defaultValue: '—', description: 'نمایش اعلان‌های غیرمسدودکننده به جای alert مرورگر' },
    { name: 'ZenThemeService', kind: 'API', type: 'Injectable', defaultValue: '—', description: 'دسترسی واکنشی به وضعیت تم روشن/تاریک با سیگنال' },
  ];
  private readonly notifications = inject(ZenNotificationService);
  readonly themeService = inject(ZenThemeService);

  readonly searchQuery = signal('');
  readonly activeCategory = signal<number | null>(null);
  readonly newProductName = signal('');
  readonly newProductPrice = signal('1000000');

  readonly products = signal<Product[]>([
    { id: 101, name: 'گوشی موبایل سامسونگ S24', price: 54000000, stock: 12, categoryId: 1 },
    { id: 102, name: 'تی‌شرت نخی اسپرت مردانه', price: 650000, stock: 45, categoryId: 2 },
    { id: 103, name: 'کتری برقی هوشمند شیائومی', price: 2100000, stock: 0, categoryId: 3 },
    { id: 104, name: 'لپ‌تاپ گیمینگ ۱۶ اینچی اسوس', price: 78000000, stock: 4, categoryId: 1 },
  ]);

  readonly categories = signal<CategoryItem[]>([
    { id: 1, name: 'الکترونیک' },
    { id: 2, name: 'پوشاک' },
    { id: 3, name: 'خانگی' },
  ]);

  readonly filteredProducts = computed(() => {
    let list = this.products();
    const query = this.searchQuery().trim().toLowerCase();
    if (query) {
      list = list.filter((p) => p.name.toLowerCase().includes(query));
    }
    const cat = this.activeCategory();
    if (cat !== null) {
      list = list.filter((p) => p.categoryId === cat);
    }
    return list;
  });

  readonly snippet = `import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ZenNotificationService, ZenThemeService } from '@zenith/angular';

@Component({
  selector: 'app-product-manager',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`<button (click)="save()">ذخیره</button>\`
})
export class ProductManagerComponent {
  private readonly notifications = inject(ZenNotificationService);
  readonly theme = inject(ZenThemeService);
  readonly items = signal<string[]>([]);

  save(): void {
    this.notifications.success('تغییرات ذخیره شد.');
  }
}`;

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  onNewNameInput(event: Event): void {
    this.newProductName.set((event.target as HTMLInputElement).value);
  }

  onNewPriceInput(event: Event): void {
    this.newProductPrice.set((event.target as HTMLInputElement).value);
  }

  setCategory(id: number): void {
    this.activeCategory.update((current) => (current === id ? null : id));
  }

  deleteProduct(id: number): void {
    this.products.update((list) => list.filter((p) => p.id !== id));
    this.notifications.success('کالا با موفقیت از لیست حذف شد');
  }

  addProduct(): void {
    const name = this.newProductName().trim();
    if (!name) {
      this.notifications.warning('لطفاً نام محصول را وارد کنید');
      return;
    }
    const price = Math.max(0, parseInt(this.newProductPrice(), 10) || 0);
    const categoryId = this.activeCategory() ?? 1;
    this.products.update((list) => [
      { id: Date.now(), name, price, stock: 10, categoryId },
      ...list,
    ]);
    this.newProductName.set('');
    this.notifications.success(`محصول «${name}» به لیست اضافه شد`);
  }
}

export default ZenAngularComponentUsage;
