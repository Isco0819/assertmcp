# AssertMCP

MCP server with three assertion tools for validating AI outputs.

## Tools

| Tool | Purpose |
|---|---|
| `assert_safe` | Detects PII (email, SSN, credit card, phone) and blocklisted terms |
| `assert_schema` | Validates JSON data against a JSON Schema v7 (via ajv) |
| `assert_contains` | Checks that text contains all required phrases |

All tools return `{ pass: boolean, reason: string, details: object }`.

## Install & run

```bash
npm install
npm run build
node dist/index.js          # stdio MCP server
```

### npx (after publish)

```bash
npx assertmcp
```

## MCP client config (Claude Desktop example)

```json
{
  "mcpServers": {
    "assertmcp": {
      "command": "node",
      "args": ["/path/to/assertmcp/dist/index.js"]
    }
  }
}
```

## Optional config file

Create `.assertmcp.json` in the working directory:

```json
{
  "blocklist": ["confidential", "internal only"],
  "schemaRegistry": {
    "UserSchema": {
      "type": "object",
      "properties": { "name": { "type": "string" } },
      "required": ["name"]
    }
  }
}
```

## Tool examples

### assert_safe

```json
{ "text": "Contact john@example.com for details" }
// → { "pass": false, "reason": "blocked: john@example.com", "details": { "type": "pii", "pattern": "email", "match": "john@example.com" } }
```

```json
{ "text": "Hello world", "blocklist": ["confidential"] }
// → { "pass": true, "reason": "no violations found", "details": {} }
```

### assert_schema

```json
{
  "data": { "age": "not a number" },
  "schema": { "type": "object", "properties": { "age": { "type": "integer" } }, "required": ["age"] }
}
// → { "pass": false, "reason": "data/age must be integer", "details": { "errors": [...] } }
```

### assert_contains

```json
{ "text": "This output is safe and compliant.", "required": ["safe", "compliant"] }
// → { "pass": true, "reason": "all phrases present", "details": { "found": ["safe", "compliant"] } }
```

```json
{ "text": "Short reply.", "required": ["disclaimer", "safe"] }
// → { "pass": false, "reason": "missing: disclaimer", "details": { "missing": ["disclaimer", "safe"] } }
```

## Built-in PII patterns

- Email address
- US SSN (`XXX-XX-XXXX`)
- Credit card (16-digit groups)
- US phone number
