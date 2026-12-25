export class ZenParallax {
  /**
   * Translates elements differently based on scroll position to create depth.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-parallax]');
    
    const onScroll = () => {
      const scrolled = window.scrollY;
      elements.forEach(el => {
        const speedAttr = el.getAttribute('zen-parallax') || '0.5';
        const speed = parseFloat(speedAttr);
        const yPos = -(scrolled * speed);
        el.style.transform = `translateY(${yPos}px)`;
      });
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
    // Initial call
    onScroll();
  }
}
