// scripts/lib/dts-bundle.mjs
// #74 — bundle a package's per-module declarations into one self-contained `.d.ts` per entry.
//
// rollup-plugin-dts merges the package's own files but DROPS the `type` modifier of names that
// are re-exported from external modules:   export { type Resource, getResource } from '@x/y'
// becomes                                   export { Resource, getResource } from '@x/y'
// After that the declaration claims a runtime value `Resource` that the JavaScript bundle does
// not export (#140 catches exactly this). `restoreTypeOnlyReexports` puts the modifier back using
// the pre-bundle sources as the source of truth.
import ts from 'typescript';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { declarationTagNames, RELEASE_LEVELS } from './release-tags.mjs';

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (/\.d\.ts$/.test(name)) yield full;
  }
}

const isExternal = (spec) => !spec.startsWith('.') && !spec.startsWith('/');

/**
 * module specifier → names imported/re-exported ONLY as types (never as a value) in the scratch d.ts tree.
 * A name that is exported as a value anywhere keeps its value status.
 */
export function collectTypeOnlyReexports(scratchDir) {
  const typeOnly = new Map(); // module → Set(name)
  const valueNames = new Map(); // module → Set(name)
  const add = (map, mod, name) => {
    if (!map.has(mod)) map.set(mod, new Set());
    map.get(mod).add(name);
  };
  for (const file of walk(scratchDir)) {
    const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    for (const stmt of sf.statements) {
      // `import { type X } from 'ext'; export { X }` is the same thing one hop removed
      if (
        ts.isImportDeclaration(stmt) &&
        ts.isStringLiteral(stmt.moduleSpecifier) &&
        isExternal(stmt.moduleSpecifier.text) &&
        stmt.importClause?.namedBindings &&
        ts.isNamedImports(stmt.importClause.namedBindings)
      ) {
        const mod = stmt.moduleSpecifier.text;
        for (const el of stmt.importClause.namedBindings.elements) {
          const imported = (el.propertyName ?? el.name).text;
          if (stmt.importClause.isTypeOnly || el.isTypeOnly) add(typeOnly, mod, imported);
          else add(valueNames, mod, imported);
        }
        continue;
      }
      if (
        !ts.isExportDeclaration(stmt) ||
        !stmt.moduleSpecifier ||
        !stmt.exportClause ||
        !ts.isNamedExports(stmt.exportClause)
      ) {
        continue;
      }
      const mod = stmt.moduleSpecifier.text;
      if (!isExternal(mod)) continue;
      for (const el of stmt.exportClause.elements) {
        const exported = el.name.text;
        if (stmt.isTypeOnly || el.isTypeOnly) add(typeOnly, mod, exported);
        else add(valueNames, mod, exported);
      }
    }
  }
  for (const [mod, names] of typeOnly) {
    for (const n of [...names]) if (valueNames.get(mod)?.has(n)) names.delete(n);
  }
  return typeOnly;
}

