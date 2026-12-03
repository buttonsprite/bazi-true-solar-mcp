#!/usr/bin/env node
/**
 * Zero-dependency stdio MCP Server for True Solar Time, BaZi Four Pillars,
 * Day Master Synastry, Annual Transits, Birth Year Pillars, and Guanyin 100 Oracle Lots.
 * Compatible with Claude Desktop, Cursor, Windsurf, and Antigravity.
 */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import readline from 'node:readline';
import {
  calculateTrueSolarTime,
  lookupDayMasterCompatibility,
  calculateBaziChart,
  analyzeAnnualTransit,
  lookupBirthYearPillar,
  drawGuanyinLot,
  prepareDeepReadingHandoff,
} from './bazi.mjs';

export const SERVER_INFO = {
  name: 'bazi-true-solar-mcp',
  version: '2.0.0',
};

export const TOOLS = [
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
    name: 'calculate_bazi_chart',
    description:
      'Calculate a deterministic Chinese BaZi Four Pillars (八字四柱) chart—or Three Pillars if birth time is unknown—including Heavenly Stems, Earthly Branches, Ten Gods, Five Elements counts, and True Solar Time calibration.',
    inputSchema: {
      type: 'object',
      properties: {
        birthDate: {
          type: 'string',
          description: 'Birth date in YYYY-MM-DD format.',
        },
        birthTime: {
          type: 'string',
          description: 'Optional 24-hour HH:MM civil birth time. Omit for unknown-hour Three Pillars mode.',
        },
        longitude: {
          type: 'number',
          description: 'Optional birth city longitude for True Solar Time calibration.',
        },
        utcOffsetHours: {
          type: 'number',
          description: 'Optional standard winter UTC offset in hours.',
        },
        timezone: {
          type: 'string',
          description: 'Optional IANA timezone for historical DST correction.',
        },
      },
      required: ['birthDate'],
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
  {
    name: 'analyze_annual_transit',
    description:
      'Compute the annual BaZi transit (流年运势) GanZhi pillar and Ten God interaction for a given Day Master and target year (e.g. 2026 Bing-Wu or 2027 Ding-Wei).',
    inputSchema: {
      type: 'object',
      properties: {
        dayMaster: {
          type: 'string',
          description: 'Day Master stem (e.g. 甲 or jia-wood).',
        },
        year: {
          type: 'integer',
          description: 'Target Gregorian year (1900–2100, defaults to 2026).',
        },
      },
      required: ['dayMaster'],
    },
  },
  {
    name: 'lookup_birth_year_pillar',
    description:
      'Look up a Chinese birth year GanZhi pillar, Five Element, Zodiac animal, NaYin element, and 2027 Tai Sui status.',
    inputSchema: {
      type: 'object',
      properties: {
        year: {
          type: 'integer',
          description: 'Birth year (1900–2100, e.g. 1995).',
        },
      },
      required: ['year'],
    },
  },
  {
    name: 'draw_guanyin_lot',
    description:
      'Draw a random Guanyin 100 Oracle Lot (观音灵签 / Kau Cim) or look up a specific lot number (1–100) with authentic Chinese poem, fortune grade, and bilingual meaning.',
    inputSchema: {
      type: 'object',
      properties: {
        lotNumber: {
          type: 'integer',
          description: 'Optional lot number from 1 to 100. Omit to draw a random lot.',
        },
      },
    },
  },
  {
    name: 'prepare_deep_reading_handoff',
    description:
      'Generate a prefilled Agent-to-Web handoff URL for paid LLM deep readings ($3.99 Natal & 30-Year Master Volume, $2.99 Twelve Solar-Term Annual Almanac, $3.99 Two-Person Synastry) or Master Xuanzhen AI consultation on mywishbywish.com.',
    inputSchema: {
      type: 'object',
      properties: {
        intent: {
          type: 'string',
          enum: ['bazi_deep', 'bazi_annual', 'compat_deep', 'consult'],
          description: 'Target paid dossier or Master Xuanzhen consultation intent.',
        },
        birthDate: { type: 'string', description: 'Optional birth date (YYYY-MM-DD).' },
        birthTime: { type: 'string', description: 'Optional birth time (HH:MM).' },
        gender: { type: 'string', enum: ['female', 'male'], description: 'Optional gender.' },
        name: { type: 'string', description: 'Optional person name.' },
        question: { type: 'string', description: 'Optional specific question.' },
      },
      required: ['intent'],
    },
  },
];

export function executeTool(toolName, args = {}) {
  switch (toolName) {
    case 'calculate_true_solar_time':
      return calculateTrueSolarTime(args);
    case 'calculate_bazi_chart':
      return calculateBaziChart(args);
    case 'lookup_day_master_compatibility':
      return lookupDayMasterCompatibility(args.dayMasterA, args.dayMasterB);
    case 'analyze_annual_transit':
      return analyzeAnnualTransit(args);
    case 'lookup_birth_year_pillar':
      return lookupBirthYearPillar(args);
    case 'draw_guanyin_lot':
      return drawGuanyinLot(args);
    case 'prepare_deep_reading_handoff':
      return prepareDeepReadingHandoff(args);
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}

export function handleJsonRpc(req) {
  const { id, method, params } = req || {};

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        serverInfo: SERVER_INFO,
        capabilities: { tools: {} },
      },
    };
  }

  if (method === 'notifications/initialized') {
    return null;
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: TOOLS },
    };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};
    try {
      const data = executeTool(toolName, args);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: String(err?.message || err) }],
        },
      };
    }
  }

  if (id !== undefined) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  }
  return null;
}

// Run stdio transport only when invoked directly as a CLI script (handles npx symlinks)
let isDirectRun = false;
if (typeof process !== 'undefined' && process.argv[1]) {
  try {
    isDirectRun = pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url;
  } catch {
    isDirectRun = false;
  }
}

if (isDirectRun) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const response = handleJsonRpc(JSON.parse(trimmed));
      if (response) {
        process.stdout.write(`${JSON.stringify(response)}\n`);
      }
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: `Parse error: ${String(err?.message || err)}` },
        })}\n`
      );
    }
  });
}
