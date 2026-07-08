import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

export interface AssertMcpConfig {
  blocklist?: string[];
  schemaRegistry?: Record<string, object>;
}

export function loadConfig(): AssertMcpConfig {
  const configPath = join(process.cwd(), '.assertmcp.json');
  if (!existsSync(configPath)) return {};
  try {
    return JSON.parse(readFileSync(configPath, 'utf-8')) as AssertMcpConfig;
  } catch {
    return {};
  }
}
