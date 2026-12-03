import ts from 'typescript';
import {
  releaseMetadata,
  mergeDeclarationMetadata,
  exposureMetadata,
  declarationTagNames,
} from './release-tags.mjs';
import { existsSync } from 'node:fs';
import { dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Share a fail-closed declaration program between API/any/callable inspections. */
export function publishedProgram(entries, { includeDirectories, strictResolution = true } = {}) {
  if (!entries.length) throw new Error('No published declaration entries found');
  for (const entry of entries)
    if (!existsSync(entry.file)) throw new Error(`Missing declaration: ${entry.file}`);
  const roots = (includeDirectories ?? [...new Set(entries.map((e) => dirname(e.file)))]).map((p) =>
    resolve(p),
  );
  // Third-party declarations are not our published API, even when they live
  // under packages/ (e.g. packages/unplugin-zenith/node_modules/vite): the
  // audit follows workspace types only and never flags a dependency's own
  // `any`s. Workspace packages reached through a node_modules symlink
  // resolve to their real packages/ path, so they stay owned.
  const owned = (file) => {
    const resolved = resolve(file);
    if (resolved.split(sep).includes('node_modules')) return false;
    return roots.some((root) => {
      const rel = relative(root, resolved);
      return rel !== '..' && !rel.startsWith(`..${sep}`) && !rel.startsWith(sep);
    });
  };
  const program = ts.createProgram(
    entries.map((e) => e.file),
    {
      noEmit: true,
      strict: true,
      skipLibCheck: false,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      types: ['node'],
      typeRoots: [resolve(dirname(fileURLToPath(import.meta.url)), '../../node_modules/@types')],
    },
  );
  const unresolved = program
    .getSourceFiles()
    .filter((sf) => owned(sf.fileName))
    .flatMap((sf) => program.getSemanticDiagnostics(sf))
    .filter(
      (d) => [2304, 2307, 2308, 2688, 7016].includes(d.code) && d.file && owned(d.file.fileName),
    );
  if (strictResolution && unresolved.length)
    throw new Error(
      ts.formatDiagnosticsWithColorAndContext(unresolved, {
        getCanonicalFileName: (n) => n,
        getCurrentDirectory: () => process.cwd(),
        getNewLine: () => '\n',
      }),
    );
  return { program, checker: program.getTypeChecker(), owned };
}

/** Explicit alias/overload metadata, without treating one legacy overload as an obsolete symbol. */
export function publishedSymbolMetadata(symbol, checker) {
  const actual = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  const declarations = actual.declarations ?? [];
  const published = declarations.filter(
    (declaration) =>
      !(
        ts.isFunctionDeclaration(declaration) &&
        declaration.body &&
        declarations.some((other) => ts.isFunctionDeclaration(other) && !other.body)
      ),
  );
  const declared = mergeDeclarationMetadata(
    published.map((declaration) =>
      releaseMetadata(
        declarationTagNames(
          ts.isVariableDeclaration(declaration) ? declaration.parent.parent : declaration,
          declaration.getSourceFile(),
        ),
      ),
    ),
  );
  const aliasTags =
    symbol === actual
      ? []
      : (symbol.declarations ?? []).flatMap((declaration) =>
          declarationTagNames(
            ts.isExportSpecifier(declaration)
              ? declaration.parent.parent
              : ts.isNamespaceExport(declaration)
                ? declaration.parent
                : declaration,
            declaration.getSourceFile(),
          ),
        );
  return { actual, declarations, metadata: exposureMetadata(declared, releaseMetadata(aliasTags)) };
}

/**
 * Whether a symbol from `checker.getExportsOfModule` is genuinely exported.
 *
 * In a `.d.ts` the binder lists every top-level declaration as a module
 * export, even one without `export` — an unexported `interface Unused`
 * would otherwise be audited as public API and its members followed as
 * reachable. Only an `export`/`default` modifier, an export specifier, or
 * an alias created by `export {…}` / `export *` / `export * as ns` counts.
 */
export function isPublishedExport(symbol) {
  if (symbol.flags & ts.SymbolFlags.Alias) return true;
  // For `export declare const x`, the `export` modifier lives on the
  // VariableStatement, not the VariableDeclaration the symbol points at.
  const exported = (declaration) => {
    const target = ts.isVariableDeclaration(declaration) ? declaration.parent.parent : declaration;
    return Boolean(
      target?.modifiers?.some(
        (m) => m.kind === ts.SyntaxKind.ExportKeyword || m.kind === ts.SyntaxKind.DefaultKeyword,
      ),
    );
  };
  return (symbol.declarations ?? []).some(
    (declaration) =>
      ts.isExportSpecifier(declaration) ||
      ts.isExportDeclaration(declaration) ||
      ts.isNamespaceExport(declaration) ||
      exported(declaration),
  );
}
