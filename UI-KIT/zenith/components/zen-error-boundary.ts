import { ZenErrorBoundary } from '../core/zen-error-boundary';
import { ZenBaseElement } from './base-element';

export class ZenErrorBoundaryElement extends ZenBaseElement {
  private fallbackMessage: string | null = null;
  private readonly boundErrorHandler = (event: Event) => {
    const errEvent = event as ErrorEvent;
    this.handleError(errEvent);
  };

  constructor() {
    super();
    if (typeof this.attachShadow === 'function') {
      this.attachShadow({ mode: 'open' });
    }
  }

  static get observedAttributes(): string[] {
    return ['fallback'];
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'fallback') {
      this.fallbackMessage = newValue;
    }
  }

  connectedCallback(): void {
    this.fallbackMessage = this.getAttribute('fallback');
    this.render();
    this.addEventListener('error', this.boundErrorHandler, true);
  }

  disconnectedCallback(): void {
    this.removeEventListener('error', this.boundErrorHandler, true);
  }

  private handleError(event: ErrorEvent): void {
    event.preventDefault();
    event.stopPropagation();

    const err = event.error instanceof Error ? event.error : new Error(event.message || 'Unknown error');
    ZenErrorBoundary.getInstance().notifyHandlers(err, this);
    this.renderError(err);
  }

  public simulateError(error: Error): void {
    this.handleError(new ErrorEvent('error', { error, message: error.message }));
  }

  public reset(): void {
    this.render();
  }

  private render(): void {
    if (!this.shadowRoot) return;
    this.shadowRoot.replaceChildren();
    const slot = document.createElement('slot');
    this.shadowRoot.appendChild(slot);
  }

  private renderError(error: Error): void {
    if (!this.shadowRoot) return;
    this.shadowRoot.replaceChildren();

    const hasFallbackSlot = Array.from(this.children).some(
      (child) => child.getAttribute('slot') === 'fallback'
    );

    if (hasFallbackSlot) {
      const slot = document.createElement('slot');
      slot.name = 'fallback';
      this.shadowRoot.appendChild(slot);
      return;
    }

    const box = document.createElement('div');
    box.setAttribute('role', 'alert');
    box.style.padding = '16px';
    box.style.border = '1px solid var(--zen-danger, #ef4444)';
    box.style.background = 'color-mix(in srgb, var(--zen-danger, #ef4444) 10%, var(--zen-surface, #ffffff))';
    box.style.color = 'var(--zen-danger, #ef4444)';
    box.style.borderRadius = 'var(--zen-radius-md, 8px)';
    box.style.fontFamily = 'var(--zen-font-sans, inherit)';
    box.style.fontSize = 'var(--zen-text-sm, 0.875rem)';

    if (this.fallbackMessage) {
      box.textContent = this.fallbackMessage;
    } else {
      const label = document.createElement('strong');
      label.textContent = 'Error: ';
      box.appendChild(label);
      box.appendChild(document.createTextNode(error.message));
    }

    this.shadowRoot.appendChild(box);
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('zen-error-boundary')) {
  customElements.define('zen-error-boundary', ZenErrorBoundaryElement);
}
