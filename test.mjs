import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calculateTrueSolarTime,
  lookupDayMasterCompatibility,
  calculateBaziChart,
  analyzeAnnualTransit,
  lookupBirthYearPillar,
  drawGuanyinLot,
  prepareDeepReadingHandoff,
} from './src/bazi.mjs';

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

test('calculateBaziChart matches verified Four Pillars reference charts', () => {
  const cases = [
    { birthDate: '1963-02-17', birthTime: '12:00', expected: ['癸卯', '甲寅', '辛卯', '甲午'] },
    { birthDate: '1989-12-13', birthTime: '08:00', expected: ['己巳', '丙子', '丁未', '甲辰'] },
    { birthDate: '2026-06-21', birthTime: '12:00', expected: ['丙午', '甲午', '丙寅', '甲午'] },
    { birthDate: '2000-01-01', birthTime: '12:00', expected: ['己卯', '丙子', '戊午', '戊午'] },
    { birthDate: '1990-07-15', birthTime: '11:00', expected: ['庚午', '癸未', '辛巳', '甲午'] },
  ];
  for (const c of cases) {
    const res = calculateBaziChart({ birthDate: c.birthDate, birthTime: c.birthTime });
    assert.deepEqual(
      [
        res.pillars.year.ganZhi,
        res.pillars.month.ganZhi,
        res.pillars.day.ganZhi,
        res.pillars.hour.ganZhi,
      ],
      c.expected,
      `Mismatch for ${c.birthDate} ${c.birthTime}`
    );
  }
});

test('calculateBaziChart supports unknown birth time three-pillars mode', () => {
  const res = calculateBaziChart({ birthDate: '1995-05-12' });
  assert.equal(res.mode, 'three_pillars_unknown_hour');
  assert.equal(res.pillars.hour, null);
  assert.equal(res.pillars.year.ganZhi, '乙亥');
});

test('lookupDayMasterCompatibility detects Jia-Ji Five Combination', () => {
  const res = lookupDayMasterCompatibility('甲', '己');
  assert.equal(res.canonicalSlug, 'jia-wood-and-ji-earth');
  assert.match(res.relation, /Five Combination/);
  assert.match(res.guideUrlEn, /mywishbywish\.com\/en\/almanac\/compatibility\/jia-wood-and-ji-earth/);
});

test('analyzeAnnualTransit computes 2026 Bing-Wu and 2027 Ding-Wei transits', () => {
  const r2026 = analyzeAnnualTransit({ dayMaster: 'jia-wood', year: 2026 });
  assert.equal(r2026.annualPillar.ganZhi, '丙午');
  assert.equal(r2026.annualTenGod.code, 'shi_shen');
  assert.match(r2026.canonicalUrls.annualGuideEn, /2026-bing-wu\/jia-wood/);

  const r2027 = analyzeAnnualTransit({ dayMaster: '癸', year: 2027 });
  assert.equal(r2027.annualPillar.ganZhi, '丁未');
  assert.equal(r2027.annualTenGod.code, 'pian_cai');
});

test('lookupBirthYearPillar resolves 1995 Wood Pig and 2027 Tai Sui', () => {
  const r1995 = lookupBirthYearPillar({ year: 1995 });
  assert.equal(r1995.ganZhi, '乙亥');
  assert.equal(r1995.animalEn, 'Pig');
  assert.match(r1995.canonicalUrls.birthYearGuideEn, /1995-wood-pig/);

  const r1991 = lookupBirthYearPillar({ year: 1991 });
  assert.equal(r1991.ganZhi, '辛未');
  assert.match(r1991.taiSui2027.statusZh, /值太岁/);
});

test('drawGuanyinLot supports lookup and random draw', () => {
  const lot1 = drawGuanyinLot({ lotNumber: 1 });
  assert.equal(lot1.lotNumber, 1);
  assert.equal(lot1.drawMode, 'lookup');
  assert.ok(lot1.poemZh.length > 5);
  assert.match(lot1.canonicalUrls.lotDetailEn, /oracle\/lot\/1$/);

  const randomLot = drawGuanyinLot();
  assert.equal(randomLot.drawMode, 'random_draw');
  assert.ok(randomLot.lotNumber >= 1 && randomLot.lotNumber <= 100);
});

test('prepareDeepReadingHandoff returns prefilled bilingual handoff URLs', () => {
  const handoff = prepareDeepReadingHandoff({
    intent: 'bazi_deep',
    birthDate: '1990-07-15',
    birthTime: '13:30',
    question: 'Career rhythm',
  });
  assert.equal(handoff.productCode, 'bazi_deep');
  assert.equal(handoff.priceUsd, 3.99);
  assert.equal(handoff.requiresWebCheckout, true);
  assert.match(handoff.prefilledUrlEn, /birthDate=1990-07-15/);
  assert.match(handoff.prefilledUrlEn, /utm_source=mcp/);
});

test('MCP stdio server responds to initialize, tools/list (7 tools), and tools/call', async () => {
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
        name: 'calculate_bazi_chart',
        arguments: {
          birthDate: '1963-02-17',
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
  assert.equal(responses[1].result.tools.length, 7);
  const parsed = JSON.parse(responses[2].result.content[0].text);
  assert.equal(parsed.pillars.day.ganZhi, '辛卯');
});
