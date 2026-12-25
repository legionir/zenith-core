import { ZenNumberFormat } from '../i18n';

export interface ZenTreeShakeResult {
  readonly usedTags: readonly string[];
  readonly importStatement: string;
}

export interface ZenRouteLike {
  readonly path: string;
}

export interface ZenChunkGroup {
  readonly chunkName: string;
  readonly routes: readonly string[];
}

export interface ZenImageOptimizeOptions {
  readonly format?: 'image/webp' | 'image/avif' | 'image/jpeg';
  readonly quality?: number;
  readonly maxWidth?: number;
}

export class ZenTreeShaker {
  static scanUsedTags(sources: readonly string[]): ZenTreeShakeResult {
    const tags = new Set<string>();
    const regex = /<\/?(zen-[a-z0-9-]+)\b/g;
    for (const src of sources) {
      let match: RegExpExecArray | null;
      while ((match = regex.exec(src)) !== null) {
        tags.add(match[1]);
      }
    }
    const sorted = Array.from(tags).sort();
    const symbols = sorted.map((t) =>
      t
        .split('-')
        .map((p) => p[0].toUpperCase() + p.slice(1))
        .join('')
    );
    const importStatement =
      symbols.length > 0
        ? `import { ${symbols.join(', ')} } from '@zenith/components';`
        : '';
    return { usedTags: sorted, importStatement };
  }
}

export class ZenCodeSplitter {
  static planChunks(routes: readonly ZenRouteLike[]): ZenChunkGroup[] {
    const groups = new Map<string, string[]>();
    for (const r of routes) {
      const clean = r.path.replace(/^\/+/, '');
      const prefix = clean.split('/')[0] || 'root';
      const list = groups.get(prefix) || [];
      list.push(r.path);
      groups.set(prefix, list);
    }
    return Array.from(groups.entries()).map(([prefix, list]) => ({
      chunkName: `chunk-${prefix}`,
      routes: list,
    }));
  }
}

export class ZenImageOptimizer {
  static buildResponsiveSrcSet(
    baseUrl: string,
    widths: readonly number[] = [320, 640, 1024],
    format: 'webp' | 'avif' = 'webp'
  ): string {
    const sep = baseUrl.includes('?') ? '&' : '?';
    return widths.map((w) => `${baseUrl}${sep}w=${w}&fm=${format} ${w}w`).join(', ');
  }

  static async optimizeImageBlob(
    blob: Blob,
    options: ZenImageOptimizeOptions = {}
  ): Promise<Blob | null> {
    if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
      return null;
    }
    const bitmap = await createImageBitmap(blob);
    const maxW = options.maxWidth ?? bitmap.width;
    const scale = bitmap.width > maxW ? maxW / bitmap.width : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const format = options.format ?? 'image/webp';
    const quality = options.quality ?? 0.82;
    return new Promise((resolve) => canvas.toBlob((res) => resolve(res), format, quality));
  }
}

export class ZenFontSubset {
  static extractUsedGlyphs(text: string): string {
    const normalized = text + ZenNumberFormat.toFarsiDigits('0123456789');
    return Array.from(new Set(Array.from(normalized)))
      .sort()
      .join('');
  }

  static toUnicodeRange(text: string): string {
    const glyphs = this.extractUsedGlyphs(text);
    const points = Array.from(glyphs)
      .map((ch) => ch.codePointAt(0))
      .filter((cp): cp is number => typeof cp === 'number')
      .sort((a, b) => a - b);

    if (points.length === 0) return '';
    const ranges: string[] = [];
    let start = points[0];
    let prev = points[0];

    for (let i = 1; i < points.length; i++) {
      if (points[i] === prev + 1) {
        prev = points[i];
      } else {
        ranges.push(
          start === prev
            ? `U+${start.toString(16).toUpperCase()}`
            : `U+${start.toString(16).toUpperCase()}-${prev.toString(16).toUpperCase()}`
        );
        start = points[i];
        prev = points[i];
      }
    }
    ranges.push(
      start === prev
        ? `U+${start.toString(16).toUpperCase()}`
        : `U+${start.toString(16).toUpperCase()}-${prev.toString(16).toUpperCase()}`
    );
    return ranges.join(', ');
  }

  static buildFontFaceCss(family: string, url: string, sampleText: string): string {
    const unicodeRange = this.toUnicodeRange(sampleText);
    return `@font-face {\n  font-family: '${family}';\n  src: url('${url}') format('woff2');\n  font-display: swap;\n  unicode-range: ${unicodeRange};\n}`;
  }
}

export class ZenCriticalCSS {
  static extractCriticalCss(cssText: string, htmlOrRoot: string | Element): string {
    const html = typeof htmlOrRoot === 'string' ? htmlOrRoot : htmlOrRoot.outerHTML;
    const ruleRegex = /([^{}]+)\{([^{}]*)\}/g;
    const kept: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = ruleRegex.exec(cssText)) !== null) {
      const selector = match[1].trim();
      const body = match[2].trim();
      if (!selector || !body) continue;

      if (selector === ':root' || selector === 'html' || selector === 'body') {
        kept.push(`${selector}{${body}}`);
        continue;
      }

      const tokens = selector
        .split(',')
        .map((s) => s.trim())
        .filter((s) => {
          const idMatch = /#([a-zA-Z0-9_-]+)/.exec(s);
          if (idMatch && html.includes(`id="${idMatch[1]}"`)) return true;
          const classMatch = /\.([a-zA-Z0-9_-]+)/.exec(s);
          if (classMatch && html.includes(classMatch[1])) return true;
          const tagMatch = /^([a-zA-Z][a-zA-Z0-9-]*)/.exec(s);
          if (tagMatch && new RegExp(`<${tagMatch[1]}(\\s|>)`, 'i').test(html)) return true;
          return false;
        });

      if (tokens.length > 0) {
        kept.push(`${tokens.join(', ')}{${body}}`);
      }
    }

    return kept.join('\n');
  }
}
