import { ZenA11yChecker } from '../dev/a11y-checker';

export class ZenTestUtils {
  private static registeredEvents: { element: HTMLElement; event: string; list: Event[] }[] = [];

  /**
   * Renders raw HTML string or simulated component into the DOM.
   */
  static async render(html: string): Promise<HTMLElement> {
    if (typeof document === 'undefined') {
      throw new Error('ZenTestUtils.render requires a browser DOM environment.');
    }
    const container = document.createElement('div');
    container.id = `zen-test-${Math.random().toString(36).substring(2, 7)}`;
    container.innerHTML = html.trim();
    const el = container.firstElementChild as HTMLElement;
    if (!el) {
      throw new Error('Invalid HTML template provided to ZenTestUtils.render');
    }

    document.body.appendChild(container);
    this.spyEventsOn(el);

    // Give microtask queue time to process
    await new Promise((resolve) => setTimeout(resolve, 0));

    return el;
  }

  /**
   * Simulates a real click event on an element.
   */
  static async click(el: HTMLElement): Promise<void> {
    const clickEvt = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: typeof window !== 'undefined' ? window : undefined
    });
    el.dispatchEvent(clickEvt);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  /**
   * Simulates filling out an input element with text.
   */
  static async fill(el: HTMLInputElement | HTMLTextAreaElement, value: string): Promise<void> {
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  /**
   * Spies on events automatically for assertion checks.
   */
  private static spyEventsOn(el: HTMLElement) {
    const eventsToSpy = ['click', 'input', 'change', 'submit', 'focus', 'blur'];
    eventsToSpy.forEach((evtName) => {
      el.addEventListener(evtName, (event) => {
        const record = this.registeredEvents.find((x) => x.element === el && x.event === evtName);
        if (record) {
          record.list.push(event);
        } else {
          this.registeredEvents.push({ element: el, event: evtName, list: [event] });
        }
      });
    });
  }

  /**
   * Simulates element removal and resets registered event logs.
   */
  static cleanup(): void {
    if (typeof document === 'undefined') return;
    const children = Array.from(document.body.children);
    children.forEach((child) => {
      if (child.id && child.id.startsWith('zen-test-')) {
        document.body.removeChild(child);
      }
    });
    this.registeredEvents = [];
  }

  // --- Assertion Helper Equivalences ---

  static hasClass(el: HTMLElement, className: string): boolean {
    return el.classList.contains(className);
  }

  static async toBeAccessible(el: HTMLElement): Promise<boolean> {
    const issues = await ZenA11yChecker.check(el);
    return issues.filter(x => x.severity === 'critical').length === 0;
  }

  static hasFiredEvent(el: HTMLElement, eventName: string): boolean {
    const record = this.registeredEvents.find((x) => x.element === el && x.event === eventName);
    return !!(record && record.list.length > 0);
  }

  static isDisabled(el: HTMLElement): boolean {
    return el.hasAttribute('disabled') || (el as HTMLElement & { disabled?: boolean }).disabled === true;
  }

  static containsText(el: HTMLElement, text: string): boolean {
    return el.textContent?.includes(text) || false;
  }
}

export class ZenVisualDiff {
  static snapshot(el: HTMLElement): string {
    return el.outerHTML.replace(/\s+/g, ' ').trim();
  }

  static matches(el: HTMLElement, expectedHtml: string): boolean {
    return this.snapshot(el) === expectedHtml.replace(/\s+/g, ' ').trim();
  }
}

export class ZenE2EHelpers {
  static async waitFor(predicate: () => boolean, timeoutMs = 2000, intervalMs = 20): Promise<void> {
    const start = Date.now();
    while (!predicate()) {
      if (Date.now() - start > timeoutMs) {
        throw new Error(`ZenE2EHelpers.waitFor timed out after ${timeoutMs}ms`);
      }
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }
}
