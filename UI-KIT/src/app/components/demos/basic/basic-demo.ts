import { Component, ElementRef, AfterViewInit, OnDestroy, CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../../shared/zen-code-block';
import { ZenDocNotes } from '../../shared/zen-doc-helpers';

// Local/Internal Imports of Zenith components & directives
import { atom } from '@zenith/state/atom';
import { selector } from '@zenith/state/zen-selector';
import { createStore } from '@zenith/state/zen-store';
import { effect } from '@zenith/state/zen-effect';

// Relative imports for internal Zenith elements in `/src/zenith`
import { zenEventBus } from '@zenith/core/zen-event-bus';
import { ZenBind } from '@zenith/directives/zen-bind';
import { ZenReactive } from '@zenith/directives/zen-reactive';
import { ZenWire } from '@zenith/directives/zen-wire';
import { ZenRipple } from '@zenith/directives/zen-ripple';
import { ZenTypewriter } from '@zenith/directives/zen-typewriter';
import { ZenCountUp } from '@zenith/directives/zen-count-up';
import { ZenAppear } from '@zenith/directives/zen-appear';

@Component({
  selector: 'app-basic-demo',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: [],
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .zen-fade-in {
      animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
  `],
  template: `
    <div class="space-y-8 max-w-7xl mx-auto p-4 md:p-8 text-slate-300 select-none pb-16">
      
      <!-- Top Header Display (ZenAppear effect) -->
      <div zen-appear="zen-fade-in" class="border-b border-[#27272A] pb-6 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-white mb-2">دموی جامع امکانات پایه‌ای زنیث</h1>
          <p class="text-slate-400">یک پیش‌نمایش تعاملی کاملاً بومی از سیستم مدیریت حالت واکنشی، بایندینگ اعلانی، دایرکتیوهای هسته و رویدادهای زنیث</p>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <span class="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs rounded-full flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
            هسته زنیث فعال است
          </span>
        </div>
      </div>

      <!-- Main Layout Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <!-- SECTION 1: Atom & Selector (State Management) -->
        <zen-card>
          <div slot="header" class="flex items-center gap-3">
            <span class="material-icons text-indigo-400">donut_large</span>
            <span>۱. مدیریت حالت واکنشی (Atom & Selector)</span>
          </div>
          <div slot="content" class="space-y-6">
            <p class="text-sm text-slate-400 leading-relaxed">
              در لایه مدیریت حالت زنیث، هر <code>ZenAtom</code> یک اتم داده کوچک و مستقل است. 
              با استفاده از <code>ZenSelector</code> می‌توان حالت‌های مشتق‌شده را به شکل خودکار و بهینه‌سازی شده محاسبه نمود.
            </p>

            <!-- Counter Visual Box -->
            <div class="bg-[#09090B] p-6 rounded-xl border border-[#27272A] flex flex-col items-center justify-center gap-4">
              <span class="text-[10px] uppercase font-bold tracking-wider text-slate-500">مقدار اتم (تغییر از طریق کلیک یا دکمه‌های زیر)</span>
              
              <!-- Bind countVal utilizing ZenBind -->
              <div class="text-6xl font-mono font-bold text-indigo-400" zen-bind="countVal">0</div>
              
              <!-- Declarative events using ZenWire (zen-on-click) -->
              <div class="flex items-center gap-3 mt-1">
                <button class="px-4 py-2 bg-zinc-800 text-slate-200 hover:bg-zinc-700 rounded transition-all focus:outline-none" zen-ripple zen-on-click="decrement">- کاهش</button>
                <button class="px-4 py-2 bg-zinc-800 text-slate-200 hover:bg-zinc-700 rounded transition-all focus:outline-none" zen-ripple zen-on-click="reset">ریست</button>
                <button class="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-500 rounded transition-all focus:outline-none" zen-ripple zen-on-click="increment">+ افزایش</button>
              </div>
            </div>

            <!-- Derived Selector Display -->
            <div class="grid grid-cols-2 gap-4 text-xs">
              <div class="bg-zinc-900 border border-zinc-800/80 rounded-xl p-4 flex flex-col gap-1">
                <span class="text-slate-500">مقدار دوبرابر (Selector):</span>
                <span class="text-rose-400 text-xl font-mono font-bold" zen-bind="doubleVal">0</span>
              </div>
              <div class="bg-zinc-900 border border-zinc-800/80 rounded-xl p-4 flex flex-col gap-1">
                <span class="text-slate-500">وضعیت زوج/فرد (Selector):</span>
                <span class="text-emerald-400 text-xl font-bold" zen-bind="evenOddVal">زوج</span>
              </div>
            </div>
          </div>
        </zen-card>

        <!-- SECTION 2: ZenStore (Centralized Structured Object State) -->
        <zen-card>
          <div slot="header" class="flex items-center gap-3">
            <span class="material-icons text-purple-400">admin_panel_settings</span>
            <span>۲. استور شیئی ساختاریافته (ZenStore)</span>
          </div>
          <div slot="content" class="space-y-6">
            <p class="text-sm text-slate-400 leading-relaxed">
              برای مدیریت حالات غیر ابتدایی و ساختارمند فرم، <code>ZenStore</code> بهترین گزینه است. این استور به‌روزرسانی‌های جزئی (Partial) را پشتیبانی نموده و بازخوردهای رندر بیهوده را کاهش می‌دهد.
            </p>

            <div class="space-y-4">
              <!-- Name Input -->
              <div class="space-y-1">
                <label for="basic-demo-username" class="text-[10px] uppercase font-bold tracking-wider text-slate-500">تغییر نام کاربر (اتصال دوطرفه به استور)</label>
                <!-- Wire up to update store on input -->
                <input id="basic-demo-username" type="text" 
                       class="w-full border border-[#27272A] bg-[#09090B] rounded px-3 py-2 text-sm text-slate-200 focus:border-indigo-500/50 outline-none" 
                       zen-bind="storeName" 
                       zen-on-input="handleUsernameInput" 
                       placeholder="نام را تایپ نمایید..." />
              </div>

              <!-- Roles (Buttons Wired dynamically) -->
              <div class="space-y-2">
                <span class="block text-[10px] uppercase font-bold tracking-wider text-slate-500">تغییر نقش کاربری</span>
                <div class="flex gap-2">
                  <button class="flex-1 bg-zinc-800 hover:bg-zinc-700/80 text-xs text-slate-300 py-2 rounded transition-all cursor-pointer" zen-on-click="setDev">برنامه‌نویس</button>
                  <button class="flex-1 bg-zinc-800 hover:bg-zinc-700/80 text-xs text-slate-300 py-2 rounded transition-all cursor-pointer" zen-on-click="setDesigner">طراح گرافیک</button>
                  <button class="flex-1 bg-zinc-800 hover:bg-zinc-700/80 text-xs text-slate-300 py-2 rounded transition-all cursor-pointer" zen-on-click="setManager">مدیر پروژه</button>
                </div>
              </div>

              <!-- Toggle Status button -->
              <button class="w-full bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 text-xs py-2 rounded border border-indigo-500/20 font-medium transition-all cursor-pointer" 
                      zen-on-click="toggleStatus">
                تغییر وضعیت کنونی کاربر
              </button>
            </div>

            <!-- Display Area showing ZenStore content -->
            <div class="p-4 bg-[#09090B] border border-[#27272A] rounded-xl">
              <span class="text-slate-500 text-xs block mb-2">مقادیر واکنش‌گرای واقعی درون استور:</span>
              <div class="grid grid-cols-3 gap-2 font-mono text-xs text-center">
                <div class="p-2.5 bg-zinc-900 rounded-lg">
                  <div class="text-slate-500 mb-1">نام:</div>
                  <strong class="text-slate-200" zen-bind="storeNameDisplay">...</strong>
                </div>
                <div class="p-2.5 bg-zinc-900 rounded-lg">
                  <div class="text-slate-500 mb-1">نقش:</div>
                  <strong class="text-slate-200" zen-bind="storeRoleDisplay">...</strong>
                </div>
                <div class="p-2.5 bg-zinc-900 rounded-lg">
                  <div class="text-slate-500 mb-1">وضعیت:</div>
                  <strong class="text-emerald-400" zen-bind="storeStatusDisplay">...</strong>
                </div>
              </div>
            </div>
          </div>
        </zen-card>

        <!-- SECTION 3: global event bus subscription -->
        <zen-card class="col-span-1 lg:col-span-2">
          <div slot="header" class="flex items-center justify-between w-full">
            <div class="flex items-center gap-3">
              <span class="material-icons text-emerald-400">directions_bus</span>
              <span>۳. اتوبوس رویداد سراسری (ZenEventBus)</span>
            </div>
            <button class="text-xs bg-zinc-800 hover:bg-zinc-700 text-slate-300 px-3 py-1.5 rounded transition-all" (click)="clearLogs()">پاکسازی رویدادها</button>
          </div>
          <div slot="content" class="space-y-4">
            <p class="text-sm text-slate-400">
              سیستم اتوبوس رویداد (<code>ZenEventBus</code>) امکان ارتباط از نوع Pub/Sub را بدون چفت‌شدگی (Loose Coupling) فراهم می‌سازد. 
              هر فعالیتی در دموهای بالا انجام دهید، یک رویداد در اتوبوس منتشر کرده و کنسول شبیه‌ساز پایینی آن را مستقیماً شنود و ثبت می‌کند:
            </p>

            <!-- Logs Showcase Box -->
            <div class="bg-[#09090B] p-4 rounded-xl border border-[#27272A] min-h-[140px] max-h-[220px] overflow-y-auto font-mono text-xs space-y-2">
              @if (eventLogs.length === 0) {
                <div class="text-center text-slate-600 mt-8">هیچ رویدادی تاکنون دریافت نشده است. فعالیتی در دکمه‌ها یا فیلدهای بالا داشته باشید.</div>
              }
              
              @for (log of eventLogs; track log.timestamp) {
                <div class="flex items-center justify-between border-b border-[#27272A]/50 pb-1.5 text-slate-400">
                  <div class="flex items-center gap-2">
                    <span class="text-indigo-400 font-bold">&#64; [{{ log.event }}]</span>
                    <span class="text-slate-200">{{ log.payloadString }}</span>
                  </div>
                  <span class="text-slate-600 font-light text-[10px]">{{ log.timestamp | date:'HH:mm:ss.SSS' }}</span>
                </div>
              }
            </div>

            <!-- Trigger Manual event -->
            <div class="flex flex-col sm:flex-row gap-3">
              <button class="flex-1 bg-zinc-900 hover:bg-zinc-800 border border-[#27272A] text-slate-300 py-2.5 rounded text-xs flex items-center justify-center gap-2 cursor-pointer"
                      (click)="triggerManualEvent('ALERT_TRIGGERED', 'هشدار دستی از دکمه انگولار!')">
                <span class="material-icons text-sm text-amber-400">warning</span>
                ارسال رویداد دستی ALERT_TRIGGERED
              </button>
              <button class="flex-1 bg-zinc-900 hover:bg-zinc-800 border border-[#27272A] text-slate-300 py-2.5 rounded text-xs flex items-center justify-center gap-2 cursor-pointer"
                      (click)="triggerManualEvent('SYS_PING', 'پینگ در ثانیه جاری')">
                <span class="material-icons text-sm text-sky-400">info</span>
                ارسال رویداد دستی SYS_PING
              </button>
            </div>
          </div>
        </zen-card>

        <!-- SECTION 4: Layout & Visual Effects (Ripple, CountUp, Typewriter) -->
        <zen-card class="col-span-1 lg:col-span-2">
          <div slot="header" class="flex items-center gap-3">
            <span class="material-icons text-rose-400">auto_awesome</span>
            <span>۴. جلوه‌های تعاملی و انیمیشنی بومی زنیث</span>
          </div>
          <div slot="content" class="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <!-- Typewriter box -->
            <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-2">
              <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider">تایپ ماشین‌تحریر (ZenTypewriter)</h4>
              <p class="text-xs text-slate-500">متن به آرامی و به صورت زنده کاراکتر به کاراکتر تایپ می‌شود:</p>
              <div class="bg-[#09090B] p-3 rounded border border-zinc-800/80 min-h-[50px] flex items-center">
                <div class="text-sm font-semibold text-rose-400" zen-typewriter="کیت رابط کاربری زنیث، همواره سریع، پایدار و پویا" data-zen-speed="100"></div>
              </div>
            </div>

            <!-- Scroll statistics CountUp -->
            <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-2">
              <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider">شمارنده انیمیشنی (ZenCountUp)</h4>
              <p class="text-xs text-slate-500">انتقال انیمیشنی رقم ارسالی به روش بهینه:</p>
              <div class="bg-[#09090B] p-3 rounded border border-zinc-800/80 flex items-center justify-between">
                <div>
                  <div class="text-3xl font-mono font-bold text-emerald-400 inline" zen-count-up="14850" data-zen-duration="2500">0</div>
                  <span class="text-[10px] text-slate-500 font-medium mr-1.5">بار دانلود</span>
                </div>
                <span class="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] rounded border border-emerald-500/20">زنده</span>
              </div>
            </div>

            <!-- Custom Gestures Ripple & Touch area -->
            <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-2">
              <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider">بازخورد کلیک موج (ZenRipple)</h4>
              <p class="text-xs text-slate-500">بر روی عنصر زیر کلیک کنید تا افکت موجی زیبا را به دفعات تجربه کنید:</p>
              <div class="p-4 bg-indigo-900/10 border border-indigo-500/20 text-indigo-300 rounded text-center text-xs font-medium cursor-pointer transition-all select-none hover:bg-indigo-900/20 relative overflow-hidden" 
                   zen-ripple>
                ناحیه بازخورد موج واکنشی زنیث
              </div>
            </div>

          </div>
        </zen-card>

      </div>

      <!-- Code Examples & Architecture Notes -->
      <section class="space-y-4">
        <h2 class="text-lg font-semibold text-white">کد نمونه استفاده از Atom، Store و Directives</h2>
        <zen-code-block [code]="demoTsCode" language="typescript" />
        <zen-code-block [code]="demoHtmlCode" language="html" />
      </section>

      <zen-doc-notes
        ssrNote="تمامی دایرکتیوها (ZenBind, ZenWire, ZenRipple) در ngAfterViewInit روی DOM مرورگر اعمال می‌شوند تا SSR بدون خطا اجرا شود."
        a11yNote="دکمه‌های کنترلی و ورودی‌ها با برچسب‌های label/for متصل هستند و رویدادهای اتوبوس در ناحیه قابل خواندن نمایش داده می‌شوند."
        edgeNote="برای جلوگیری از نشت حافظه، اشتراک zenEventBus و effect حتماً در ngOnDestroy لغو می‌شوند."
      />
    </div>
  `
})
export class ZenBasicDemo implements AfterViewInit, OnDestroy {
  readonly demoTsCode = `import { atom, selector, effect } from '@zenith/state';
import { zenEventBus } from '@zenith/core/zen-event-bus';

const counter = atom(5);
const doubled = selector([counter], ([n]) => n * 2);
const stopEffect = effect([doubled], ([val]) => {
  zenEventBus.emit('COUNTER_UPDATED', { val });
});`;

  readonly demoHtmlCode = `<div class="text-4xl font-mono" zen-bind="countVal">0</div>
<button type="button" zen-ripple zen-on-click="increment">+ افزایش</button>`;
  // UI logs console
  eventLogs: { event: string; payloadString: string; timestamp: Date }[] = [];
  private unsubscribeBus?: () => void;
  private unsubscribeEffect?: () => void;

  // Angular ElementRef injection compliant with ESLint rules (using inject)
  private elementRef = inject(ElementRef);

  // --- STATE 1: Atom, Selector, Effect ---
  counterAtom = atom(5);
  doubleSelector = selector([this.counterAtom], ([count]) => count * 2);
  isEvenSelector = selector([this.counterAtom], ([count]) => count % 2 === 0 ? 'زوج' : 'فرد');

  // --- STATE 2: Advanced Store ---
  profileStore = createStore({
    initialState: {
      username: 'پویا رحیمی',
      role: 'برنامه‌نویس ارشد',
      status: 'آنلاین'
    }
  });

  // Event Tracker
  constructor() {
    // 3. Register Global Event Bus listener to append to UI logs console
    this.unsubscribeBus = zenEventBus.on('*', (data: unknown) => {
      this.eventLogs.unshift({
        event: 'EVENT',
        payloadString: JSON.stringify(data),
        timestamp: new Date()
      });
      // Limit to 15 logs in viewport
      if (this.eventLogs.length > 15) {
        this.eventLogs.pop();
      }
    });

    // 4. Register a ZenEffect that executes side effects reactively from our count
    this.unsubscribeEffect = effect([this.counterAtom], ([currentCount]) => {
      console.log('[ZenEffect] Counter Atom changed:', currentCount);
      zenEventBus.emit('COUNTER_EFFECT_TRIGGERED', { count: currentCount });
    });
  }

  ngAfterViewInit(): void {
    if (typeof document === 'undefined') return;
    const host = this.elementRef.nativeElement;

    // Apply standard visual and motion directives
    ZenRipple.apply(host);
    ZenTypewriter.apply(host);
    ZenCountUp.apply(host);
    ZenAppear.apply(host);

    // Apply dynamic bidirectional form mapping
    ZenReactive.applyModel(host, {
      username: this.profileStore // hooks into <input> elements
    });

    // Create declarative DOM updates (State -> View)
    ZenBind.apply(host, {
      countVal: this.counterAtom,
      doubleVal: this.doubleSelector,
      evenOddVal: this.isEvenSelector,
      
      storeName: selector([this.profileStore], ([store]) => store.username),
      storeNameDisplay: selector([this.profileStore], ([store]) => store.username),
      storeRoleDisplay: selector([this.profileStore], ([store]) => store.role),
      storeStatusDisplay: selector([this.profileStore], ([store]) => store.status)
    });

    // Wire up events dynamically (Wire -> DOM Events)
    ZenWire.wireEvents(host, {
      increment: () => this.increment(),
      decrement: () => this.decrement(),
      reset: () => this.reset(),
      handleUsernameInput: (e: Event) => this.updateUsername(e),
      setDev: () => this.updateRole('برنامه‌نویس ارشد'),
      setDesigner: () => this.updateRole('طراح ارشد رابط کاربری'),
      setManager: () => this.updateRole('مدیر محصول ارشد'),
      toggleStatus: () => this.toggleStatus()
    });
  }

  ngOnDestroy(): void {
    if (this.unsubscribeBus) this.unsubscribeBus();
    if (this.unsubscribeEffect) this.unsubscribeEffect();
  }

  // --- Handlers called by ZenWire inside Zenith View Context ---
  increment(): void {
    this.counterAtom.update(prev => prev + 1);
    zenEventBus.emit('COUNTER_CHANGED', { value: this.counterAtom.get(), type: 'increment' });
  }

  decrement(): void {
    this.counterAtom.update(prev => prev - 1);
    zenEventBus.emit('COUNTER_CHANGED', { value: this.counterAtom.get(), type: 'decrement' });
  }

  reset(): void {
    this.counterAtom.set(5);
    zenEventBus.emit('COUNTER_CHANGED', { value: 5, type: 'reset' });
  }

  updateUsername(e: Event): void {
    const input = e.target as HTMLInputElement;
    this.profileStore.set({ username: input.value });
    zenEventBus.emit('USER_UPDATE', { field: 'username', value: input.value });
  }

  updateRole(role: string): void {
    this.profileStore.set({ role });
    zenEventBus.emit('USER_UPDATE', { field: 'role', value: role });
  }

  toggleStatus(): void {
    const current = this.profileStore.get().status;
    const nextStatus = current === 'آنلاین' ? 'مشغول' : current === 'مشغول' ? 'آفلاین' : 'آنلاین';
    this.profileStore.set({ status: nextStatus });
    zenEventBus.emit('USER_UPDATE', { field: 'status', value: nextStatus });
  }

  // --- Angular Local helpers ---
  triggerManualEvent(eventName: string, payload: string): void {
    zenEventBus.emit(eventName, { message: payload });
  }

  clearLogs(): void {
    this.eventLogs = [];
  }
}
