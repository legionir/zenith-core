import { describe, expect, it } from 'vitest';
import { formatConsoleError, formatPageError } from '../src/console-format';

describe('console diagnostics carry source locations (#33 / DEC-058)', () => {
  it('appends the resource URL and 1-based line/column to console errors', () => {
    expect(
      formatConsoleError('Failed to load resource: the server responded with a status of 404', {
        url: 'http://127.0.0.1:8089/favicon.ico',
        line: 0,
        column: 0,
      }),
    ).toBe(
      'Failed to load resource: the server responded with a status of 404 [http://127.0.0.1:8089/favicon.ico:1:1]',
    );
    expect(
      formatConsoleError('boom', { url: 'http://127.0.0.1:8089/app.js', line: 9, column: 4 }),
    ).toBe('boom [http://127.0.0.1:8089/app.js:10:5]');
  });

  it('keeps messages without a URL unchanged', () => {
    expect(formatConsoleError('plain error')).toBe('plain error');
    expect(formatConsoleError('plain error', { url: '', line: 0, column: 0 })).toBe('plain error');
    expect(formatConsoleError('plain error', { url: '   ' })).toBe('plain error');
  });

  it('surfaces the first stack frame for page errors', () => {
    const stack = 'Error: boom\n    at http://127.0.0.1:8089/app.js:10:5\n    at callback';
    expect(formatPageError('boom', stack)).toBe('boom [http://127.0.0.1:8089/app.js:10:5]');
    expect(formatPageError('boom')).toBe('boom');
    expect(formatPageError('boom', 'Error: boom')).toBe('boom');
  });
});
