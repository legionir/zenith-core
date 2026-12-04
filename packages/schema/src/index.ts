export interface DirectiveMeta {
  name: string;
  description?: string;
  attributes?: string[];
}

export interface Schema<T = any> {
  kind: string;
  optional?: boolean;
  hasDefault?: boolean;
  defaultValue?: T;
  shape?: Record<string, Schema<any>>;
  validate(value: unknown, opts?: { coerce?: boolean; path?: string }): T;
}

let warnReporter: ((msg: string) => void) | null = null;
export function setSchemaWarnReporter(fn: ((msg: string) => void) | null): void {
  warnReporter = fn;
}

function makeSchema<T>(
  kind: string,
  validator: (value: unknown, opts?: { coerce?: boolean; path?: string }) => T,
  extra: Partial<Schema<T>> = {},
): Schema<T> {
  return {
    kind,
    validate: validator,
    ...extra,
  };
}

export const s = {
  string(opts: { min?: number; max?: number; pattern?: string } = {}): Schema<string> {
    return makeSchema('string', (val, vOpts) => {
      const str = vOpts?.coerce && val !== undefined && val !== null ? String(val) : val;
      if (typeof str !== 'string') {
        throw new Error(`Expected string at ${vOpts?.path ?? 'root'}`);
      }
      if (opts.min !== undefined && str.length < opts.min) {
        throw new Error(`String shorter than ${opts.min} at ${vOpts?.path ?? 'root'}`);
      }
      if (opts.max !== undefined && str.length > opts.max) {
        throw new Error(`String longer than ${opts.max} at ${vOpts?.path ?? 'root'}`);
      }
      if (opts.pattern && !new RegExp(opts.pattern).test(str)) {
        throw new Error(`String does not match ${opts.pattern}`);
      }
      return str;
    });
  },

  number(opts: { min?: number; max?: number; integer?: boolean } = {}): Schema<number> {
    return makeSchema('number', (val, vOpts) => {
      const num = vOpts?.coerce && typeof val === 'string' && val.trim() !== '' ? Number(val) : val;
      if (typeof num !== 'number' || Number.isNaN(num)) {
        throw new Error(`Expected number at ${vOpts?.path ?? 'root'}`);
      }
      if (opts.min !== undefined && num < opts.min) {
        throw new Error(`Number < ${opts.min} at ${vOpts?.path ?? 'root'}`);
      }
      if (opts.max !== undefined && num > opts.max) {
        throw new Error(`Number > ${opts.max} at ${vOpts?.path ?? 'root'}`);
      }
      if (opts.integer && !Number.isInteger(num)) {
        throw new Error(`Expected integer at ${vOpts?.path ?? 'root'}`);
      }
      return num;
    });
  },

  duration(opts: { min?: number; max?: number } = {}): Schema<number> {
    return this.number(opts);
  },

  boolean(): Schema<boolean> {
    return makeSchema('boolean', (val, vOpts) => {
      if (vOpts?.coerce) {
        if (val === 'true' || val === '') return true;
        if (val === 'false') return false;
      }
      if (typeof val !== 'boolean') {
        throw new Error(`Expected boolean at ${vOpts?.path ?? 'root'}`);
      }
      return val;
    });
  },

  enum<const T extends readonly any[]>(values: T): Schema<T[number]> {
    return makeSchema('enum', (val) => {
      if (!values.includes(val)) {
        throw new Error(`Expected one of [${values.join(', ')}]`);
      }
      return val;
    });
  },

  literal<T>(literalVal: T): Schema<T> {
    return makeSchema('literal', (val) => {
      if (val !== literalVal) {
        throw new Error(`Expected literal ${String(literalVal)}`);
      }
      return literalVal;
    });
  },

  array<T>(itemSchema: Schema<T>): Schema<T[]> {
    return makeSchema('array', (val, vOpts) => {
      if (!Array.isArray(val)) throw new Error('Expected array');
      return val.map((item, idx) =>
        itemSchema.validate(item, { ...vOpts, path: `${vOpts?.path ?? 'root'}[${idx}]` }),
      );
    });
  },

  record<T>(valSchema: Schema<T>): Schema<Record<string, T>> {
    return makeSchema('record', (val, vOpts) => {
      if (!val || typeof val !== 'object' || Array.isArray(val)) {
        throw new Error('Expected record object');
      }
      const out: Record<string, T> = {};
      for (const [k, v] of Object.entries(val)) {
        out[k] = valSchema.validate(v, { ...vOpts, path: `${vOpts?.path ?? 'root'}.${k}` });
      }
      return out;
    });
  },

  object<T extends Record<string, Schema<any>>>(
    shape: T,
  ): Schema<{ [K in keyof T]: T[K] extends Schema<infer U> ? U : any }> {
    return makeSchema(
      'object',
      (val, vOpts) => {
        const input = (val ?? {}) as Record<string, unknown>;
        if (typeof input !== 'object' || Array.isArray(input)) {
          throw new Error('Expected object');
        }
        const out: Record<string, any> = {};
        for (const [k, fieldSchema] of Object.entries(shape)) {
          const rawField = input[k];
          if (rawField === undefined) {
            if (fieldSchema.hasDefault) {
              const defVal = fieldSchema.defaultValue;
              out[k] =
                defVal && typeof defVal === 'object'
                  ? Array.isArray(defVal)
                    ? [...defVal]
                    : { ...defVal }
                  : defVal;
              continue;
            }
            if (fieldSchema.optional) {
              continue;
            }
            throw new Error(`Missing required option: ${k}`);
          }
          out[k] = fieldSchema.validate(rawField, { ...vOpts, path: `${vOpts?.path ?? ''}.${k}` });
        }
        return out as { [K in keyof T]: T[K] extends Schema<infer U> ? U : any };
      },
      { shape },
    );
  },

  optional<T>(inner: Schema<T>): Schema<T | undefined> {
    return makeSchema(
      inner.kind,
      (val, vOpts) => (val === undefined ? undefined : inner.validate(val, vOpts)),
      { optional: true, shape: inner.shape },
    );
  },

  default<T>(inner: Schema<T>, defaultValue: T): Schema<T> {
    return makeSchema(
      inner.kind,
      (val, vOpts) => {
        if (val === undefined) {
          return defaultValue && typeof defaultValue === 'object'
            ? Array.isArray(defaultValue)
              ? ([...defaultValue] as unknown as T)
              : ({ ...defaultValue } as T)
            : defaultValue;
        }
        return inner.validate(val, vOpts);
      },
      { optional: true, hasDefault: true, defaultValue, shape: inner.shape },
    );
  },

  union<T extends Schema<any>[]>(schemas: T): Schema<any> {
    return makeSchema('union', (val, vOpts) => {
      for (const sc of schemas) {
        try {
          return sc.validate(val, vOpts);
        } catch {
          // try next branch
        }
      }
      throw new Error('Value does not match any union schema');
    });
  },

  custom<T>(check: (val: unknown) => boolean, name = 'custom'): Schema<T> {
    return makeSchema('custom', (val) => {
      if (!check(val)) {
        throw new Error(`Custom validation failed for ${name}`);
      }
      return val as T;
    });
  },

  any(): Schema<any> {
    return makeSchema('any', (v) => v);
  },

  unknown(): Schema<unknown> {
    return makeSchema('unknown', (v) => v);
  },
};

