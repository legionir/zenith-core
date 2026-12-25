import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { ZenPeriodicSync } from '@zenith/pwa';
import {
  ZenCLI,
  ZenCriticalCSS,
  ZenFigmaPlugin,
  ZenFontSubset,
  ZenStorybookPlugin,
  ZenTreeShaker,
} from '@zenith/ecosystem';

@Component({
  selector: 'app-zen-ecosystem-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">اکوسیستم، پلاگین‌ها و بهینه‌سازی (Ecosystem &amp; Optimizers)</h1>
        <p class="text-slate-600 dark:text-slate-400">آداپتورهای Vue/React/Angular، ابزار CLI، پلاگین‌های Figma و Storybook، بهینه‌سازهای باندل/فونت/CSS و همگام‌سازی دوره‌ای PWA.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] space-y-2">
          <div class="text-sm font-semibold text-slate-900 dark:text-slate-100">ZenPeriodicSync (Background Sync)</div>
          <p class="text-xs text-slate-600 dark:text-slate-400">
            پشتیبانی مرورگر:
            <span class="font-mono" dir="ltr">{{ periodicSyncSupported ? 'true' : 'false' }}</span>
          </p>
        </div>

        <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] space-y-2">
          <div class="text-sm font-semibold text-slate-900 dark:text-slate-100">ZenTreeShaker</div>
          <p class="text-xs text-slate-600 dark:text-slate-400 font-mono" dir="ltr">{{ treeShakePreview }}</p>
        </div>
      </div>

      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-sm font-semibold text-slate-900 dark:text-slate-100">تست زنده CLI / Figma / Storybook / FontSubset / CriticalCSS</span>
          <button
            type="button"
            (click)="runDemo()"
            class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            اجرای آزمایش زنده
          </button>
        </div>
        <pre dir="ltr" class="p-3 rounded-lg bg-slate-900 text-slate-100 text-xs overflow-x-auto leading-relaxed">{{ liveOutput() }}</pre>
      </div>

      <zen-doc-api-table title="جدول مرجع API اکوسیستم و همگام‌سازی دوره‌ای" [rows]="apiRows" />

      <zen-code-block [code]="snippet" language="typescript" />

      <zen-doc-notes
        ssrNote="تمام ابزارهای اکوسیستم (CLI, Figma, Storybook, Optimizers) توابع خالص بدون وابستگی به DOM هستند و در Node/SSR اجرا می‌شوند؛ ZenPeriodicSync قبل از فراخوانی navigator.serviceWorker را بررسی می‌کند."
        a11yNote="کدهای خروجی و گزارش ابزارها با جهت ایزوله LTR رندر شده و دکمه اجرا با نوع button و فوکوس قابل دسترس است."
        edgeNote="API همگام‌سازی دوره‌ای (periodicSync) تنها در مرورگرهای مبتنی بر Chromium هنگام نصب PWA پشتیبانی می‌شود و در سایر مرورگرها مقدار false برمی‌گرداند."
        browserSupport="Ecosystem Helpers: Universal JS/Node | ZenPeriodicSync: Chrome/Edge 80+ (PWA installed)"
      />
    </div>
  `,
})
export class ZenEcosystemDoc {
  readonly periodicSyncSupported = ZenPeriodicSync.isSupported();
  readonly treeShakePreview = ZenTreeShaker.scanUsedTags([
    '<zen-page><zen-calendar></zen-calendar><zen-pivot-table></zen-pivot-table></zen-page>',
  ]).importStatement;

  readonly liveOutput = signal('برای مشاهده خروجی ابزارهای اکوسیستم روی دکمه بالا کلیک کنید.');

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenAngularAdapter / ZenVueAdapter / ZenReactAdapter', kind: 'API', type: 'Adapter', defaultValue: '—', description: 'یکپارچه‌سازی ثبت تگ‌ها، props و event listenerها برای فریم‌ورک‌های مدرن' },
    { name: 'ZenCLI.scaffoldComponent(tag, cat)', kind: 'Method', type: 'ZenScaffoldOutput', defaultValue: '—', description: 'تولید ساختار اولیه فایل‌های وب‌کامپوننت، مستندات و تست' },
    { name: 'ZenFigmaPlugin.parseFigmaTokens(json)', kind: 'Method', type: 'FigmaVariableToken[]', defaultValue: '—', description: 'تبدیل توکن‌های Figma به متغیرهای CSS زنیث' },
    { name: 'ZenStorybookPlugin.generateStory(input)', kind: 'Method', type: 'string', defaultValue: '—', description: 'تولید فایل CSF3 استاندارد Storybook برای تگ <zen-*>' },
    { name: 'ZenTreeShaker / ZenCodeSplitter', kind: 'API', type: 'Optimizer', defaultValue: '—', description: 'اسکن تگ‌های استفاده‌شده در HTML و برنامه‌ریزی chunkهای مسیرها' },
    { name: 'ZenImageOptimizer / ZenFontSubset / ZenCriticalCSS', kind: 'API', type: 'Optimizer', defaultValue: '—', description: 'ساخت srcset ریسپانسیو، بازه یونیکد فونت و استخراج CSS بحرانی' },
    { name: 'ZenPeriodicSync.isSupported() / register()', kind: 'Method', type: 'boolean / Promise<boolean>', defaultValue: 'false', description: 'بررسی صادقانه و ثبت Background Periodic Sync روی ServiceWorker' },
  ];

  readonly snippet = `import {
  ZenVueAdapter, ZenReactAdapter, ZenAngularAdapter,
  ZenCLI, ZenFigmaPlugin, ZenStorybookPlugin,
  ZenTreeShaker, ZenCodeSplitter, ZenImageOptimizer, ZenFontSubset, ZenCriticalCSS
} from '@zenith/ecosystem';
import { ZenPeriodicSync } from '@zenith/pwa';

const tokens = ZenFigmaPlugin.parseFigmaTokens({ brand: { primary: { $value: '#4f46e5', $type: 'color' } } });
const unicodeRange = ZenFontSubset.toUnicodeRange('سلام زنیث');
const story = ZenStorybookPlugin.generateStory({ tagName: 'zen-number-input', title: 'Form/NumberInput' });
if (ZenPeriodicSync.isSupported()) {
  await ZenPeriodicSync.register('content-sync', 12 * 60 * 60 * 1000);
}`;

  runDemo(): void {
    const scaffold = ZenCLI.scaffoldComponent('zen-status-pill', 'display');
    const tokens = ZenFigmaPlugin.parseFigmaTokens({
      brand: { primary: { $value: '#4f46e5', $type: 'color' } },
    });
    const cssVars = ZenFigmaPlugin.toCssVariables(tokens);
    const unicode = ZenFontSubset.toUnicodeRange('سلام زنیث');
    const critical = ZenCriticalCSS.extractCriticalCss(
      ':root{--a:1} .hero{color:red} .unused{display:none}',
      '<div class="hero">Hi</div>'
    );
    const story = ZenStorybookPlugin.generateStory({
      tagName: 'zen-dock',
      title: 'Navigation/ZenDock',
      args: { position: 'bottom' },
    });

    this.liveOutput.set(
      [
        `CLI scaffold: ${scaffold.files.map((f) => f.path).join(', ')}`,
        `Figma vars: ${JSON.stringify(cssVars)}`,
        `Font subset unicode-range: ${unicode}`,
        `Critical CSS: ${critical.replace(/\n/g, ' ')}`,
        `Storybook preview:\n${story}`,
      ].join('\n\n')
    );
  }
}
