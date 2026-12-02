# bazi-true-solar-mcp

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md)

零依賴的**真太陽時（True Solar Time）**校準演算法庫與 **Model Context Protocol (MCP)** 服務，專為八字四柱排盤時辰換算、歷史夏令時修正與十天干日主合盤打造。

由現代雙語東方命理平台 **[所願 Wish by Wish](https://mywishbywish.com/zh)** 開源並維護。

---

## 為什麼八字排盤需要校準真太陽時？

民用標準時間通常統一採用單一標準經線（例如東八區統一使用東經 `120°E`），且許多地區在特定年份實施過夏令時／日光節約時間（包含台灣、香港、中國大陸 1986–1991 年，以及歐美澳多地）。若直接以出生地鐘錶時間起盤，而未校正**經度時差**、**均時差（Equation of Time）**與**歷史日光節約時間**，時柱（甚至深夜子時的日柱）極易錯位。

線上體驗完整互動工具：
- **[真太陽時線上換算器（涵蓋全球 450+ 城市）](https://mywishbywish.com/zh/tools/true-solar-time)**
- **[免費真太陽時八字排盤](https://mywishbywish.com/zh/bazi)**
- **[六十甲子與十天干圖鑑](https://mywishbywish.com/zh/almanac)**
- **[55 組十天干日主合盤對照](https://mywishbywish.com/zh/almanac/compatibility)**
- **[觀音百籤全解與線上求籤](https://mywishbywish.com/zh/oracle/lots)**

---

## 快速接入（Claude Desktop / Cursor / Windsurf）

在你的 MCP 設定檔（`claude_desktop_config.json` 或 `.cursor/mcp.json`）中加入：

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

### 內建 MCP 工具
1. `calculate_true_solar_time` — 輸入出生地經度、標準時區偏移、IANA 時區及出生日期時間，回傳校準後的真太陽時、`dayOffset`（跨日偏移）、對應時辰（子丑寅卯…）、經度差、均時差與歷史日光節約時間扣除結果。
2. `lookup_day_master_compatibility` — 輸入雙方日主天干（如 `甲` 與 `己`，或 `jia-wood` 與 `ji-earth`），回傳天干五合／五行生剋關係及中英雙語合盤對照頁連結。

---

## 作為 Node.js 演算法庫呼叫

```bash
npm install github:buttonsprite/bazi-true-solar-mcp
```

```js
import {
  calculateTrueSolarTime,
  lookupDayMasterCompatibility,
} from 'bazi-true-solar-mcp';

const solar = calculateTrueSolarTime({
  longitude: 121.5654,
  utcOffsetHours: 8,
  timezone: 'Asia/Taipei',
  birthDate: '1990-07-15',
  birthTime: '13:30',
});

console.log(solar);

const pair = lookupDayMasterCompatibility('甲', '己');
console.log(pair.relation);
// => 'Five Combination (天干五合)'
```

## 執行測試

```bash
npm test
```

## 開源授權

MIT © [所願 Wish by Wish](https://mywishbywish.com/zh)
