/* eslint-disable @angular-eslint/directive-selector */
/* eslint-disable @angular-eslint/no-input-rename */
import { Directive, ElementRef, Input, OnChanges, OnInit, effect, inject } from '@angular/core';
import { ZenI18n } from '../i18n';

@Directive({
  selector: '[zen-t]',
  standalone: true
})
export class ZenTDirective implements OnInit, OnChanges {
  private el = inject(ElementRef);

  @Input('zen-t') key = '';
  @Input('zen-t-name') name: string | number | undefined;
  @Input('zen-t-count') count: number | undefined;
  @Input('zen-t-params') params: Record<string, string | number> = {};

  constructor() {
    // Dynamically rebuild/translate when the active locale changes
    effect(() => {
      // Access localeSignal to register reactive dependency
      ZenI18n.localeSignal();
      this.translate();
    });
  }

  ngOnInit() {
    this.translate();
  }

  ngOnChanges() {
    this.translate();
  }

  private translate() {
    if (!this.key) return;

    const mergedParams: Record<string, string | number> = { ...this.params };
    if (this.name !== undefined) mergedParams['name'] = this.name;
    if (this.count !== undefined) mergedParams['count'] = this.count;

    this.el.nativeElement.textContent = ZenI18n.t(this.key, mergedParams);
  }
}
export default ZenTDirective;
