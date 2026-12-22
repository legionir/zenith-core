/** Internal HTML serializer: bounded output chunks, no full root.outerHTML copy. */
const HTML = 'http://www.w3.org/1999/xhtml';
const VOID = new Set([
  'area',
  'base',
  'basefont',
  'bgsound',
  'link',
  'meta',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'keygen',
  'param',
  'source',
  'track',
  'wbr',
]);
const RAW = new Set(['style', 'script', 'xmp', 'iframe', 'noembed', 'noframes', 'plaintext']);
function endAt(value: string, offset: number, size: number): number {
  let end = Math.min(value.length, offset + size);
  if (
    end < value.length &&
    /[\uD800-\uDBFF]/.test(value[end - 1]!) &&
    /[\uDC00-\uDFFF]/.test(value[end]!)
  )
    end++;
  return end;
}
function* escaped(value: string, size: number, attribute = false): Generator<string> {
  for (let offset = 0; offset < value.length;) {
    const end = endAt(value, offset, size),
      text = value
        .slice(offset, end)
        .replace(/&/g, '&amp;')
        .replace(/\u00a0/g, '&nbsp;');
    // The escaping set is a strict superset of the HTML serialization spec's:
    // attribute mode must escape `&`, U+00A0 and `"` only, text mode additionally
    // escapes `<`/`>`. The native serializer we are bit-identical to changed in
    // jsdom 27 to also escape `<`/`>` inside attribute values (jsdom <= 26 and
    // browsers leave them raw), so escaping them in both modes keeps this
    // serializer indistinguishable from the installed oracle without weakening
    // the escaping (over-escaping inside a quoted value is still valid HTML).
    const escapedText = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    yield attribute ? escapedText.replace(/"/g, '&quot;') : escapedText;
    offset = end;
  }
}
interface Frame {
  node: Node;
  opened: boolean;
  child: Node | null;
  tag?: string;
}
/** Walk iteratively: stack storage scales with nesting depth, not sibling count. */
function* tokens(root: Node, size: number, check: () => void): Generator<string> {
  const stack: Frame[] = [{ node: root, opened: false, child: null }];
  while (stack.length) {
    check();
    const frame = stack[stack.length - 1]!,
      node = frame.node;
    if (!frame.opened) {
      frame.opened = true;
      if (node.nodeType === 1) {
        const element = node as Element,
          html = element.namespaceURI === HTML;
        const tag =
          html ||
          element.namespaceURI === 'http://www.w3.org/2000/svg' ||
          element.namespaceURI === 'http://www.w3.org/1998/Math/MathML'
            ? element.localName
            : element.tagName;
        // Native noscript serialization depends on the DOM implementation's
        // scripting flag, which has no portable public accessor. Preserve it.
        if (html && tag === 'noscript') {
          yield element.outerHTML;
          stack.pop();
          continue;
        }
        yield `<${tag}`;
        for (const attribute of Array.from(element.attributes)) {
          // The native HTML serializer writes the attribute's stored
          // qualified name verbatim: an attribute parsed from markup
          // keeps its prefix (`xlink:href`), while one created with
          // setAttributeNS(ns, 'href', …) has no prefix in its name
          // (`href`). Deriving the prefix from the namespace would
          // disagree with outerHTML in the latter case.
          const name = attribute.name;
          check();
          yield ` ${name}="`;
          yield* escaped(attribute.value, size, true);
          yield '"';
        }
        yield '>';
        if (html && VOID.has(tag)) {
          stack.pop();
          continue;
        }
        frame.tag = tag;
        frame.child =
          html && tag === 'template'
            ? (element as HTMLTemplateElement).content.firstChild
            : element.firstChild;
      } else if (node.nodeType === 3 || node.nodeType === 4) {
        const parent = node.parentElement;
        if (parent?.namespaceURI === HTML && RAW.has(parent.localName)) yield node.nodeValue ?? '';
        else yield* escaped(node.nodeValue ?? '', size);
        stack.pop();
        continue;
      } else if (node.nodeType === 8) {
        yield '<!--';
        yield node.nodeValue ?? '';
        yield '-->';
        stack.pop();
        continue;
      } else if (node.nodeType === 7) {
        const instruction = node as ProcessingInstruction;
        yield `<?${instruction.target} ${instruction.data}>`;
        stack.pop();
        continue;
      } else if (node.nodeType === 10) {
        yield `<!DOCTYPE ${(node as DocumentType).name}>`;
        stack.pop();
        continue;
      } else frame.child = node.firstChild;
    }
    if (frame.child) {
      const child = frame.child;
      frame.child = child.nextSibling;
      stack.push({ node: child, opened: false, child: null });
    } else {
      if (frame.tag) yield `</${frame.tag}>`;
      stack.pop();
    }
  }
}
/** UTF-16 chunk boundaries keep pairs intact for independent UTF-8 encoding. */
export function serializeDOMChunks(
  root: Element,
  options?: { size?: number; check?: () => void },
): Generator<string>;
/** @deprecated Use serializeDOMChunks(root, { size, check }) (removal in 2.0). */
export function serializeDOMChunks(
  root: Element,
  size?: number,
  check?: () => void,
): Generator<string>;
export function* serializeDOMChunks(
  root: Element,
  sizeOrOptions: number | { size?: number; check?: () => void } = 16384,
  legacyCheck: () => void = () => {},
): Generator<string> {
  const size = typeof sizeOrOptions === 'number' ? sizeOrOptions : (sizeOrOptions.size ?? 16384);
  const check =
    typeof sizeOrOptions === 'number' ? legacyCheck : (sizeOrOptions.check ?? (() => {}));
  const limit = Number.isFinite(size) && size > 0 ? Math.max(1, Math.floor(size)) : 16384;
  // Custom XML DOMs retain their native serialization contract. HTML SSR uses
  // the incremental walker; no DOM globals or constructor identities are read.
  const xml = root.ownerDocument.contentType && root.ownerDocument.contentType !== 'text/html';
  const parts = xml ? [root.outerHTML] : tokens(root, limit, check);
  let buffer = '';
  for (const part of parts) {
    check();
    if (
      buffer &&
      part &&
      /[\uD800-\uDBFF]/.test(buffer[buffer.length - 1]!) &&
      !/[\uDC00-\uDFFF]/.test(part[0]!)
    ) {
      // The deferred high surrogate is unpaired; emit it before accepting a
      // new pair, otherwise size=1 could combine three code units in one chunk.
      yield buffer;
      buffer = '';
    }
    for (let offset = 0; offset < part.length;) {
      const end = endAt(part, offset, Math.max(1, limit - buffer.length));
      buffer += part.slice(offset, end);
      offset = end;
      if (buffer.length >= limit) {
        // A pair may span two adjacent Text nodes or token pieces. Retain a
        // trailing high surrogate until the next piece establishes its mate.
        const high = /[\uD800-\uDBFF]/.test(buffer[buffer.length - 1]!);
        const output = high ? buffer.slice(0, -1) : buffer;
        if (output) {
          check();
          yield output;
          buffer = high ? buffer.slice(-1) : '';
        }
      }
    }
  }
  if (buffer) {
    check();
    yield buffer;
  }
}
