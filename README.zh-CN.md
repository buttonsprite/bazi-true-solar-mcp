# bazi-true-solar-mcp

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

零依赖的**真太阳时（True Solar Time）**校准算法库与 **Model Context Protocol (MCP)** 服务，专为八字四柱排盘时辰校准与十天干日主合盘打造。

由现代双语东方命理平台 **[所愿 Wish by Wish](https://mywishbywish.com/zh)** 开源并维护。

---

## 为什么八字排盘需要校准真太阳时？

民用标准时间通常统一采用某一条标准经线（例如中国全境统一使用东经 `120°E`），且许多地区在特定年份实行过夏令时（包括中国大陆 1986–1991 年，以及欧美澳多地）。如果直接用出生地钟表时间起盘而不校正**经度时差**、**均时差（Equation of Time）**与**历史夏令时**，时柱（甚至深夜子时的日柱）极易错位。

在线体验完整交互工具：
- **[真太阳时在线换算器（覆盖全球 450+ 城市）](https://mywishbywish.com/zh/tools/true-solar-time)**
- **[免费真太阳时八字排盘](https://mywishbywish.com/zh/bazi)**
- **[六十甲子与十天干图鉴](https://mywishbywish.com/zh/almanac)**
- **[55 组十天干日主合盘对照](https://mywishbywish.com/zh/almanac/compatibility)**
- **[观音百签全解与线上求签](https://mywishbywish.com/zh/oracle/lots)**

---

## 快速接入（Claude Desktop / Cursor / Windsurf）

在你的 MCP 配置文件（`claude_desktop_config.json` 或 `.cursor/mcp.json`）中加入：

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

### 内置 MCP 工具
1. `calculate_true_solar_time` — 输入出生地经度、标准时区偏移、IANA 时区及出生日期时间，返回校准后的真太阳时、`dayOffset`（跨日偏移）、对应时辰（子丑寅卯…）、经度差、均时差与历史夏令时扣除情况。
2. `lookup_day_master_compatibility` — 输入双方日主天干（如 `甲` 与 `己`，或 `jia-wood` 与 `ji-earth`），返回天干五合 / 五行生克关系及中英双语合盘对照页链接。

---

## 作为 Node.js 算法库调用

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
  birthDate: '1990-07-15', // 自动识别中国历史夏令时
  birthTime: '13:30',
});

console.log(solar);
// => { trueSolarTime: '11:20', shichen: { branch: '午', pinyin: 'Wu', ... }, dstApplied: true, ... }

const pair = lookupDayMasterCompatibility('甲', '己');
console.log(pair.relation);
// => 'Five Combination (天干五合)'
```

## 运行测试

```bash
npm test
```

## 开源协议

MIT © [所愿 Wish by Wish](https://mywishbywish.com/zh)
