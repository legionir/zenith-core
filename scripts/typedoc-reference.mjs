#!/usr/bin/env node
// Runs TypeDoc (`npm run docs:reference`) with a compatibility shim.
//
// TypeDoc 0.26–0.28 walks entry-point globs via the public
// Minimatch#matchOne(childPath, pattern, partial). minimatch 11 made it private
// (#matchOne), but the audit gate pins TypeDoc's minimatch to >= 11.0.8
// (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4), so the walk failed with
// "mini.matchOne is not a function". TypeDoc only uses it as
// `mini.set.some((row) => mini.matchOne(childPath, row, true))` to decide
// whether to recurse into a directory, which is exactly the public
// partial match on the joined path. Remove this shim once TypeDoc ships a
// release that supports minimatch 11.
//
// Two things make this trickier than a plain prototype patch:
//   • minimatch ships dual `import`/`require` builds, so the shim must patch
//     BOTH class objects: TypeDoc's ESM modules use the `import` copy while
//     this script's CJS require gets the (unrelated) `require` copy.
//   • the patch must live in the SAME process as TypeDoc, so the CLI is loaded
//     in-process (`bin/typedoc` forks `dist/cli.js` as a child process, where
//     the patch is absent and the glob walk fails again — the Pages deploy job
//     did exactly that). TypeDoc 0.28 dropped the CommonJS `dist/lib/cli.js`
//     entry for the ESM `dist/cli.js`; both are supported below.
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const typedocDir = join(process.cwd(), 'node_modules', 'typedoc');
const requireFromTypedoc = createRequire(join(typedocDir, 'package.json'));

/** Adds the removed public `matchOne` back to a minimatch `Minimatch` class. @internal */
function patchMinimatch(Minimatch) {
  if (typeof Minimatch?.prototype?.matchOne === 'function') return;
  Object.defineProperty(Minimatch.prototype, 'matchOne', {
    configurable: true,
    writable: true,
    value(file, _pattern, partial = false) {
      return this.match(Array.isArray(file) ? file.join('/') : String(file), partial);
    },
  });
}

/** Resolves a package's ESM entry from its `exports`/`module`/`main` fields. @internal */
function esmEntryFor(packageDir) {
  const pkg = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'));
  const dot = pkg.exports?.['.'];
  let entry =
    typeof dot === 'string' ? dot : (dot?.import?.default ?? dot?.import ?? pkg.module ?? pkg.main);
  if (entry && typeof entry === 'object') entry = entry.default;
  return typeof entry === 'string' ? join(packageDir, entry) : null;
}

const minimatchDir = dirname(requireFromTypedoc.resolve('minimatch/package.json'));
patchMinimatch(requireFromTypedoc('minimatch').Minimatch);
const minimatchEsmEntry = esmEntryFor(minimatchDir);
if (minimatchEsmEntry && minimatchEsmEntry !== requireFromTypedoc.resolve('minimatch')) {
  patchMinimatch((await import(pathToFileURL(minimatchEsmEntry).href)).Minimatch);
}

/** TypeDoc CLI entry points, newest first: 0.28+ ships ESM `dist/cli.js`,
 * 0.26–0.27 shipped CommonJS `dist/lib/cli.js`. @internal */
const CLI_ENTRIES = ['dist/cli.js', 'dist/lib/cli.js'];
const cliEntry = CLI_ENTRIES.map((entry) => join(typedocDir, entry)).find(existsSync);
if (!cliEntry) {
  throw new Error(
    `typedoc-reference: no TypeDoc CLI entry found in ${typedocDir} (tried ${CLI_ENTRIES.join(', ')})`,
  );
}

await import(pathToFileURL(cliEntry).href);
