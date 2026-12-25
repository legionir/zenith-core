export class ZenRipple {
  /**
   * Applies a ripple effect to elements with the zen-ripple attribute
   */
  static apply(root: HTMLElement): void {
    if (typeof document === 'undefined' || typeof getComputedStyle === 'undefined') return;
    const elements = root.querySelectorAll<HTMLElement>('[zen-ripple]');
    elements.forEach(btn => {
      if (getComputedStyle(btn).position === 'static') {
        btn.style.position = 'relative';
      }
      btn.style.overflow = 'hidden';
      
      btn.addEventListener('mousedown', function (e) {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const ripple = document.createElement('span');
        ripple.style.position = 'absolute';
        ripple.style.background = 'rgba(255, 255, 255, 0.4)';
        ripple.style.transform = 'translate(-50%, -50%)';
        ripple.style.pointerEvents = 'none';
        ripple.style.borderRadius = '50%';
        ripple.style.width = '100px';
        ripple.style.height = '100px';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        
        btn.appendChild(ripple);
        
        ripple.animate([
            { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
            { transform: 'translate(-50%, -50%) scale(4)', opacity: 0 }
        ], {
            duration: 500,
            easing: 'ease-out'
        });
        
        setTimeout(() => {
          ripple.remove();
        }, 500);
      });
    });
  }
}
