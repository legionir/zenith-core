// packages/runtime/src/directives/stateful-button.ts
//
// FEATURE (v1.2.0): zen-button — Stateful button directive.
//
// Replaces the element it is applied to with a real <button> element and
// drives it through an explicit state machine: idle → loading → success/error → idle.
//
// Usage:
//   <button zen-button=\"$submit()\" zen-button:loading-text=\"Loading...\"></button>
//   <button zen-button=\"$save()\" zen-button:success-text=\"Saved!\"></button>
//
// Implementation notes:
//   - The element is replaced with a <button> (preserving attributes/children).
//   - On click, the expression is evaluated (should call an action).
//   - While the action is pending, the button shows loading-text and is disabled.
//   - On success, shows success-text briefly then returns to idle.
//   - On error, shows error-text briefly then returns to idle.
//   - dispose: removes the click listener and restores the original element.

import { compileExpression } from '@zenith/expressions';
import { reportError } from '@zenith/error-boundary';
import type { BindContext } from '@zenith/runtime-core';

interface ButtonState {
  status: 'idle' | 'loading' | 'success' | 'error';
}

/**
 * Process the `zen-button` directive.
 *
 * @param el             Element carrying `zen-button`.
 * @param ctx            BindContext (expr = action expression, context = reactive context).
 * @returns Dispose function — restores the original element.
 *
 * @public
 */
export function processStatefulButton(el: HTMLElement, ctx: BindContext): () => void {
  const { context } = ctx;
  const actionExpr = ctx.expr;

  const loadingText = el.getAttribute('zen-button:loading-text') || 'Loading...';
  const successText = el.getAttribute('zen-button:success-text') || 'Saved!';
  const errorText = el.getAttribute('zen-button:error-text') || 'Error!';

  // Replace with a real <button> element.
  const button = document.createElement('button');
  // Copy attributes.
  for (const attr of el.attributes) {
    button.setAttribute(attr.name, attr.value);
  }
  // Copy children.
  while (el.firstChild) {
    button.appendChild(el.firstChild);
  }
  // Preserve inner text if no children.
  if (!button.textContent?.trim()) {
    button.textContent = el.textContent || '';
  }
  el.parentNode?.replaceChild(button, el);

  let state: ButtonState = { status: 'idle' };
  let timer: ReturnType<typeof setTimeout> | null = null;

  const updateUI = () => {
    button.disabled = state.status === 'loading';
    switch (state.status) {
      case 'loading':
        button.textContent = loadingText;
        break;
      case 'success':
        button.textContent = successText;
        break;
      case 'error':
        button.textContent = errorText;
        break;
      default:
        // idle — keep original text.
        break;
    }
  };

  const clearTemp = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    state = { status: 'idle' };
    updateUI();
  };

  const onClick = async () => {
    if (state.status === 'loading') return;

    state = { status: 'loading' };
    updateUI();

    const fn = compileExpression(actionExpr);
    try {
      fn(context);
      state = { status: 'success' };
      updateUI();
      timer = setTimeout(clearTemp, 1500);
    } catch (err) {
      reportError(err as Error, 'expression', {
        expression: actionExpr,
        element: button,
      });
      state = { status: 'error' };
      updateUI();
      timer = setTimeout(clearTemp, 1500);
    }
  };

  button.addEventListener('click', onClick);

  const cleanup = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    button.removeEventListener('click', onClick);
    // Restore original element.
    button.parentNode?.replaceChild(el, button);
  };

  return cleanup;
}
