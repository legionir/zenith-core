export interface ConsoleLocation {
  url?: string;
  line?: number;
  column?: number;
}

/**
 * #33 / DEC-058 — console diagnostics must name the failing resource, not just
 * print "Failed to load resource: 404". Playwright reports a 0-based
 * `{ url, line, column }` location; render it as 1-based `url:line:column`.
 */
export function formatConsoleError(text: string, location?: ConsoleLocation): string {
  const url = location?.url?.trim();
  if (!url) return text;
  const line = (typeof location?.line === 'number' ? location.line : 0) + 1;
  const column = (typeof location?.column === 'number' ? location.column : 0) + 1;
  return `${text} [${url}:${line}:${column}]`;
}

/**
 * Page errors carry no location API; surface their first stack frame instead.
 * V8 uses `at fn (url:line:col)`, while Firefox and WebKit use
 * `fn@url:line:col` (or `@url:line:col`), so both forms are parsed.
 */
export function formatPageError(message: string, stack?: string): string {
  const lines = (stack ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines) {
    const v8 = line.match(/^at\s+(.+)$/)?.[1]?.trim();
    if (v8) return `${message} [${v8}]`;
    const gecko = line.match(/^[^@\s]*@(.+)$/)?.[1]?.trim();
    if (gecko) return `${message} [${gecko}]`;
  }
  return message;
}
