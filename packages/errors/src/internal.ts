/** @internal Integration-only transport; not application API. */
export { setHostPrinter, type HostSeverity, type HostPrinter } from './print';
/** @internal Error-hub introspection/reset for hosts and tests (#56). */
export { errorHubGeneration, isErrorRouted, markErrorRouted, resetErrorHubForTesting } from './hub';
/** @internal Shared Levenshtein distance (see `./levenshtein`). */
export { levenshteinDistance } from './levenshtein';
