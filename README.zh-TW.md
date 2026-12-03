# bazi-true-solar-mcp

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-1A1917.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-2E6F40.svg)](package.json)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18.0.0-339933.svg)](package.json)
[![Protocol: MCP + A2A](https://img.shields.io/badge/protocol-MCP%20%2B%20Google%20A2A-1A1917.svg)](https://mywishbywish.com/.well-known/agent.json)
[![Glama MCP](https://img.shields.io/badge/Glama-Listed-4B5563.svg)](https://glama.ai/mcp/servers/buttonsprite/bazi-true-solar-mcp)

> **解決大型語言模型排八字時亂算干支、忽略經度差與歷史日光節約時間（夏令時）的問題。**  
> **本地可算的真太陽時與曆法原始碼全面 MIT 零依賴開源；同時提供免安裝的雲端 Google A2A 與 Remote MCP 端點，供外部 AI Agent 與第三方產品直接呼叫。**  
> 由現代雙語東方命理平台 **[所願 Wish by Wish](https://mywishbywish.com/zh-hant)** 開源並維護。

---

## 兩層架構：本地開源演算法 + 雲端 A2A / Remote MCP

| 層級 | 適用場景 | 接入方式 |
| :--- | :--- | :--- |
| **本地零依賴開源原始碼（`src/`）** | 真太陽時校準、八字四柱等本地即可確定性計算的演算法，開放原始碼供審計、嵌入專案或離線 stdio MCP 執行 | 零依賴 · MIT 授權 · `npx -y github:buttonsprite/bazi-true-solar-mcp` |
| **雲端 Google A2A Agent** | 供外部多 Agent 系統與第三方產品透過 HTTPS 自動發現並委派排盤、合盤與求籤任務 | Agent Card：`https://mywishbywish.com/.well-known/agent.json`<br/>JSON-RPC：`https://mywishbywish.com/a2a` |
| **雲端 Remote MCP（HTTP）** | 無需本地安裝 Node.js，填入 URL 即可在 Claude / Cursor / Dify / Coze 直接連線 | `https://mywishbywish.com/mcp` |

---

## 為什麼需要確定性真太陽時校準？（實測對比）

以 **「1990-07-15 13:30 成都（104.07°E）出生」** 為例：

| 校驗項目 | 裸大模型常見幻覺 | `bazi-true-solar-mcp`（確定性引擎） |
| :--- | :--- | :--- |
| **歷史日光節約時間（夏令時）** | 忽略（`0 分鐘`） | **`-60 分鐘`**（內建 IANA 歷史規則自動辨識） |
| **經度時差（104.07°E vs 120°E）** | 忽略或粗略估算 | **`-63.73 分鐘`** |
| **當日均時差（Equation of Time）** | 忽略 | **`-5.76 分鐘`** |
| **真太陽時與時辰** | `13:30` → **未時** ❌ | **`11:20` → 午時** ✅ |
| **四柱八字** | 時柱／日柱高頻錯位 ❌ | **`庚午 · 癸未 · 辛巳 · 甲午`** ✅ |

---

## 內建 8 大 Agent 技能（7 項零消耗免費工具 + 帳戶授權玄真大師 AI）

1. **`calculate_true_solar_time`** — 真太陽時校準（經度差 + 均時差 + 歷史日光節約時間 + 十二時辰）。
2. **`calculate_bazi_chart`** — 完整八字四柱排盤（支援未知時辰三柱模式）、十神、五行分佈與缺行提示。
3. **`lookup_day_master_compatibility`** — 雙人十天干日主合盤或雙人生辰完整合參。
4. **`analyze_annual_transit`** — 流年運勢速查（2026 丙午／2027 丁未）與日主十神關係。
5. **`lookup_birth_year_pillar`** — 出生年份干支、五行、生肖、納音與 2027 犯太歲狀態。
6. **`draw_guanyin_lot`** — 觀音百籤隨機抽籤或按籤號（1–100）查籤詩與雙語核心解義。
7. **`prepare_deep_reading_handoff`** — 生成預填承接連結（`?handoff=hf_...`），導流至主站付費詳批（`$2.99/$3.99`）或問大師，登入後自動歸檔。
8. **`consult_master_xuanzhen`**（雲端令牌授權）— 攜帶個人令牌直連玄真大師 AI（使用帳戶真實額度與三層記憶；匿名零消耗並回傳導引連結）。

> **帳戶自動同步**：前往 **[mywishbywish.com/zh-hant/agents](https://mywishbywish.com/zh-hant/agents)** 生成個人 Agent 令牌（`Authorization: Bearer wbw_pat_...`），外部 Agent 呼叫的命盤、靈籤與對話都會自動寫入你的所願帳戶。

---

## 快速接入

- **Google A2A Agent Card**：`https://mywishbywish.com/.well-known/agent.json`
- **Google A2A JSON-RPC**：`https://mywishbywish.com/a2a`
- **Remote Streamable HTTP MCP**：`https://mywishbywish.com/mcp`
- **本地 Stdio MCP**（`claude_desktop_config.json` / `.cursor/mcp.json`）：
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

## 線上體驗完整互動工具

- **[真太陽時線上換算器（450+ 城市）](https://mywishbywish.com/zh-hant/tools/true-solar-time)**
- **[免費真太陽時八字排盤](https://mywishbywish.com/zh-hant/bazi)**
- **[六十甲子與十天干圖鑑](https://mywishbywish.com/zh-hant/almanac)**
- **[觀音百籤全解與線上求籤](https://mywishbywish.com/zh-hant/oracle/lots)**

## 執行測試與開源授權

```bash
npm test
```

MIT © [所願 Wish by Wish](https://mywishbywish.com/zh-hant)
