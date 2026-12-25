import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-dialog-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">دیالوگ و مدال (Dialog / Modal)</h1>
        <p class="text-slate-400">یک کادر محاوره‌ای غنی با قابلیت‌های کاملاً بومی، پشتیبانی از تم‌های روشن/تیره و مدیریت برنامه‌ریزی شده</p>
      </div>

      <!-- Interactive Playground section -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-4 text-right">پیش‌نمایش‌های تعاملی</h3>
        
        <div class="flex flex-wrap gap-3">
          <button type="button" (click)="openDialog()" class="px-4 py-2 text-sm font-medium bg-[#27272A] hover:bg-[#3F3F46] text-slate-100 border border-[#3F3F46] rounded-xl transition-all shadow-sm">
            باز کردن دیالوگ اعلامی (Declarative)
          </button>

          <button type="button" (click)="triggerConfirm()" class="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-md shadow-indigo-500/10">
            تست تایید حذف برنامه‌ریزی شده (Programmatic)
          </button>
        </div>

        <div class="mt-4 text-xs text-slate-500 font-mono" id="confirm-status">
          وضعیت تایید: در انتظار دکمه تایید...
        </div>
      </div>

      <!-- Declarative dialog inside document -->
      <zen-dialog id="demo-doc-dialog" title="ثبت اطلاعات جدید">
        <div class="space-y-3 py-1">
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">شما کادر محاوره‌ای Zenith را با موفقیت فعال کردید. برای پر کردن اطلاعات خود می‌توانید از فیلدهای فرم استفاده کنید.</p>
          <div class="space-y-2">
            <label class="block text-xs font-medium text-slate-400" for="new-username-input">نام کاربری جدید</label>
            <input id="new-username-input" type="text" placeholder="مثال: amir_alavi" class="w-full px-3 py-1.5 text-sm bg-slate-50 dark:bg-[#18181B] border border-slate-200 dark:border-[#27272A] rounded-lg text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 transition-colors" />
          </div>
        </div>
        <div slot="footer">
          <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none" zen-action="modal-close">انصراف</button>
          <button type="button" class="px-4 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500" zen-action="emit" zen-event="save-doc-data">ذخیره اطلاعات</button>
        </div>
      </zen-dialog>

      <!-- Code documentation -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه روش اعلامی (Declarative)</h3>
        <zen-code-block language="html" [code]="declarativeCodeExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">کد نمونه روش برنامه‌ریزی شده (Programmatic)</h3>
        <zen-code-block language="typescript" [code]="programmaticCodeExample"></zen-code-block>
      </div>
      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="باز شدن دیالوگ، گوش دادن به کلید Escape و مدیریت پشته ZenBackHandler تنها در محیط مرورگر و پس از show() فعال می‌شود."
        a11yNote="پشتیبانی از role='dialog'، بستن با Escape و بازگردانی فوکوس پس از بسته شدن دیالوگ رعایت شده است."
        edgeNote="هنگام خروج دیالوگ از DOM، تمام شنونده‌های سراسری کیبورد و کلیک بک‌دراپ آزاد می‌شوند."
      />
    </div>
  `
})
export class ZenDialogDoc {
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'title', kind: 'Attribute', type: 'string', defaultValue: "''", description: 'عنوان بالای کادر محاوره‌ای.' },
    { name: 'zen-action', kind: 'Attribute', type: "'modal-close' | 'emit'", defaultValue: '-', description: 'اقدام خودکار روی دکمه‌های اسلات footer (بستن یا انتشار رویداد).' },
    { name: 'zen-event', kind: 'Attribute', type: 'string', defaultValue: '-', description: 'نام CustomEvent خروجی هنگام استفاده از zen-action="emit".' },
    { name: 'show() / close()', kind: 'Method', type: '() => void', defaultValue: '-', description: 'باز و بسته کردن برنامه‌ریزی‌شده دیالوگ.' },
    { name: 'zen-dialog-open / zen-dialog-close', kind: 'Event', type: 'CustomEvent', defaultValue: '-', description: 'هنگام باز و بسته شدن دیالوگ صادر می‌شود.' },
    { name: 'UIManager.confirm(options)', kind: 'API', type: '(opts) => Promise<boolean>', defaultValue: '-', description: 'نمایش دیالوگ تاییدیه پویا بدون نیاز به تعریف تگ در HTML.' },
  ];
  declarativeCodeExample = `
<zen-dialog id="confirm-delete" title="حذف سند">
  <p class="text-slate-600 dark:text-slate-350">آیا از حذف این سند اطمینان دارید؟ این عملیات برگشت‌پذیر نیست.</p>
  <div slot="footer">
    <zen-button variant="ghost" zen-action="modal-close">انصراف</zen-button>
    <zen-button variant="destructive" zen-action="emit" zen-event="confirm-delete">
      بله، حذف کن
    </zen-button>
  </div>
</zen-dialog>

<script>
// باز کردن
document.getElementById('confirm-delete').show();

// بستن
document.getElementById('confirm-delete').close();
</script>
`;

  programmaticCodeExample = `
import { UIManager } from '@zenith/components';

UIManager.confirm({
  title: 'حذف سند',
  message: 'آیا از حذف این سند اطمینان دارید؟ این عملیات برگشت‌پذیر نیست.',
  confirmText: 'حذف',
  cancelText: 'انصراف',
  type: 'danger'
}).then(confirmed => {
  if (confirmed) {
    console.log('سند با موفقیت حذف شد.');
  } else {
    console.log('عملیات لغو شد.');
  }
});
`;

  openDialog() {
    const dialog = document.getElementById('demo-doc-dialog') as unknown as { show: () => void };
    if (dialog) {
      dialog.show();
    }
  }

  triggerConfirm() {
    const statusEl = document.getElementById('confirm-status');
    const uimanager = (window as unknown as { UIManager: { confirm(opts: unknown): Promise<boolean> } }).UIManager;
    if (uimanager) {
      uimanager.confirm({
        title: 'تایید نهایی حذف پرونده',
        message: 'آیا از انجام این عملیات مطمین هستید؟ سیستم فایل مانیتور شده بلافاصله پاک خواهد شد.',
        confirmText: 'بله، حذف کن',
        cancelText: 'انصراف و لغو فرم',
        type: 'danger'
      }).then((confirmed: boolean) => {
        if (statusEl) {
          statusEl.innerText = confirmed ? 'وضعیت تایید: بله، دکمه حذف فشرده شد.' : 'وضعیت تایید: انصراف داده شد.';
        }
      });
    }
  }
}
