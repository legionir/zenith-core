#!/usr/bin/env node
// Runs TypeDoc (`npm run docs:reference`) with a compatibility shim.
//
// TypeDoc 0.26–0.28 walks entry-point globs via the public
// Minimatch#matchOne(file, pattern, partial). minimatch 11 made it private
// (#matchOne), but the audit gate pins TypeDoc's minimatch to >= 11.0.8
// (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4), so the walk crashed with
// "mini.matchOne is not a function". TypeDoc only uses it as
// `mini.set.some((row) => mini.matchOne(childPath, row, true))` to decide
// whether to recurse into a directory, which is exactly the public
// partial match on the joined path. Remove this shim once TypeDoc ships a
// release that supports minimatch 11.
import { createRequire } from 'node:module';
import { join } from 'node:path';

const typedocDir = join(process.cwd(), 'node_modules', 'typedoc');
const requireFromTypedoc = createRequire(join(typedocDir, 'package.json'));

const { Minimatch } = requireFromTypedoc('minimatch');
if (typeof Minimatch.prototype.matchOne !== 'function') {
  Object.defineProperty(Minimatch.prototype, 'matchOne', {
    configurable: true,
    writable: true,
    value(file, _pattern, partial = false) {
      return this.match(Array.isArray(file) ? file.join('/') : String(file), partial);
    },
  });
}

requireFromTypedoc('./dist/lib/cli');
