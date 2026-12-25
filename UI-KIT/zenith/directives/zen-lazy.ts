export class ZenLazy {
  /**
   * Lazily loads images, iframes, or background images when they enter the viewport.
   * Returns a dispose function to disconnect the IntersectionObserver cleanly.
   */
  static apply(root: HTMLElement | null | undefined): () => void {
    if (typeof window === 'undefined' || !root) return () => undefined;

    const elements = root.querySelectorAll('[zen-lazy]');
    if (elements.length === 0) return () => undefined;

    const loadElement = (el: HTMLElement) => {
      const src = el.getAttribute('zen-lazy');
      if (src && /^(https?:|\/|data:image\/)/i.test(src.trim())) {
        if (el instanceof HTMLImageElement || el instanceof HTMLIFrameElement) {
          el.src = src;
        } else {
          el.style.backgroundImage = `url("${src.replace(/"/g, '\\"')}")`;
        }
      }
      el.removeAttribute('zen-lazy');
      el.setAttribute('data-zen-loaded', 'true');
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              loadElement(entry.target as HTMLElement);
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '50px 0px' }
      );
      elements.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    }

    elements.forEach((el) => loadElement(el as HTMLElement));
    return () => undefined;
  }
}
