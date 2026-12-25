export interface ZenPullGuardOptions {
  blockTop?: boolean;
  blockBottom?: boolean;
  threshold?: number;
}

interface GuardRecord {
  options: Required<ZenPullGuardOptions>;
  startY: number;
  onTouchStart: (e: Event) => void;
  onTouchMove: (e: Event) => void;
}

/**
 * ZenPullGuard - Prevents accidental pull-down notification-bar/overscroll triggers
 * at the top or bottom scroll boundaries while preserving normal interior scrolling.
 */
export class ZenPullGuard {
  private static records = new WeakMap<Element, GuardRecord>();

  static guard(element: Element, options: ZenPullGuardOptions = {}): () => void {
    if (typeof window === 'undefined' || !element) {
      return () => undefined;
    }

    // Remove previous guard on the same element if present
    this.unguard(element);

    const record: GuardRecord = {
      options: {
        blockTop: options.blockTop ?? true,
        blockBottom: options.blockBottom ?? true,
        threshold: options.threshold ?? 4,
      },
      startY: 0,
      onTouchStart: (raw: Event) => {
        const e = raw as TouchEvent;
        if (e.touches.length > 0) {
          record.startY = e.touches[0].clientY;
        }
      },
      onTouchMove: (raw: Event) => {
        const e = raw as TouchEvent;
        if (e.touches.length === 0 || !e.cancelable) return;

        const el = e.currentTarget as HTMLElement;
        const deltaY = e.touches[0].clientY - record.startY;
        const scrollTop = el.scrollTop;
        const atTop = scrollTop <= 0;
        const atBottom = scrollTop + el.clientHeight >= el.scrollHeight - 1;

        if (record.options.blockTop && atTop && deltaY > record.options.threshold) {
          e.preventDefault();
        } else if (record.options.blockBottom && atBottom && deltaY < -record.options.threshold) {
          e.preventDefault();
        }
      },
    };

    this.records.set(element, record);
    element.addEventListener('touchstart', record.onTouchStart, { passive: true });
    element.addEventListener('touchmove', record.onTouchMove, { passive: false });

    return () => this.unguard(element);
  }

  static unguard(element: Element): void {
    const record = this.records.get(element);
    if (!record) return;
    element.removeEventListener('touchstart', record.onTouchStart);
    element.removeEventListener('touchmove', record.onTouchMove);
    this.records.delete(element);
  }
}
