# 夢見島五輪琢磨（12/24 主委「幫我把夢見島 用遊戲小組去討論 去完善 琢磨五次」）

分支 `isl-test`（從 `main-test` 切出來），工作目錄 `/home/claude/isl`。正式站的夢見島維持關閉（`ISL_OPEN=false` 不准改）。

## 先讀
- `tools/team/STUDIO.md`（三個角色）、`tools/team/isl/decisions.md`（主委已決定的，不能推翻）、`tools/team/isl/plan.md`、`review-code.md`、`review-qa.md`、`brief.md`
- `HANDOFF.md` 搜尋「夢見島」：11/25～12/8 做過什麼、主委罵過什麼（收集手感、待辦不合邏輯、魚影、溪沒水、石頭…）、12/8 10:20 的評估和之後的 v3
- 程式：`public/index.html` 約 22020–23260 行（搜尋 `ISLE`、`isl_survive`、`MZ_ISL2`、`TOWNX.isl`、`FISHI`、`BUGI`、`islOpen`）。單行很長，用 `python3 /tmp/chk/g.py '字串' 前 後 筆數`（要在 /home/claude/isl 下跑，讀 public/index.html）或 sed -n 加 cut。

## 不能動的規則
- 主委的美術、模型、配色不重做；要新圖新模型就列清單給主委，不自己亂做。
- 不閃爍的燈；玩家看得到的字不寫開發筆記；台灣用字；不花主委的錢；不寫密碼。
- 手機優先（390×844、低階機），不要增加常駐的重運算和記憶體。
- 主委 12/8：「不過冬天、故事做完才開、不用免費」。

## 五輪
每輪：三個角色各提問題 → Claude 決定這輪做哪些 → 實作 → 模擬器實測 → 記在 `round-N.md`。
