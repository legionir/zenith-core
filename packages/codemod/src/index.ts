// packages/codemod/src/index.ts — ورودی اصلی (`@zenith/codemod`)
/** @public */
export type {
  CodemodReport,
  FileResult,
  ManualItem,
  RunCodemodsOptions,
  TextResult,
  TransformId,
} from './types';
/** @public */
export type { Transform, TransformContext, TransformOutput } from './transform';
/** @public */
export type { TextEdit } from './edits';
/** @public */
export { CodemodError } from './errors';
/** @public */
export { DEFAULTS } from './types';
/** @public */
export { TRANSFORMS, transformById } from './registry';
/** @public */
export { transformText, runCodemods, resolveTransforms } from './runner';
/** @public */
export { isTestFile } from './transforms/clear-to-reset';
/** @public */
export { FORM_CREATORS } from './transforms/form-unify';
