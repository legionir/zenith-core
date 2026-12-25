export interface ThemeDefinition {
  colors?: {
    primary?: {
      50?: string;
      100?: string;
      200?: string;
      300?: string;
      400?: string;
      500?: string;
      600?: string;
      700?: string;
      800?: string;
      900?: string;
    };
    success?: string;
    warning?: string;
    danger?: string;
    info?: string;
    surface?: string;
    'surface-2'?: string;
    surface2?: string;
    'surface-3'?: string;
    surface3?: string;
    border?: string;
    text?: string;
    'text-muted'?: string;
    textMuted?: string;
    'text-subtle'?: string;
    textSubtle?: string;
  };
  radius?: {
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    '2xl'?: string;
    xl2?: string;
    full?: string;
  };
  fonts?: {
    sans?: string;
    mono?: string;
  };
}

export class ThemeRegistry {
  private static themes = new Map<string, ThemeDefinition>();
  private static appliedProps = new Set<string>();

  static register(name: string, theme: ThemeDefinition): void {
    this.themes.set(name, theme);
  }

  static get(name: string): ThemeDefinition | undefined {
    return this.themes.get(name);
  }

  static clearOverrides(): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    this.appliedProps.forEach((prop) => root.style.removeProperty(prop));
    this.appliedProps.clear();
  }

  static apply(name: string, debug = false): void {
    if (typeof document === 'undefined') return;
    const theme = this.themes.get(name);
    if (!theme) {
      if (debug) {
        console.warn(`[Zenith ThemeRegistry] Theme "${name}" is not registered.`);
      }
      return;
    }

    this.clearOverrides();
    const root = document.documentElement;

    const setProp = (key: string, value: string | undefined) => {
      if (value) {
        root.style.setProperty(key, value);
        this.appliedProps.add(key);
      }
    };

    if (theme.colors) {
      const colors = theme.colors;
      if (colors.primary) {
        Object.entries(colors.primary).forEach(([shade, val]) => {
          setProp(`--zen-primary-${shade}`, val);
        });
      }
      setProp('--zen-success', colors.success);
      setProp('--zen-warning', colors.warning);
      setProp('--zen-danger', colors.danger);
      setProp('--zen-info', colors.info);
      setProp('--zen-surface', colors.surface);
      setProp('--zen-surface-2', colors['surface-2'] || colors.surface2);
      setProp('--zen-surface-3', colors['surface-3'] || colors.surface3);
      setProp('--zen-border', colors.border);
      setProp('--zen-text', colors.text);
      setProp('--zen-text-muted', colors['text-muted'] || colors.textMuted);
      setProp('--zen-text-subtle', colors['text-subtle'] || colors.textSubtle);
    }

    if (theme.radius) {
      const radius = theme.radius;
      setProp('--zen-radius-sm', radius.sm);
      setProp('--zen-radius-md', radius.md);
      setProp('--zen-radius-lg', radius.lg);
      setProp('--zen-radius-xl', radius.xl);
      setProp('--zen-radius-2xl', radius['2xl'] || radius.xl2);
      setProp('--zen-radius-full', radius.full);
    }

    if (theme.fonts) {
      const fonts = theme.fonts;
      setProp('--zen-font-sans', fonts.sans);
      setProp('--zen-font-mono', fonts.mono);
    }

    if (debug) {
      console.log(`[Zenith ThemeRegistry] Applied theme: "${name}"`);
    }
  }
}
