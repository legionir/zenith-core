export class ZenMemo {
  /**
   * Marks elements with [zen-memo] so Zenith binders skip re-evaluating static subtrees.
   */
  static apply(root: HTMLElement | null | undefined): void {
    if (typeof document === 'undefined' || !root) return;
    const elements = root.querySelectorAll('[zen-memo]');
    elements.forEach((el) => {
      if (el instanceof HTMLElement) {
        el.setAttribute('data-zen-memoized', 'true');
      }
    });
  }
}