export function validate<T>(
  schema: Schema<T>,
  value: unknown,
  opts?: { name?: string; mode?: 'throw' | 'warn'; coerce?: boolean },
): T {
  try {
    return schema.validate(value, { coerce: opts?.coerce, path: opts?.name });
  } catch (err) {
    if (opts?.mode === 'warn') {
      warnReporter?.(err instanceof Error ? err.message : String(err));
      return value as T;
    }
    throw err;
  }
}

function extractDefaults(schema: Schema<any>): Record<string, any> {
  const defaults: Record<string, any> = {};
  if (!schema.shape) return defaults;
  for (const [k, field] of Object.entries(schema.shape)) {
    if (field.hasDefault) {
      defaults[k] = field.defaultValue;
    } else if (field.kind === 'object' && field.shape) {
      defaults[k] = extractDefaults(field);
    }
  }
  return defaults;
}

export function defineOptions<T = Record<string, any>>(
  name: string,
  schema: Schema<T>,
): {
  name: string;
  schema: Schema<T>;
  DEFAULTS: Readonly<Record<string, any>>;
  resolve(input?: unknown): T;
} {
  const defaults = Object.freeze(extractDefaults(schema));
  return {
    name,
    schema,
    DEFAULTS: defaults,
    resolve(input: unknown = {}): T {
      return schema.validate(input ?? {}, { path: name });
    },
  };
}

export default {
  s,
  validate,
  defineOptions,
  setSchemaWarnReporter,
};
