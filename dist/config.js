import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
export function loadConfig() {
    const configPath = join(process.cwd(), '.assertmcp.json');
    if (!existsSync(configPath))
        return {};
    try {
        return JSON.parse(readFileSync(configPath, 'utf-8'));
    }
    catch {
        return {};
    }
}
