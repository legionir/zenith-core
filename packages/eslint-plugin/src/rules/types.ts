/**
 * Options-object rule option types (`@zenith/eslint-plugin`, GH#56).
 *
 * These lived as JSDoc `@typedef`s in `options-object.js`, where they could
 * not be exported — `createOptionsObjectRule`'s signature referenced a
 * non-exported `RuleOptions` (ae-forgotten-export). They are real public API
 * (consumers configure the rule), so they live here as TypeScript types.
 */

/** One allowlisted legacy positional signature. @public */
export interface LegacySignature {
  pkg: string;
  name: string;
  params?: string[];
  file?: string;
}

/** Options for `createOptionsObjectRule`. @public */
export interface RuleOptions {
  allowlist?: LegacySignature[];
  workspaceOnly?: boolean;
}
