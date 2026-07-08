import { createRequire } from 'module';
// ajv@8 ships CJS; createRequire bridges the CJS/ESM gap
const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const AjvCtor = require('ajv').default ?? require('ajv');
const ajv = new AjvCtor({ allErrors: true });
const registered = new Set();
export function assertSchema(data, schema, schemaRegistry = {}) {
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
