/**
 * @zenith/http - Advanced HTTP integration
 */

/** @public */
export {
  http,
  request,
  request as httpRequest,
  setHttpConfig,
  getHttpConfig,
  addRequestInterceptor,
  addResponseInterceptor,
  addErrorInterceptor,
  clearHttpCache,
  clearCache,
  cancelRequest,
  cancelAllRequests,
  mockHttp,
  createRealtime,
  createWebSocket,
  createSSE,
  httpRequestOptions,
  HTTP_REQUEST_OPTIONS_DEFAULTS,
  httpRequestOptionsSchema,
  resolveHttpRequestOptions,
  retryConfigOptions,
  RETRY_CONFIG_DEFAULTS,
  retryConfigSchema,
  resolveRetryConfig,
  cacheConfigOptions,
  CACHE_CONFIG_DEFAULTS,
  cacheConfigSchema,
  resolveCacheConfig,
  zenithHttpOptionsSchema,
} from './http';
/** @public */
export type {
  HttpClient,
  HttpRequestOptions,
  ZenithHttpOptions,
  HttpProgressEvent,
  HttpResponse,
  HttpError,
  RequestInterceptor,
  ResponseInterceptor,
  ErrorInterceptor,
  RetryConfig,
  CacheConfig,
  RealtimeStatus,
  RealtimeOptions,
  RealtimeClient,
} from './http';
