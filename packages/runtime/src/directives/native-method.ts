/** Native invocation of an unknown legacy model/map capability, not a decoder. @internal */
export function callModelMethod(
  target: unknown,
  options: { methodName: string; args: unknown[] },
): unknown;
/** @deprecated Use callModelMethod(target, { methodName, args }) (removal in 2.0). @internal */
export function callModelMethod(target: unknown, methodName: string, args: unknown[]): unknown;
export function callModelMethod(
  target: unknown,
  methodOrOptions: string | { methodName: string; args: unknown[] },
  legacyArgs?: unknown[],
): unknown {
  const methodName =
    typeof methodOrOptions === 'string' ? methodOrOptions : methodOrOptions.methodName;
  const args = typeof methodOrOptions === 'string' ? (legacyArgs ?? []) : methodOrOptions.args;
  if (target === null || target === undefined)
    throw new TypeError(`Cannot call ${methodName} on a nullish model target`);
  const method: unknown = Reflect.get(Object(target), methodName);
  if (typeof method !== 'function')
    throw new TypeError(`Model target ${methodName} is not callable`);
  return Reflect.apply(method, target, args);
}
