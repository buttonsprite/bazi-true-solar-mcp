import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calculateTrueSolarTime,
  lookupDayMasterCompatibility,
} from './src/solar.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('calculateTrueSolarTime calibrates Chengdu longitude & 1990 China DST', () => {
  const res = calculateTrueSolarTime({
    longitude: 104.0668,
    utcOffsetHours: 8,
    timezone: 'Asia/Shanghai',
    birthDate: '1990-07-15',
    birthTime: '13:30',
  });
  assert.equal(res.standardMeridian, 120);
  assert.equal(res.dstApplied, true);
  assert.equal(res.dstOffsetMinutes, -60);
  assert.equal(res.shichen.branch, '午');
  assert.match(res.trueSolarTime, /^11:\d{2}$/);
});

test('lookupDayMasterCompatibility detects Jia-Ji Five Combination', () => {
  const res = lookupDayMasterCompatibility('甲', '己');
  assert.equal(res.canonicalSlug, 'jia-wood-and-ji-earth');
  assert.match(res.relation, /Five Combination/);
  assert.match(res.guideUrlEn, /mywishbywish\.com\/en\/almanac\/compatibility\/jia-wood-and-ji-earth/);
});

test('MCP stdio server responds to initialize, tools/list, and tools/call', async () => {
  const child = spawn(process.execPath, [path.join(__dirname, 'src/mcp.mjs')], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const responses = [];
  let buffer = '';
  child.stdout.on('data', (chunk) => {
    buffer += chunk.toString('utf8');
    let nl;
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (line) responses.push(JSON.parse(line));
    }
  });

  const requests = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'calculate_true_solar_time',
        arguments: {
          longitude: 116.4074,
          utcOffsetHours: 8,
          timezone: 'Asia/Shanghai',
          birthDate: '2026-06-21',
          birthTime: '12:00',
        },
      },
    },
  ];

  for (const req of requests) {
    child.stdin.write(`${JSON.stringify(req)}\n`);
  }
  child.stdin.end();

  await new Promise((resolve) => child.on('close', resolve));

  assert.equal(responses.length, 3);
  assert.equal(responses[0].result.serverInfo.name, 'bazi-true-solar-mcp');
  assert.equal(responses[1].result.tools.length, 2);
  const parsed = JSON.parse(responses[2].result.content[0].text);
  assert.equal(parsed.shichen.branch, '午');
});
