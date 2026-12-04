export enum ErrorCode {
  INTERNAL_DEVELOPER_ERROR = 'ZEN_001',
  RUNTIME_COMPONENT_NOT_FOUND = 'ZEN_101',
  RESOURCE_DESTROYED = 'ZEN_102',
  INVALID_ARGUMENT = 'ZEN_103',
  UNAUTHORIZED = 'ZEN_104',
}

export class ZenithError extends Error {
  code: string;
  details?: any;
  constructor(message: string, code: string = 'ZEN_001', details?: any) {
    super(message);
    this.name = 'ZenithError';
    this.code = code;
    this.details = details;
  }
}

export function isZenithError(val: unknown): val is ZenithError {
  return val instanceof Error && (val as any).name === 'ZenithError';
}

export function developerError(message: string, code?: any, details?: any): ZenithError {
  return new ZenithError(message, typeof code === 'string' ? code : 'ZEN_001', details);
}

export function createReservedError(code: any, message: string, details?: any): ZenithError {
  return new ZenithError(message, typeof code === 'string' ? code : 'ZEN_001', details);
}

export function deprecate(message: string, _code?: any): void {
  // no-op in production
}

export function onGlobalReset(_fn: () => void): () => void {
  return () => {};
}

export function resetDeprecationWarnings(): void {}

export default {
  ErrorCode,
  ZenithError,
  developerError,
  createReservedError,
  deprecate,
  isZenithError,
  onGlobalReset,
  resetDeprecationWarnings,
};
