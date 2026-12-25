export class ZenHaptics {
  private static get isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  }

  /**
   * Triggers a vibration pattern on supported mobile devices.
   * @param pattern Predefined pattern name or custom duration array in milliseconds.
   */
  static vibrate(pattern: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning' | number[]): boolean {
    if (!this.isSupported) {
      console.warn('[ZenHaptics] Haptic vibration is not supported on this browser/platform.');
      
      // Dispatch custom haptics event for developer visual diagnostic/simulation feedback
      if (typeof window !== 'undefined') {
        const hapticEvent = new CustomEvent('zen-haptic-trigger', { detail: { pattern } });
        window.dispatchEvent(hapticEvent);
      }
      return false;
    }

    try {
      let vibrationPattern: number | number[];

      if (Array.isArray(pattern)) {
        vibrationPattern = pattern;
      } else {
        switch (pattern) {
          case 'light':
            vibrationPattern = 15;
            break;
          case 'medium':
            vibrationPattern = 40;
            break;
          case 'heavy':
            vibrationPattern = 80;
            break;
          case 'success':
            vibrationPattern = [50, 50, 50];
            break;
          case 'warning':
            vibrationPattern = [80, 80, 80];
            break;
          case 'error':
            vibrationPattern = [100, 50, 100, 50, 150];
            break;
          default:
            vibrationPattern = 40;
        }
      }

      navigator.vibrate(vibrationPattern);
      return true;
    } catch (err) {
      console.error('[ZenHaptics] Failed to trigger vibration pattern:', err);
      return false;
    }
  }
}
