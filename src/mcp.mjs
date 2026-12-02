#!/usr/bin/env node
/**
 * Minimal zero-dependency stdio MCP Server for True Solar Time & BaZi Synastry.
 * Compatible with Claude Desktop, Cursor, Windsurf, and Antigravity.
 */
import readline from 'node:readline';
import {
  calculateTrueSolarTime,
  lookupDayMasterCompatibility,
} from './solar.mjs';

const SERVER_INFO = {
  name: 'bazi-true-solar-mcp',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'calculate_true_solar_time',
    description:
      'Convert civil birth clock time into astronomical True Solar Time (真太阳时) and BaZi Hour Branch (Shichen), accounting for city longitude, Equation of Time, and historical DST.',
    inputSchema: {
      type: 'object',
      properties: {
        longitude: {
          type: 'number',
          description: 'Birth city longitude in decimal degrees (East positive, West negative, e.g. 104.07 for Chengdu, -74.01 for New York).',
        },
        utcOffsetHours: {
          type: 'number',
          description: 'Standard winter UTC offset in hours (e.g. 8 for China, -5 for New York).',
        },
        timezone: {
          type: 'string',
          description: 'Optional IANA timezone (e.g. Asia/Shanghai, America/New_York) for automatic historical DST calibration.',
        },
        birthDate: {
          type: 'string',
          description: 'Birth date in YYYY-MM-DD format.',
        },
        birthTime: {
          type: 'string',
          description: 'Civil clock birth time in 24-hour HH:MM format.',
        },
      },
      required: ['longitude', 'utcOffsetHours', 'birthDate', 'birthTime'],
    },
  },
  {
    name: 'lookup_day_master_compatibility',
    description:
      'Analyze the Five-Element & Heavenly Stem relationship between two BaZi Day Masters (e.g. jia-wood and ji-earth) and return canonical bilingual synastry guide URLs.',
    inputSchema: {
      type: 'object',
      properties: {
        dayMasterA: {
          type: 'string',
          description: 'First Day Master stem (e.g. 甲 or jia-wood).',
        },
        dayMasterB: {
          type: 'string',
          description: 'Second Day Master stem (e.g. 己 or ji-earth).',
        },
      },
      required: ['dayMasterA', 'dayMasterB'],
    },
  },
];

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function handleRequest(req) {
  const { id, method, params } = req;

  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        serverInfo: SERVER_INFO,
        capabilities: { tools: {} },
      },
    });
  }

  if (method === 'notifications/initialized') {
    return;
  }

  if (method === 'tools/list') {
    return send({
      jsonrpc: '2.0',
      id,
      result: { tools: TOOLS },
    });
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};
    try {
      let data;
      if (toolName === 'calculate_true_solar_time') {
        data = calculateTrueSolarTime(args);
      } else if (toolName === 'lookup_day_master_compatibility') {
        data = lookupDayMasterCompatibility(args.dayMasterA, args.dayMasterB);
      } else {
        throw new Error(`Unknown tool: ${toolName}`);
      }
      return send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        },
      });
    } catch (err) {
      return send({
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: String(err?.message || err) }],
        },
      });
    }
  }

  if (id !== undefined) {
    send({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handleRequest(JSON.parse(trimmed));
  } catch (err) {
    send({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: `Parse error: ${String(err?.message || err)}` },
    });
  }
});
