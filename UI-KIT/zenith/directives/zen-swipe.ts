export class ZenSwipe {
  /**
   * Detects swipe gestures and invokes context methods with direction info
   */
  static apply(root: HTMLElement, context: Record<string, unknown>): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-swipe]');
    
    elements.forEach(el => {
      const methodName = el.getAttribute('zen-swipe');
      let touchStartX = 0;
      let touchStartY = 0;
      
      el.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      }, { passive: true });
      
      el.addEventListener('touchend', e => {
        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;
        
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        let direction = '';
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          if (Math.abs(deltaX) > 30) direction = deltaX > 0 ? 'right' : 'left';
        } else {
          if (Math.abs(deltaY) > 30) direction = deltaY > 0 ? 'down' : 'up';
        }
        
        const fn = methodName ? context[methodName] : undefined;
        if (direction && typeof fn === 'function') {
          (fn as (payload: { direction: string; originalEvent: TouchEvent }) => void).call(context, {
            direction,
            originalEvent: e,
          });
        }
      });
    });
  }
}