/** Re-insert `type` on re-exports from externals in the bundled declaration text. */
export function restoreTypeOnlyReexports(bundledText, typeOnly) {
  const sf = ts.createSourceFile('bundle.d.ts', bundledText, ts.ScriptTarget.Latest, true);
  const edits = [];
  for (const stmt of sf.statements) {
    if (
      !ts.isExportDeclaration(stmt) ||
      stmt.isTypeOnly ||
      !stmt.moduleSpecifier ||
      !stmt.exportClause ||
      !ts.isNamedExports(stmt.exportClause)
    ) {
      continue;
    }
    const names = typeOnly.get(stmt.moduleSpecifier.text);
    if (!names) continue;
    for (const el of stmt.exportClause.elements) {
      // `export { A as B } from 'm'`: the ORIGINAL name (propertyName ?? name) is what m declares
      const original = (el.propertyName ?? el.name).text;
      if (!el.isTypeOnly && names.has(el.name.text) && names.has(original)) {
        edits.push(el.getStart(sf));
      }
    }
  }
  let out = bundledText;
  for (const pos of edits.sort((a, b) => b - a)) out = `${out.slice(0, pos)}type ${out.slice(pos)}`;
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// #56 — rollup-plugin-dts also DROPS the JSDoc on re-export statements: the
// release tag the author wrote above `export * as ns from '…'` (or above
// `export { expect }` re-exporting a third-party name) never reaches the
// bundled `.d.ts`, so api-extractor reports `ae-missing-release-tag` for a
// symbol that IS tagged in source — and the declaration-surface audit can
// never classify it, because a namespace / third-party re-export has no
// declaration of its own to carry the tag. `restoreReexportReleaseTags`
// puts the tag back using the pre-bundle sources as the source of truth,
// exactly like `restoreTypeOnlyReexports` does for the `type` modifier.
//
// Only names that CANNOT be classified via their declaration are collected:
//   - namespace re-exports (`export * as ns`, or `export { ns }` where `ns`
//     is a namespace import), and
//   - re-exports from non-workspace (third-party) modules, whose declarations
//     live outside the repo and cannot carry a tag.
// Workspace named re-exports are classified by the declaration's own tag;
// restoring the barrel tag there could contradict it (e.g. a barrel
// `@internal` over a `@public` declaration), so they are left alone.
// ─────────────────────────────────────────────────────────────────────────────

const isWorkspaceSpecifier = (spec) =>
  spec === 'zenith' || spec.startsWith('@zenith/') || spec.startsWith('.') || spec.startsWith('/');

/** Exported name → release tag, for names classifiable only via the re-export statement. */
export function collectReexportReleaseTags(scratchDir) {
  const tags = new Map();
  const setTag = (name, tag) => {
    if (!tags.has(name)) tags.set(name, tag);
  };
  const files = [...walk(scratchDir)].sort();
  for (const file of files) {
    const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const starImports = new Set();
    const namedImports = new Map(); // local name → module specifier
    for (const stmt of sf.statements) {
      if (
        !ts.isImportDeclaration(stmt) ||
        !stmt.moduleSpecifier ||
        !ts.isStringLiteral(stmt.moduleSpecifier)
      )
        continue;
      const mod = stmt.moduleSpecifier.text;
      const bindings = stmt.importClause?.namedBindings;
      if (bindings && ts.isNamespaceImport(bindings)) starImports.add(bindings.name.text);
      else if (bindings && ts.isNamedImports(bindings))
        for (const el of bindings.elements) namedImports.set(el.name.text, mod);
      if (stmt.importClause?.name) namedImports.set(stmt.importClause.name.text, mod);
    }
    for (const stmt of sf.statements) {
      if (!ts.isExportDeclaration(stmt)) continue;
      const found = declarationTagNames(stmt, sf).filter((tag) => RELEASE_LEVELS.includes(tag));
      if (found.length !== 1) continue; // untagged, or conflicting: not ours to restore
      const tag = found[0];
      const mod =
        stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier)
          ? stmt.moduleSpecifier.text
          : null;
      if (stmt.exportClause && ts.isNamespaceExport(stmt.exportClause)) {
        setTag(stmt.exportClause.name.text, tag); // `export * as ns from 'm'`
        continue;
      }
      if (!stmt.exportClause || !ts.isNamedExports(stmt.exportClause)) continue;
      for (const el of stmt.exportClause.elements) {
        const exported = el.name.text;
        const local = (el.propertyName ?? el.name).text;
        if (mod === null) {
          // `export { ns }` — only when `ns` itself comes from an import
          // (namespace import, or named import from a third-party module).
          // A locally declared name is classified by its own declaration.
          if (starImports.has(local)) setTag(exported, tag);
          else if (namedImports.has(local) && !isWorkspaceSpecifier(namedImports.get(local)))
            setTag(exported, tag);
        } else if (!isWorkspaceSpecifier(mod)) {
          setTag(exported, tag);
        }
      }
    }
  }
  return tags;
}

/** Re-attach `/** @tag *\/` above the matching bundled re-export statements. */
export function restoreReexportReleaseTags(bundledText, tags) {
  if (!tags.size) return bundledText;
  const sf = ts.createSourceFile('bundle.d.ts', bundledText, ts.ScriptTarget.Latest, true);
  // Names the bundle imports (namespace or named): local name → true.
  const imported = new Set();
  for (const stmt of sf.statements) {
    if (
      !ts.isImportDeclaration(stmt) ||
      !stmt.moduleSpecifier ||
      !ts.isStringLiteral(stmt.moduleSpecifier)
    )
      continue;
    const bindings = stmt.importClause?.namedBindings;
    if (bindings && ts.isNamespaceImport(bindings)) imported.add(bindings.name.text);
    else if (bindings && ts.isNamedImports(bindings))
      for (const el of bindings.elements) imported.add(el.name.text);
    if (stmt.importClause?.name) imported.add(stmt.importClause.name.text);
  }
  const edits = [];
  for (const stmt of sf.statements) {
    if (!ts.isExportDeclaration(stmt)) continue;
    const mod =
      stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier)
        ? stmt.moduleSpecifier.text
        : null;
    let tag = null;
    if (stmt.exportClause && ts.isNamespaceExport(stmt.exportClause)) {
      tag = tags.get(stmt.exportClause.name.text) ?? null;
    } else if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
      const names = stmt.exportClause.elements.map((el) => el.name.text);
      const found = names.map((name) => tags.get(name));
      if (found.some((t) => t === undefined)) continue;
      if (new Set(found).size !== 1) continue; // mixed tags: leave for a human
      if (mod === null) {
        // `export { a, b };` — every name must come from an import, never
        // from a local declaration (whose own tag governs it).
        const locals = stmt.exportClause.elements.map((el) => (el.propertyName ?? el.name).text);
        if (!locals.every((name) => imported.has(name))) continue;
      } else if (isWorkspaceSpecifier(mod)) {
        continue; // workspace named re-exports: declaration tag governs
      }
      tag = found[0];
    } else {
      continue;
    }
    if (tag === null || tag === undefined) continue;
    // Never duplicate a doc comment the bundler did preserve.
    const trivia = bundledText.slice(stmt.pos, stmt.getStart(sf));
    if (/\/\*\*/.test(trivia)) continue;
    edits.push({ pos: stmt.getStart(sf), tag });
  }
  let out = bundledText;
  for (const { pos, tag } of edits.sort((a, b) => b.pos - a.pos))
    out = `${out.slice(0, pos)}/** @${tag} */\n${out.slice(pos)}`;
  return out;
}
