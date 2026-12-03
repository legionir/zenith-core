import { developerError, ErrorCode } from '@zenith/errors';

export function assertAuthEndpoint(url: string): void {
  const base = typeof location !== 'undefined' ? location.href : 'http://localhost/';
  const endpoint = new URL(url, base);
  if (
    !['http:', 'https:'].includes(endpoint.protocol) ||
    endpoint.username ||
    endpoint.password ||
    (typeof location !== 'undefined' && endpoint.origin !== location.origin)
  ) {
    throw developerError(
      'Authentication endpoint must be same-origin HTTP(S)',
      ErrorCode.INTERNAL_DEVELOPER_ERROR,
      {
        category: 'Security',
      },
    );
  }
}

export function sendLogoutBeacon(url: string): boolean {
  try {
    return (
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function' &&
      navigator.sendBeacon(url, new Blob([''], { type: 'application/json' }))
    );
  } catch {
    return false;
  }
}
