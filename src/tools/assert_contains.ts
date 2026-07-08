interface ContainsResult {
  pass: boolean;
  reason: string;
  details: object;
}

export function assertContains(text: string, required: string[]): ContainsResult {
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
