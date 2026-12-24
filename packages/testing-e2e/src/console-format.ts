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

/** Page errors carry no location API; surface their first stack frame instead. */
export function formatPageError(message: string, stack?: string): string {
  const frame = stack
    ?.split('\n')
    .map((line) => line.trim())
    .find((line) => line.startsWith('at '));
  return frame ? `${message} [${frame.replace(/^at\s+/, '')}]` : message;
}
