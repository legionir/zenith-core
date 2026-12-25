export interface ZenPanDelta {
  readonly dx: number;
  readonly dy: number;
  readonly phase: 'start' | 'move' | 'end';
}

export class ZenDoubleTap {
  static bind(el: HTMLElement, onDoubleTap: (event: Event) => void, delayMs = 300): () => void {
    let lastTap = 0;
    const handler = (event: Event) => {
      const now = Date.now();
      if (now - lastTap <= delayMs) {
        lastTap = 0;
        onDoubleTap(event);
      } else {
        lastTap = now;
      }
    };
    el.addEventListener('pointerup', handler);
    return () => el.removeEventListener('pointerup', handler);
  }
}

export class ZenPan {
  static bind(el: HTMLElement, onPan: (delta: ZenPanDelta) => void): () => void {
    let active = false;
    let startX = 0;
    let startY = 0;

    const onDown = (event: PointerEvent) => {
      active = true;
      startX = event.clientX;
      startY = event.clientY;
      onPan({ dx: 0, dy: 0, phase: 'start' });
    };

    const onMove = (event: PointerEvent) => {
      if (!active) return;
      onPan({ dx: event.clientX - startX, dy: event.clientY - startY, phase: 'move' });
    };

    const onUp = (event: PointerEvent) => {
      if (!active) return;
      active = false;
      onPan({ dx: event.clientX - startX, dy: event.clientY - startY, phase: 'end' });
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }
}

export class ZenInspectProtect {
  static enable(target: HTMLElement | Document = document): () => void {
    if (typeof document === 'undefined') return () => undefined;
    const onContext = (event: Event) => event.preventDefault();
    const onKey = (event: KeyboardEvent) => {
      const blocked =
        event.key === 'F12' ||
        (event.ctrlKey && event.shiftKey && ['I', 'J', 'C'].includes(event.key.toUpperCase())) ||
        (event.ctrlKey && event.key.toUpperCase() === 'U');
      if (blocked) event.preventDefault();
    };
    target.addEventListener('contextmenu', onContext);
    target.addEventListener('keydown', onKey as EventListener);
    return () => {
      target.removeEventListener('contextmenu', onContext);
      target.removeEventListener('keydown', onKey as EventListener);
    };
  }
}
