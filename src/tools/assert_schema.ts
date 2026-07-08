import { createRequire } from 'module';
// ajv@8 ships CJS; createRequire bridges the CJS/ESM gap
const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const AjvCtor: any = (require('ajv') as any).default ?? require('ajv');

interface AjvInstance {
  compile(schema: object): ((data: unknown) => boolean) & { errors?: unknown[] };
  addSchema(schema: object, id: string): void;
  errorsText(errors?: unknown): string;
}

const ajv: AjvInstance = new AjvCtor({ allErrors: true }) as AjvInstance;

const registered = new Set<string>();

interface SchemaResult {
  pass: boolean;
  reason: string;
  details: object;
}

export function assertSchema(
  data: unknown,
  schema: object,
  schemaRegistry: Record<string, object> = {},
): SchemaResult {
  for (const [id, s] of Object.entries(schemaRegistry)) {
    if (!registered.has(id)) {
      ajv.addSchema(s, id);
      registered.add(id);
    }
  }

  const validate = ajv.compile(schema);
  const valid = validate(data);

  if (!valid) {
    return {
      pass: false,
      reason: ajv.errorsText(validate.errors),
      details: { errors: validate.errors ?? [] },
    };
  }

  return { pass: true, reason: 'schema valid', details: {} };
}
