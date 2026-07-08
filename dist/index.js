#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { loadConfig } from './config.js';
import { assertSafe } from './tools/assert_safe.js';
import { assertSchema } from './tools/assert_schema.js';
import { assertContains } from './tools/assert_contains.js';
const config = loadConfig();
const server = new Server({ name: 'assertmcp', version: '0.1.0' }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
        {
            name: 'assert_safe',
            description: 'Check text for PII patterns and blocklisted terms',
            inputSchema: {
                type: 'object',
                properties: {
                    text: { type: 'string', description: 'Text to check' },
                    blocklist: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'Additional terms to block (merged with config blocklist)',
                    },
                },
                required: ['text'],
            },
        },
        {
            name: 'assert_schema',
            description: 'Validate data against a JSON Schema v7 using ajv',
            inputSchema: {
                type: 'object',
                properties: {
                    data: { description: 'Data to validate (any JSON value)' },
                    schema: { type: 'object', description: 'JSON Schema v7 object' },
                },
                required: ['data', 'schema'],
            },
        },
        {
            name: 'assert_contains',
            description: 'Assert that text contains all required phrases',
            inputSchema: {
                type: 'object',
                properties: {
                    text: { type: 'string', description: 'Text to search in' },
                    required: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'Phrases that must all appear in text',
                    },
                },
                required: ['text', 'required'],
            },
        },
    ],
}));
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args = {} } = request.params;
    let result;
    if (name === 'assert_safe') {
        const { text, blocklist = [] } = args;
        result = assertSafe(text, [...(config.blocklist ?? []), ...blocklist]);
    }
    else if (name === 'assert_schema') {
        const { data, schema } = args;
        result = assertSchema(data, schema, config.schemaRegistry ?? {});
    }
    else if (name === 'assert_contains') {
        const { text, required } = args;
        result = assertContains(text, required);
    }
    else {
        throw new Error(`Unknown tool: ${name}`);
    }
    return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
});
const transport = new StdioServerTransport();
await server.connect(transport);
