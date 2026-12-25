import { ZenThemeProvider } from '../dx/zen-theme-provider';

export interface FigmaVariableToken {
  readonly name: string;
  readonly type: 'color' | 'number' | 'string';
  readonly value: string | number;
}

export class ZenFigmaPlugin {
  static parseFigmaTokens(jsonOrObject: string | Record<string, unknown>): FigmaVariableToken[] {
    const raw = typeof jsonOrObject === 'string'
      ? (JSON.parse(jsonOrObject) as Record<string, unknown>)
      : jsonOrObject;

    const tokens: FigmaVariableToken[] = [];
    const walk = (obj: Record<string, unknown>, prefix: string) => {
      for (const [k, v] of Object.entries(obj)) {
        const nextName = prefix ? `${prefix}-${k}` : k;
        if (v && typeof v === 'object' && '$value' in v) {
          const entry = v as { $value: string | number; $type?: string };
          const type: FigmaVariableToken['type'] =
            entry.$type === 'color' || (typeof entry.$value === 'string' && entry.$value.startsWith('#'))
              ? 'color'
              : typeof entry.$value === 'number'
                ? 'number'
                : 'string';
          tokens.push({ name: nextName, type, value: entry.$value });
        } else if (v && typeof v === 'object' && !Array.isArray(v)) {
          walk(v as Record<string, unknown>, nextName);
        }
      }
    };

    walk(raw, '');
    return tokens;
  }

  static toCssVariables(tokens: readonly FigmaVariableToken[], prefix = '--zen-'): Record<string, string> {
    const out: Record<string, string> = {};
    for (const tok of tokens) {
      const key = `${prefix}${tok.name.replace(/[^a-zA-Z0-9-]+/g, '-').toLowerCase()}`;
      out[key] = tok.type === 'number' ? `${tok.value}px` : String(tok.value);
    }
    return out;
  }

  static syncToTheme(tokens: readonly FigmaVariableToken[]): Record<string, string> {
    const cssVars = this.toCssVariables(tokens);
    const primary = tokens.find((t) => t.name.includes('primary') && t.type === 'color');
    const secondary = tokens.find((t) => t.name.includes('secondary') && t.type === 'color');
    if (primary || secondary) {
      ZenThemeProvider.set({
        ...(primary ? { primary: String(primary.value) } : {}),
        ...(secondary ? { secondary: String(secondary.value) } : {}),
      });
    }
    if (typeof document !== 'undefined') {
      const rootStyle = document.documentElement.style;
      Object.entries(cssVars).forEach(([k, v]) => rootStyle.setProperty(k, v));
    }
    return cssVars;
  }
}
