# bazi-true-solar-mcp

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-1A1917.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-2E6F40.svg)](package.json)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18.0.0-339933.svg)](package.json)
[![Protocol: MCP + A2A](https://img.shields.io/badge/protocol-MCP%20%2B%20Google%20A2A-1A1917.svg)](https://mywishbywish.com/.well-known/agent.json)
[![Glama MCP](https://img.shields.io/badge/Glama-Listed-4B5563.svg)](https://glama.ai/mcp/servers/buttonsprite/bazi-true-solar-mcp)

> **Stop LLMs from hallucinating Chinese BaZi charts, True Solar Time, and historical Daylight Saving Time.**  
> Zero-dependency open-source astronomical engine for local use + hosted **Google A2A** & **Remote MCP** agent endpoints by **[Wish by Wish (所愿)](https://mywishbywish.com/en)**.

---

## Architecture: Local Open-Source Code + Hosted A2A / Remote MCP

| Layer | Best For | Access |
| :--- | :--- | :--- |
| **Local Open-Source Engine (`src/`)** | Auditing the math, embedding in your own app, or running offline via Node.js / stdio MCP | Zero dependencies · MIT License · `npx -y github:buttonsprite/bazi-true-solar-mcp` |
| **Hosted Google A2A Agent** | External AI agents & multi-agent workflows discovering and delegating BaZi/Oracle tasks over HTTPS | Agent Card: `https://mywishbywish.com/.well-known/agent.json`<br/>JSON-RPC: `https://mywishbywish.com/a2a` |
| **Hosted Remote MCP (HTTP)** | Connecting Claude, Cursor, Dify, or Coze with a single URL—no local Node.js install | `https://mywishbywish.com/mcp` |
| **Account Sync & Master AI (Optional Bearer)** | Automatically saving A2A/MCP profiles, readings & chats into your Wish by Wish account, plus live Master Xuanzhen AI | Generate token at **[mywishbywish.com/en/agents](https://mywishbywish.com/en/agents)** (`Authorization: Bearer wbw_pat_...`) |

---

## Why LLMs Need Deterministic Solar Calibration (Real Example)

Ask a raw LLM for the BaZi chart of someone born **`1990-07-15 13:30` in Chengdu (`104.07°E`, `Asia/Shanghai`)**:

| Check | Raw LLM (Common Hallucination) | `bazi-true-solar-mcp` (Deterministic) |
| :--- | :--- | :--- |
| **China Historical DST (1986–1991)** | Ignored (`0 min`) | **`-60 min`** (automatically detected via IANA rules) |
| **Longitude Offset (`104.07°E` vs `120°E`)** | Ignored or rough guess | **`-63.73 min`** |
| **Equation of Time (July 15)** | Ignored | **`-5.76 min`** |
| **True Solar Time & Shichen** | `13:30` → **未 Wei (Goat)** ❌ | **`11:20` → 午 Wu (Horse)** ✅ |
| **Four Pillars (四柱)** | Frequently wrong Hour/Day pillar ❌ | **`庚午 · 癸未 · 辛巳 · 甲午`** ✅ |

---

## 8 Agent Skills (7 Free Deterministic Tools + Authenticated Master AI)

| Tool / Skill ID | Tier | What It Computes |
| :--- | :--- | :--- |
| `calculate_true_solar_time` | Free · 0 LLM | True Solar Time, `dayOffset`, Shichen (子丑寅卯…), longitude offset, Equation of Time, and historical DST |
| `calculate_bazi_chart` | Free · 0 LLM | Full Four Pillars (or unknown-hour Three Pillars), Ten Gods, Five-Element counts, missing elements & solar calibration |
| `lookup_day_master_compatibility` | Free · 0 LLM | Day Master synastry OR full two-person Four Pillars compatibility (`birthDateA` + `birthDateB`) |
| `analyze_annual_transit` | Free · 0 LLM | Annual BaZi transit (e.g. 2026 Bing-Wu / 2027 Ding-Wei) and Ten God dynamics for any Day Master |
| `lookup_birth_year_pillar` | Free · 0 LLM | Birth year (1900–2100) GanZhi, Five Element, Zodiac animal, NaYin & 2027 Tai Sui status |
| `draw_guanyin_lot` | Free · 0 LLM | Random draw or lookup (`1–100`) of authentic Guanyin Oracle Lots (观音灵签 / Kau Cim) with bilingual poems |
| `prepare_deep_reading_handoff` | Free · Web Handoff | Generates an account-claimable prefilled URL (`?handoff=hf_...`) for paid deep dossiers (`$2.99` / `$3.99`) or Consult |
| `consult_master_xuanzhen` | Hosted · Bearer Auth | Live Master Xuanzhen AI turn using your account quota, saved profiles & 3-scope long-term memory (returns handoff if unauthenticated) |

> **Account Sync**: Pass `Authorization: Bearer wbw_pat_...` (generated at [mywishbywish.com/en/agents](https://mywishbywish.com/en/agents)) on `/a2a` or `/mcp` to automatically record birth profiles, readings, and multi-turn conversations into your Wish by Wish account. Anonymous calls also return a claimable `?handoff=hf_...` link that syncs automatically upon sign-in.

---

## Quick Start

### 1. Google A2A (Agent-to-Agent) — Zero Install

Discover capabilities via the standard Agent Card:
```bash
curl https://mywishbywish.com/.well-known/agent.json
```

Delegate a task to `https://mywishbywish.com/a2a`:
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

### 2. Remote Streamable HTTP MCP — Zero Install

Point any Streamable HTTP MCP client to `https://mywishbywish.com/mcp`:
```bash
curl -X POST https://mywishbywish.com/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"draw_guanyin_lot","arguments":{"lotNumber":1}}}'
```

### 3. Local Stdio MCP (Claude Desktop / Cursor / Windsurf)

Add to `claude_desktop_config.json` or `.cursor/mcp.json`:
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

### 4. Local Node.js Library (Zero Dependencies)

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

## Interactive Web Tools (Wish by Wish)

- **[True Solar Time Calculator (450+ Cities)](https://mywishbywish.com/en/tools/true-solar-time)** | **[真太阳时换算器](https://mywishbywish.com/zh/tools/true-solar-time)**
- **[Free BaZi Four Pillars Chart](https://mywishbywish.com/en/bazi)** | **[免费八字排盘](https://mywishbywish.com/zh/bazi)**
- **[60 JiaZi & 10 Day Masters Almanac](https://mywishbywish.com/en/almanac)** | **[六十甲子与十天干图鉴](https://mywishbywish.com/zh/almanac)**
- **[55 Day Master Compatibility Pairings](https://mywishbywish.com/en/almanac/compatibility)** | **[55 组日主合盘对照](https://mywishbywish.com/zh/almanac/compatibility)**
- **[100 Guanyin Oracle Lots (Kau Cim)](https://mywishbywish.com/en/oracle/lots)** | **[观音百签全解](https://mywishbywish.com/zh/oracle/lots)**

## Tests & License

```bash
npm test
```

MIT © [Wish by Wish](https://mywishbywish.com)
