export function initRipple() {
  if (typeof document === 'undefined') return;

  document.addEventListener('mousedown', (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    const rippleEl = target.closest('[zen-ripple]') as HTMLElement;
    
    if (!rippleEl) return;
    
    const rect = rippleEl.getBoundingClientRect();
    const ripple = document.createElement('span');
    
    // Set position and size
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.className = 'zen-ripple-effect';
    
    // Ensure parent is relative and hidden
    if (getComputedStyle(rippleEl).position === 'static') {
      rippleEl.style.position = 'relative';
    }
    rippleEl.style.overflow = 'hidden';
    
    rippleEl.appendChild(ripple);
    
    // Cleanup
    setTimeout(() => {
      ripple.remove();
    }, 600);
  });
}
