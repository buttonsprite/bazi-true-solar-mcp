# bazi-true-solar-mcp

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

Zero-dependency **True Solar Time (真太阳时)** calibration library and **Model Context Protocol (MCP)** server for Chinese BaZi Four Pillars (八字排盘) and Day Master compatibility.

Built and maintained by **[Wish by Wish (所愿)](https://mywishbywish.com)** — a modern bilingual Eastern metaphysics platform.

---

## Why True Solar Time Matters

Standard time zones use a single reference meridian (e.g. `120°E` across all of China), and many regions observe historical Daylight Saving Time (including mainland China 1986–1991, US, Europe, and Australia). Without calibrating city longitude, the astronomical **Equation of Time**, and historical DST, BaZi Hour Pillars (and late-night Day Pillars) frequently shift into the wrong 2-hour Shichen (时辰).

Try the interactive web tools online:
- **[True Solar Time Calculator (450+ Cities)](https://mywishbywish.com/en/tools/true-solar-time)** | **[真太阳时换算器](https://mywishbywish.com/zh/tools/true-solar-time)**
- **[Free BaZi Four Pillars Chart](https://mywishbywish.com/en/bazi)** | **[免费八字排盘](https://mywishbywish.com/zh/bazi)**
- **[60 JiaZi Day Pillars & 10 Day Masters Almanac](https://mywishbywish.com/en/almanac)** | **[六十甲子与十天干图鉴](https://mywishbywish.com/zh/almanac)**
- **[55 Day Master Compatibility Pairings](https://mywishbywish.com/en/almanac/compatibility)** | **[55 组日主合盘对照](https://mywishbywish.com/zh/almanac/compatibility)**
- **[100 Guanyin Oracle Lots (Kau Cim)](https://mywishbywish.com/en/oracle/lots)** | **[观音百签全解](https://mywishbywish.com/zh/oracle/lots)**

---

## Quick Start (MCP Server for Claude Desktop / Cursor / Windsurf)

Add this to your MCP configuration (`claude_desktop_config.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "bazi-true-solar": {
      "command": "npx",
      "args": ["-y", "github:buttonsprite/bazi-true-solar-mcp"]
    }
  }
}
```

### Exposed MCP Tools
1. `calculate_true_solar_time` — Returns calibrated True Solar Time, `dayOffset`, Chinese Shichen (子丑寅卯…), longitude offset, Equation of Time, and historical DST correction.
2. `lookup_day_master_compatibility` — Evaluates Heavenly Stem Five Combinations (天干五合) & Five-Element dynamics between any two Day Masters, with canonical bilingual reference URLs.

---

## Programmatic JavaScript / Node.js Usage

```bash
npm install github:buttonsprite/bazi-true-solar-mcp
```

```js
import {
  calculateTrueSolarTime,
  lookupDayMasterCompatibility,
} from 'bazi-true-solar-mcp';

const solar = calculateTrueSolarTime({
  longitude: 104.0668,
  utcOffsetHours: 8,
  timezone: 'Asia/Shanghai',
  birthDate: '1990-07-15', // China historical DST!
  birthTime: '13:30',
});

console.log(solar);
// => { trueSolarTime: '11:20', shichen: { branch: '午', pinyin: 'Wu', ... }, dstApplied: true, ... }

const pair = lookupDayMasterCompatibility('甲', '己');
console.log(pair.relation);
// => 'Five Combination (天干五合)'
```

## Development & Tests

```bash
npm test
```

## License

MIT © [Wish by Wish](https://mywishbywish.com)
