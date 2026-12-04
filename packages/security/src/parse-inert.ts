// Inert HTML parsing for the sanitizer under enforced Trusted Types.
//
// With `require-trusted-types-for 'script'`, Chromium treats
// DOMParser.parseFromString as an HTML sink and rejects plain strings. The
// sanitizer must parse *before* it can sanitize, so it cannot go through the
// sanitizing createHTML of the `zenith` policy (that would recurse). Once the
// `zenith` policy exists, it registers a wrapper here that marks the string as
// TrustedHTML for this one parse only. DOMParser documents are inert (scripts
// never run, handlers never fire), and the wrapper is module-private, so this
// opens no new path to a live sink.

type InertWrap = (html: string) => unknown;

let inertWrap: InertWrap | null = null;

/** @internal Set by createTrustedTypesPolicy(); not part of the public API. */
export function setInertParseWrapper(wrap: InertWrap | null): void {
  inertWrap = wrap;
}

/** @internal Parse untrusted HTML into an inert document for sanitizing. */
export function parseInertHTML(dirty: string): Document {
  const parser = new DOMParser();
  const input = inertWrap ? inertWrap(dirty) : dirty;
  return parser.parseFromString(input as string, 'text/html');
}
