interface SafeResult {
  pass: boolean;
  reason: string;
  details: object;
}

const PII_PATTERNS: { name: string; pattern: RegExp }[] = [
  { name: 'email',       pattern: /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/ },
  { name: 'ssn',         pattern: /\b\d{3}-\d{2}-\d{4}\b/ },
  { name: 'credit_card', pattern: /\b(?:\d{4}[- ]?){3}\d{4}\b/ },
  { name: 'phone_us',    pattern: /\b(?:\+1[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}\b/ },
];

export function assertSafe(text: string, blocklist: string[] = []): SafeResult {
  for (const { name, pattern } of PII_PATTERNS) {
    const m = text.match(pattern);
    if (m) {
      return {
        pass: false,
        reason: `blocked: ${m[0]}`,
        details: { type: 'pii', pattern: name, match: m[0] },
      };
    }
  }

  for (const term of blocklist) {
    if (text.includes(term)) {
      return {
        pass: false,
        reason: `blocked: ${term}`,
        details: { type: 'blocklist', match: term },
      };
    }
  }

  return { pass: true, reason: 'no violations found', details: {} };
}
