export function assertContains(text, required) {
    const missing = required.filter((phrase) => !text.includes(phrase));
    if (missing.length > 0) {
        return {
            pass: false,
            reason: `missing: ${missing[0]}`,
            details: { missing },
        };
    }
    return { pass: true, reason: 'all phrases present', details: { found: required } };
}
