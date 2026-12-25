import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { atom } from '@zenith/state/atom';
import { Zen } from '@zenith/core/zen';
import { zenCore } from '@zenith/core/zen-core';
import { ZenNotificationManager } from '@zenith/core/zen-notification-manager';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class App implements OnInit, OnDestroy {
  authAtom = atom({ user: 'پویا رحیمی', status: 'مهمان' }, { name: 'app:auth' });
  state = signal(this.authAtom.get());

  isSidebarOpen = signal(false);
  isDarkMode = signal(true);

  private unsubAuth?: () => void;
  private unsubTheme?: () => void;
  private demoTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.unsubAuth = this.authAtom.subscribe((val) => {
      this.state.set(val);
    });

    this.unsubTheme = zenCore.onThemeChange((resolved) => {
      // <zen-app> calls zenCore.setConfig() from its connectedCallback while
      // Angular is still evaluating the template. Writing a signal in that
      // reactive context throws NG0600, so defer the signal update.
      queueMicrotask(() => this.isDarkMode.set(resolved === 'dark'));
    });

    if (typeof window !== 'undefined') {
      // Angular 21 forbids writing signals while the initial template consumer is
      // active (NG0600), so apply the saved theme/sidebar state in a microtask.
      queueMicrotask(() => {
        if (window.innerWidth >= 1024) {
          this.isSidebarOpen.set(true);
        }

        let savedTheme: 'light' | 'dark' = 'dark';
        try {
          const raw = localStorage.getItem('zen-theme');
          if (raw === 'light' || raw === 'dark') {
            savedTheme = raw;
          }
        } catch {
          // Storage unavailable in sandboxed iframe
        }

        this.isDarkMode.set(savedTheme === 'dark');
        Zen.setTheme(savedTheme);
      });
    }

    this.demoTimer = setTimeout(() => {
      this.authAtom.set({ user: 'علی', status: 'آنلاین' });
    }, 2000);
  }

  ngOnDestroy(): void {
    this.unsubAuth?.();
    this.unsubTheme?.();
    if (this.demoTimer) {
      clearTimeout(this.demoTimer);
      this.demoTimer = null;
    }
  }

  handleAction(): void {
    ZenNotificationManager.show({
      type: 'info',
      title: 'رویداد دکمه',
      message: 'اکشن اختصاصی روی دکمه در انگولار فراخوانی شد!',
    });
  }

  toggleSidebar(): void {
    this.isSidebarOpen.update((v) => !v);
  }

  closeSidebar(): void {
    this.isSidebarOpen.set(false);
  }

  toggleTheme(): void {
    const nextTheme = this.isDarkMode() ? 'light' : 'dark';
    this.isDarkMode.set(nextTheme === 'dark');
    Zen.setTheme(nextTheme);
  }

  onNavClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (target.closest('a') && typeof window !== 'undefined' && window.innerWidth < 1024) {
      this.closeSidebar();
    }
  }
}
