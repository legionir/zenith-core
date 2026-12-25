import { Directive, ElementRef, OnDestroy, effect, forwardRef, inject, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ZenPullGuard } from '../mobile/zen-pull-guard';
import { ZenSafeArea } from '../mobile/zen-safe-area';

/**
 * Applies Zenith pull-down / overscroll protection to any host element.
 */
@Directive({
  selector: '[zenPullGuard]',
  standalone: true,
})
export class ZenPullGuardDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly blockTop = input<boolean>(true);
  readonly blockBottom = input<boolean>(false);

  private unguard: (() => void) | null = null;

  constructor() {
    effect(() => {
      this.unguard?.();
      this.unguard = null;
      if (typeof window !== 'undefined') {
        this.unguard = ZenPullGuard.guard(this.el.nativeElement, {
          blockTop: this.blockTop(),
          blockBottom: this.blockBottom(),
        });
      }
    });
  }

  ngOnDestroy(): void {
    this.unguard?.();
    this.unguard = null;
  }
}

/**
 * Applies dynamic safe-area CSS padding to any host element.
 */
@Directive({
  selector: '[zenSafeArea]',
  standalone: true,
})
export class ZenSafeAreaDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly zenSafeArea = input<'all' | 'top' | 'bottom' | 'horizontal' | ''>('all');

  constructor() {
    effect(() => {
      if (typeof window === 'undefined') return;
      ZenSafeArea.init();
      const mode = this.zenSafeArea() || 'all';
      const style = this.el.nativeElement.style;
      if (mode === 'all' || mode === 'top') {
        style.paddingTop = 'var(--zen-safe-top, env(safe-area-inset-top, 0px))';
      }
      if (mode === 'all' || mode === 'bottom') {
        style.paddingBottom = 'var(--zen-safe-bottom, env(safe-area-inset-bottom, 0px))';
      }
      if (mode === 'all' || mode === 'horizontal') {
        style.paddingLeft = 'var(--zen-safe-left, env(safe-area-inset-left, 0px))';
        style.paddingRight = 'var(--zen-safe-right, env(safe-area-inset-right, 0px))';
      }
    });
  }
}

/**
 * ControlValueAccessor bridge enabling Angular Reactive Forms on Zenith input web components.
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'zen-input[formControlName],zen-input[formControl],zen-otp-input[formControlName],zen-otp-input[formControl],zen-pin-input[formControlName],zen-pin-input[formControl],zen-currency-input[formControlName],zen-currency-input[formControl],zen-phone-input[formControlName],zen-phone-input[formControl],zen-iban-input[formControlName],zen-iban-input[formControl]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ZenValueAccessorDirective),
      multi: true,
    },
  ],
})
export class ZenValueAccessorDirective implements ControlValueAccessor, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private onChange: (value: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  private readonly handleInput = (event: Event) => {
    const custom = event as CustomEvent<{ value?: unknown }>;
    if (custom.detail && 'value' in custom.detail) {
      this.onChange(custom.detail.value);
      return;
    }
    const target = event.target as HTMLInputElement | null;
    if (target && 'value' in target) {
      this.onChange(target.value);
    }
  };

  private readonly handleBlur = () => {
    this.onTouched();
  };

  constructor() {
    const host = this.el.nativeElement;
    host.addEventListener('input', this.handleInput);
    host.addEventListener('change', this.handleInput);
    host.addEventListener('zen-change', this.handleInput);
    host.addEventListener('blur', this.handleBlur);
  }

  writeValue(value: unknown): void {
    const host = this.el.nativeElement as HTMLElement & { value?: string };
    const normalized = value === null || value === undefined ? '' : String(value);
    host.value = normalized;
    host.setAttribute('value', normalized);
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    const host = this.el.nativeElement;
    if (isDisabled) {
      host.setAttribute('disabled', '');
    } else {
      host.removeAttribute('disabled');
    }
  }

  ngOnDestroy(): void {
    const host = this.el.nativeElement;
    host.removeEventListener('input', this.handleInput);
    host.removeEventListener('change', this.handleInput);
    host.removeEventListener('zen-change', this.handleInput);
    host.removeEventListener('blur', this.handleBlur);
  }
}
