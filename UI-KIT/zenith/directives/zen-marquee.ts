export class ZenMarquee {
  /**
   * Makes content infinitely scroll horizontally across its container.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-marquee]');
    
    elements.forEach(el => {
      const speed = el.getAttribute('zen-marquee') || '20s';
      const direction = el.getAttribute('data-zen-direction') || 'normal';
      
      el.style.overflow = 'hidden';
      el.style.whiteSpace = 'nowrap';
      el.style.display = 'flex';
      
      const content = el.innerHTML;
      el.innerHTML = `
        <div style="display: flex; min-width: 100%; animation: zen-marquee-anim ${speed} linear infinite ${direction};">
          ${content}
          ${content}
        </div>
      `;
      
      if (!document.getElementById('zen-marquee-styles')) {
        const style = document.createElement('style');
        style.id = 'zen-marquee-styles';
        style.innerHTML = `
          @keyframes zen-marquee-anim {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `;
        document.head.appendChild(style);
      }
    });
  }
}
