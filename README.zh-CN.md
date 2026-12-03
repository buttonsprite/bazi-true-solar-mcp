# bazi-true-solar-mcp

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-1A1917.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-2E6F40.svg)](package.json)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18.0.0-339933.svg)](package.json)
[![Protocol: MCP + A2A](https://img.shields.io/badge/protocol-MCP%20%2B%20Google%20A2A-1A1917.svg)](https://mywishbywish.com/.well-known/agent.json)
[![Glama MCP](https://img.shields.io/badge/Glama-Listed-4B5563.svg)](https://glama.ai/mcp/servers/buttonsprite/bazi-true-solar-mcp)

> **治好大模型算八字时瞎编干支、漏掉经度差与 1986–1991 中国历史夏令时的毛病。**  
> **本地可算的真太阳时与历法源码全部 MIT 零依赖开源；同时提供免安装的云端 Google A2A 与 Remote MCP 端点，供任意 AI Agent / 第三方产品直接调用。**  
> 由现代双语东方命理平台 **[所愿 Wish by Wish](https://mywishbywish.com/zh)** 开源并维护。

---

## 两层架构：本地开源源码 + 云端 A2A / Remote MCP

| 层级 | 适用场景 | 接入方式 |
| :--- | :--- | :--- |
| **本地零依赖开源代码（`src/`）** | 真太阳时校准、四柱排盘等本地即可确定性计算的算法，直接开放源码供审计、嵌入项目或离线 stdio MCP 运行 | 零依赖 · MIT 协议 · `npx -y github:buttonsprite/bazi-true-solar-mcp` |
| **云端 Google A2A Agent** | 供外部多 Agent 系统、AI 伴侣/社交/工具产品通过 HTTPS 自动发现并委派排盘、合盘与求签任务 | Agent Card：`https://mywishbywish.com/.well-known/agent.json`<br/>JSON-RPC：`https://mywishbywish.com/a2a` |
| **云端 Remote MCP（HTTP）** | 无需本地装 Node.js，填一个 URL 即可在 Claude / Cursor / Dify / Coze 里直连 | `https://mywishbywish.com/mcp` |
| **账户同步与玄真大师 AI（可选令牌）** | 将外部 Agent 的排盘、灵签与对话自动沉淀到你的所愿账户，并按账户额度直连玄真大师 | 在 **[mywishbywish.com/zh/agents](https://mywishbywish.com/zh/agents)** 生成令牌（`Authorization: Bearer wbw_pat_...`） |

---

## 为什么大模型直接排盘必踩坑？（真实对比）

以 **「1990-07-15 13:30 四川成都（104.07°E）出生」** 为例：

| 校验项 | 裸大模型常见幻觉 | `bazi-true-solar-mcp`（确定性引擎） |
| :--- | :--- | :--- |
| **中国历史夏令时（1986–1991）** | 忽略（`0 分钟`） | **`-60 分钟`**（内置 IANA 历史规则自动识别） |
| **经度时差（104.07°E vs 120°E）** | 忽略或粗略估算 | **`-63.73 分钟`** |
| **当日均时差（Equation of Time）** | 忽略 | **`-5.76 分钟`** |
| **真太阳时与时辰** | `13:30` → **未时** ❌ | **`11:20` → 午时** ✅ |
| **四柱八字** | 时柱/日柱高频错位 ❌ | **`庚午 · 癸未 · 辛巳 · 甲午`** ✅ |

---

## 内置 8 大 Agent 技能（7 项零消耗免费工具 + 账户授权玄真大师 AI）

| 工具 / Skill ID | 权限与成本 | 功能说明 |
| :--- | :--- | :--- |
| `calculate_true_solar_time` | 免费 · 0 消耗 | 真太阳时换算（经度差 + 均时差 + 历史夏令时 + 十二时辰与跨日偏移） |
| `calculate_bazi_chart` | 免费 · 0 消耗 | 完整八字四柱排盘（支持未知时辰三柱模式），返回干支、十神、五行分布与缺行提示 |
| `lookup_day_master_compatibility` | 免费 · 0 消耗 | 双人十天干日主合盘，或传入双方生辰（`birthDateA` + `birthDateB`）做完整双盘合参 |
| `analyze_annual_transit` | 免费 · 0 消耗 | 流年运势速查（如 2026 丙午 / 2027 丁未）与日主十神关系 |
| `lookup_birth_year_pillar` | 免费 · 0 消耗 | 1900–2100 出生年份干支、五行、生肖、纳音与 2027 犯太岁状态 |
| `draw_guanyin_lot` | 免费 · 0 消耗 | 观音百签随机抽签或按签号（1–100）查签诗、吉凶与双语解签核心义 |
| `prepare_deep_reading_handoff` | 免费 · 付费预填 | 生成可认领的预填承接链接（`?handoff=hf_...`），引导至主站付费详批（`$2.99/$3.99`）或问大师 |
| `consult_master_xuanzhen` | 云端 · 令牌授权 | 携带个人令牌直连玄真大师 AI（走账户真实追问额度、命盘与三层记忆；匿名零消耗并返回引导链） |

> **账户自动同步**：在 **[mywishbywish.com/zh/agents](https://mywishbywish.com/zh/agents)** 生成个人 Agent 令牌并在请求头传入 `Authorization: Bearer wbw_pat_...`，外部 Agent 调用的所有命盘档案、灵签与对话都会实时写入你的所愿账户；匿名调用也会返回可认领的 `?handoff=hf_...` 链接，登录后自动归档。

---

## 快速接入

### 1. Google A2A（Agent-to-Agent）—— 免安装直连

拉取标准 Agent Card 自动发现技能：
```bash
curl https://mywishbywish.com/.well-known/agent.json
```

向 `https://mywishbywish.com/a2a` 委派排盘任务：
```bash
curl -X POST https://mywishbywish.com/a2a \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tasks/send",
    "params": {
      "id": "demo-1",
      "message": {
        "role": "user",
        "parts": [
          {
            "type": "data",
            "data": {
              "tool": "calculate_bazi_chart",
              "arguments": {
                "birthDate": "1990-07-15",
                "birthTime": "13:30",
                "longitude": 104.0668,
                "utcOffsetHours": 8,
                "timezone": "Asia/Shanghai"
              }
            }
          }
        ]
      }
    }
  }'
```

### 2. 云端 Remote MCP（Streamable HTTP）—— 免安装直连

```bash
curl -X POST https://mywishbywish.com/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"draw_guanyin_lot","arguments":{"lotNumber":1}}}'
```

### 3. 本地 Stdio MCP（Claude Desktop / Cursor / Windsurf）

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

### 4. 直接引用本地零依赖源码（Node.js）

```bash
npm install github:buttonsprite/bazi-true-solar-mcp
```

```js
import { calculateTrueSolarTime, calculateBaziChart } from 'bazi-true-solar-mcp';

const solar = calculateTrueSolarTime({
  longitude: 104.0668,
  utcOffsetHours: 8,
  timezone: 'Asia/Shanghai',
  birthDate: '1990-07-15',
  birthTime: '13:30',
});
// => { trueSolarTime: '11:20', shichen: { branch: '午', pinyin: 'Wu' }, dstApplied: true, ... }

const chart = calculateBaziChart({ birthDate: '1963-02-17', birthTime: '12:00' });
// => 癸卯 · 甲寅 · 辛卯 · 甲午
```

---

## 在线体验完整交互工具（所愿 Wish by Wish）

- **[真太阳时在线换算器（全球 450+ 城市）](https://mywishbywish.com/zh/tools/true-solar-time)**
- **[免费真太阳时八字排盘](https://mywishbywish.com/zh/bazi)**
- **[六十甲子与十天干图鉴](https://mywishbywish.com/zh/almanac)**
- **[55 组十天干日主合盘对照](https://mywishbywish.com/zh/almanac/compatibility)**
- **[观音百签全解与线上求签](https://mywishbywish.com/zh/oracle/lots)**

## 运行测试与开源协议

```bash
npm test
```

MIT © [所愿 Wish by Wish](https://mywishbywish.com/zh)
