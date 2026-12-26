# 雲端天后宮・拾光衣閣｜12 套主委典藏

每套的頭飾、外衣與背飾分開穿脫及贈送。編號與名稱以 items.json 為準。77 至 87 延續既有裝備，88 為銀鴉・霜羽。所有權只由伺服器認定。

## 主委限定

詳見 CHAIR.md。正式環境須將主委的遊戲帳號綁定至 Worker 私密變數 `COUTURE_CHAIR_UID`。原有 `checkKey` 驗證繼續生效。未綁定或格式錯誤時不自動開放，也不接受新的典藏贈送。另有預設關閉的 `COUTURE_CHAIR_BY_KEY`，讓通過主委密碼的每台設備都算主委，見 CHAIR.md。既有合法單件授權繼續有效。

## 建置順序

在專案乾淨副本中執行，使用 Node.js 22 或更新版。建置會改動副本內的 HTML 和 Worker。版本庫只提交 couture/ 原始檔，勿用生成物複寫其他改動。

```sh
node atelier-v2/build.cjs
node cozy/build.cjs
node prism/build.cjs
node couture/build.cjs
node --check public/couture-v1/set.js
node --check src/worker.js
node couture/test-chair.cjs
node couture/test-seat.cjs src/worker.js
node prism/test-prism-worker.cjs src/worker.js
node couture/test-worker.cjs src/worker.js
node couture/test-client.cjs public/index.html
```

分支環境若已有 CF_WORKERS_BRANCH 且值非 main，原版建置腳本會跳過。請在本機乾淨副本測試，核對輸出。保留現有建置與環境隔離設定。

## 角色掛載

- loom.js 與 look0–11.js 建立服裝與關節動畫。extra0–10.js 建立前十一套頭飾和背飾。effects.js 以衣服編號 0–10 讀取粒子圖集。每幀經 CoutureVisual.tick 更新並於卸下時執行清理。
- 阿努比斯的頭飾保有眼光與轉頭拖尾，衣服保有發亮象形文字，背飾保有冥日隼翼。三件各自生效。
- 銀鴉用 extra11.js 分開風衣和披風，兩者共享 cloth/11-feather.webp。披風獨立更新並隨步伐飄動，不帶動四肢。風衣上的白羽肩飾和外翹黑羽下襬跟隨衣服。
- 新冠由 assets/raven/TwinRavens.js 以獨立命名空間 CoutureRaven 載入同目錄的 CrownFX.mjs 及其桌機或手機 GLB。沿用遊戲 trGlow 材質，頭飾包含光環、吊飾及世界空間的行走落羽。不要再呼叫舊冠的 trTick 去更新新冠。舊款 hb_twinravens 維持原狀。
- 部署包含 public/couture-v1/set.js、36 張圖示、12 張服裝材質、3 張特效與裝飾圖集，以及 raven/ 的全部四個檔案。首次穿戴要能以 JavaScript MIME 載入 .mjs，確認 GLB 不是指標文字或 HTML。保留材質透明、光暈、掛點與動畫，不要把它們烘成靜態 GLB。
