# bazi-true-solar-mcp

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

零依赖的**真太阳时（True Solar Time）**、**八字四柱排盘**、**十天干合盘**、**流年运势**与**观音百签**开源算法库，内置 **MCP** 与 **A2A（Agent-to-Agent）** 协议支持。

由现代双语东方命理平台 **[所愿 Wish by Wish](https://mywishbywish.com/zh)** 开源并维护。

---

## 为什么需要确定性真太阳时与排盘引擎？

大语言模型在直接推算干支历法、节气换月、经度时差与历史夏令时（如中国大陆 1986–1991 年）时极易产生幻觉。本仓库提供 **100% 确定性、零外部依赖**的排盘与校准工具，供 Claude、Cursor、Windsurf 及各类 AI Agent 直接调用。

在线体验完整交互产品：
- **[真太阳时在线换算器（覆盖全球 450+ 城市）](https://mywishbywish.com/zh/tools/true-solar-time)**
- **[免费真太阳时八字排盘](https://mywishbywish.com/zh/bazi)**
- **[六十甲子与十天干图鉴](https://mywishbywish.com/zh/almanac)**
- **[55 组十天干日主合盘对照](https://mywishbywish.com/zh/almanac/compatibility)**
- **[观音百签全解与线上求签](https://mywishbywish.com/zh/oracle/lots)**

---

## 内置 6 大 MCP 工具

1. **`calculate_true_solar_time`** — 真太阳时校准（经度差 + 均时差 + 历史夏令时 + 十二时辰与跨日偏移）。
2. **`calculate_bazi_chart`** — 完整八字四柱排盘（支持未知时辰三柱模式），返回四柱干支、十神、五行分布、缺行提示与真太阳时校准结果。
3. **`lookup_day_master_compatibility`** — 双人日主合盘关系查询（天干五合 / 五行生克 + 双语指南链接）。
4. **`analyze_annual_transit`** — 流年运势速查（如 2026 丙午 / 2027 丁未），计算当年干支与日主的十神关系。
5. **`lookup_birth_year_pillar`** — 出生年份干支、五行、生肖、纳音与 2027 年犯太岁状态速查。
6. **`draw_guanyin_lot`** — 观音百签随机抽签或按签号（1–100）查签诗、吉凶与双语解签核心义。

---

## 方式一：本地 Stdio MCP（Claude Desktop / Cursor / Windsurf）

在 `claude_desktop_config.json` 或 `.cursor/mcp.json` 中加入：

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

## 方式二：免安装云端 Remote MCP & A2A（供第三方产品 / Agent 直接调用）

无需本地安装 Node.js，任何外部 Agent 或应用均可通过 HTTPS 直接发现并调用所愿的确定性引擎：

- **Remote Streamable HTTP MCP**：`https://mywishbywish.com/api/mcp`
- **Google A2A Agent Card**：`https://mywishbywish.com/.well-known/agent.json`
- **Google A2A JSON-RPC 端点**：`https://mywishbywish.com/api/a2a`

示例调用：
```bash
curl -X POST https://mywishbywish.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"calculate_bazi_chart","arguments":{"birthDate":"1963-02-17","birthTime":"12:00"}}}'
```

---

## 作为 Node.js 算法库调用

```bash
npm install github:buttonsprite/bazi-true-solar-mcp
```

```js
import {
  calculateBaziChart,
  analyzeAnnualTransit,
  drawGuanyinLot,
} from 'bazi-true-solar-mcp';

const chart = calculateBaziChart({
  birthDate: '1990-07-15',
  birthTime: '13:30',
  longitude: 104.0668,
  utcOffsetHours: 8,
  timezone: 'Asia/Shanghai',
});
console.log(chart.pillars.day.ganZhi, chart.pillars.hour.ganZhi);

const lot = drawGuanyinLot({ lotNumber: 1 });
console.log(lot.titleZh, lot.gradeZh);
```

## 运行测试

```bash
npm test
```

## 开源协议

MIT © [所愿 Wish by Wish](https://mywishbywish.com/zh)
