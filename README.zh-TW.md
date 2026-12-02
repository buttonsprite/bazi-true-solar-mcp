# bazi-true-solar-mcp

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

零依賴的**真太陽時（True Solar Time）**、**八字四柱排盤**、**十天干合盤**、**流年運勢**與**觀音百籤**開源演算法庫，內建 **MCP** 與 **A2A（Agent-to-Agent）** 協議支援。

由現代雙語東方命理平台 **[所願 Wish by Wish](https://mywishbywish.com/zh)** 開源並維護。

---

## 為什麼需要確定性真太陽時與排盤引擎？

大型語言模型直接推算干支曆法、節氣換月、經度時差與歷史日光節約時間時極易產生幻覺。本倉庫提供 **100% 確定性、零外部依賴**的排盤與校準工具，供 Claude、Cursor、Windsurf 及各類 AI Agent 直接呼叫。

線上體驗完整互動產品：
- **[真太陽時線上換算器（涵蓋全球 450+ 城市）](https://mywishbywish.com/zh/tools/true-solar-time)**
- **[免費真太陽時八字排盤](https://mywishbywish.com/zh/bazi)**
- **[六十甲子與十天干圖鑑](https://mywishbywish.com/zh/almanac)**
- **[55 組十天干日主合盤對照](https://mywishbywish.com/zh/almanac/compatibility)**
- **[觀音百籤全解與線上求籤](https://mywishbywish.com/zh/oracle/lots)**

---

## 內建 6 大 MCP 工具

1. **`calculate_true_solar_time`** — 真太陽時校準（經度差 + 均時差 + 歷史日光節約時間 + 十二時辰與跨日偏移）。
2. **`calculate_bazi_chart`** — 完整八字四柱排盤（支援未知時辰三柱模式），回傳四柱干支、十神、五行分佈、缺行提示與真太陽時校準結果。
3. **`lookup_day_master_compatibility`** — 雙人日主合盤關係查詢（天干五合／五行生剋 + 雙語指南連結）。
4. **`analyze_annual_transit`** — 流年運勢速查（如 2026 丙午／2027 丁未），計算當年干支與日主的十神關係。
5. **`lookup_birth_year_pillar`** — 出生年份干支、五行、生肖、納音與 2027 年犯太歲狀態速查。
6. **`draw_guanyin_lot`** — 觀音百籤隨機抽籤或按籤號（1–100）查籤詩、吉凶與雙語核心解義。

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

## 方式二：免安裝雲端 Remote MCP & A2A（供第三方產品／Agent 直接呼叫）

無需本地安裝 Node.js，任何外部 Agent 或應用程式均可透過 HTTPS 直接發現並呼叫所願的確定性引擎：

- **Remote Streamable HTTP MCP**：`https://mywishbywish.com/api/mcp`
- **Google A2A Agent Card**：`https://mywishbywish.com/.well-known/agent.json`
- **Google A2A JSON-RPC 端點**：`https://mywishbywish.com/api/a2a`

---

## 執行測試

```bash
npm test
```

## 開源授權

MIT © [所願 Wish by Wish](https://mywishbywish.com/zh)
