import ts from 'typescript';

/** Deprecation is lifecycle metadata, never a release/visibility level. */
export const RELEASE_LEVELS = Object.freeze([
  'public',
  'beta',
  'alpha',
  'experimental',
  'internal',
]);
export function releaseMetadata(tags) {
  const names = new Set(tags.map((tag) => (typeof tag === 'string' ? tag : tag.name)));
  const levels = RELEASE_LEVELS.filter((level) => names.has(level));
  return {
    tag: levels.length === 1 ? levels[0] : levels.length ? 'conflicting' : 'unclassified',
    deprecated: names.has('deprecated'),
  };
}

const RELEASE_TAG_NAMES = ['public', 'beta', 'alpha', 'experimental', 'internal', 'deprecated'];

/**
 * Release tags (`@public`, `@internal`, `@deprecated`, …) for a declaration.
 *
 * `ts.getJSDocTags` only sees a doc comment that starts a line (or the file):
 * the parser treats a same-line `/**` doc comment that follows the previous
 * statement as plain trivia, so it is never attached as JSDoc. Single-line
 * fixtures hit that case, so when no JSDoc is attached, fall back to the raw
 * leading trivia between the node and the previous token and read the tags
 * from its last doc comment. Real multi-line sources are unaffected: their
 * JSDoc is attached and returned first.
 */
export function declarationTagNames(node, sourceFile) {
  const attached = ts.getJSDocTags(node).map((tag) => tag.tagName.text);
  const sf = sourceFile ?? node.getSourceFile();
  if (!sf) return attached;
  const trivia = sf.text.slice(node.pos, node.getStart(sf));
  const comments = [...trivia.matchAll(/\/\*\*([\s\S]*?)\*\//g)];
  if (!comments.length) return attached;
  if (attached.length) {
    // TS attaches only the last doc block, so a split `/** @deprecated */`
    // + `/** @public */` pair would otherwise lose the deprecation: the
    // earlier block's `@deprecated` still applies to this declaration.
    const deprecatedInEarlier = comments
      .slice(0, -1)
      .some((comment) => /@deprecated\b/.test(comment[1]));
    return deprecatedInEarlier && !attached.includes('deprecated')
      ? [...attached, 'deprecated']
      : attached;
  }
  const body = comments[comments.length - 1][1];
  return [...body.matchAll(new RegExp(`@(${RELEASE_TAG_NAMES.join('|')})\\b`, 'g'))].map(
    (match) => match[1],
  );
}

/** Callable overloads share visibility, but one legacy overload does not deprecate the canonical API. */
export function mergeDeclarationMetadata(items) {
  if (!items.length) return releaseMetadata([]);
  const levels = new Set(
    items.map((item) => item.tag).filter((tag) => RELEASE_LEVELS.includes(tag)),
  );
  const tag =
    items.some((item) => item.tag === 'conflicting') || levels.size > 1
      ? 'conflicting'
      : items.some((item) => item.tag === 'unclassified')
        ? 'unclassified'
        : ([...levels][0] ?? 'unclassified');
  return { tag, deprecated: items.every((item) => item.deprecated) };
}

/** Re-export annotations add exposure metadata; they never silently promote internal API. */
export function exposureMetadata(actual, alias) {
  const tags = [actual.tag, alias.tag].filter((tag) => RELEASE_LEVELS.includes(tag));
  const combined = releaseMetadata(tags);
  return {
    tag: actual.tag === 'conflicting' || alias.tag === 'conflicting' ? 'conflicting' : combined.tag,
    deprecated: actual.deprecated || alias.deprecated,
  };
}
