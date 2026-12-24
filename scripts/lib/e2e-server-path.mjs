import { isAbsolute, relative, sep } from 'node:path';

/**
 * #33 / DEC-058 — cross-platform containment check for the e2e static server.
 *
 * Comparing string prefixes with a hard-coded '/' rejected every file on
 * Windows (`I:\repo\file` never starts with `I:\repo/`). `path.relative`
 * normalises separators and drive letters on both platforms; a path outside
 * the root yields `..`, `../…`, or an absolute path (different drive).
 */
export function isWithinRoot(root, absPath) {
  const rel = relative(root, absPath);
  if (rel === '') return true;
  return !isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${sep}`);
}
