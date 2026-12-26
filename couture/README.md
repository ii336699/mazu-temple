# 雲端天后宮・拾光衣閣｜12 套主委典藏

每套的頭飾、外衣與背飾分開穿脫及贈送。編號與名稱以 items.json 為準。77 至 87 延續既有裝備，88 為銀鴉・霜羽。所有權只由伺服器認定。

## 主委限定

詳見 CHAIR.md。認主委照原本的 `checkKey`（主委密碼或記住的設備），不用另外設定。主委登入就有 36 件，其他人只有主委送的那幾件，或一番賞抽到的那一件。

## 建置順序

在專案乾淨副本中執行，使用 Node.js 22 或更新版。建置會改動副本內的 HTML 和 Worker。版本庫只提交 couture/ 原始檔，勿用生成物複寫其他改動。

```sh
node atelier-v2/build.cjs
node cozy/build.cjs
node prism/build.cjs
node couture/build.cjs
node --check public/couture-v1/set.js
node --check src/worker.js
node prism/test-prism-worker.cjs src/worker.js
node couture/test-worker.cjs src/worker.js
node couture/test-chair.cjs src/worker.js
node couture/test-client.cjs public/index.html
node couture/test-storm.cjs tools/test/sim/lib/three.min.js
```

分支環境若已有 CF_WORKERS_BRANCH 且值非 main，原版建置腳本會跳過。請在本機乾淨副本測試，核對輸出。保留現有建置與環境隔離設定。

## 角色掛載

- loom.js 與 look0–11.js 建立服裝與關節動畫。extra0–10.js 建立前十一套頭飾和背飾。effects.js 以衣服編號 0–10 讀取粒子圖集。每幀經 CoutureVisual.tick 更新並於卸下時執行清理。
- 阿努比斯的頭飾保有眼光與轉頭拖尾，衣服保有發亮象形文字，背飾保有冥日隼翼。三件各自生效。
- 銀鴉用 extra11.js 分開風衣和披風，兩者共享 cloth/11-feather.webp。披風獨立更新並隨步伐飄動，不帶動四肢。風衣上的白羽肩飾和外翹黑羽下襬跟隨衣服。
- 銀鴉衣服的黑霧和紅閃電是 storm.js（12/26 主委「幫銀鴉上一個黑霧+紅閃電粒子特效」），跟著衣服穿脫，頭飾和披風不會帶出來。
  - 兩次繪製：一片霧（貼地的霧、往上飄的霧團、紅色火星）、一組閃電。電腦 36 團霧、5 道閃電；手機 20 團霧、3 道閃電。霧的動作在顯示卡上算，閃電只在打下來那一刻算一次形狀。
  - 每一道閃電只亮一次，慢慢亮、慢慢暗，不會閃爍；不改場景的燈光。閃電順著看得到的兩側往上爬，不擋臉和衣服。
  - 特效掛在人物的地面（av.root），坐下、跳起來時霧留在地上，躺下時移到身體底下。26 公尺外慢慢淡掉，起霧時跟著淡掉。
  - 霧的圖 mist.webp 用 tools/couture/mist.py 產生。test-storm.cjs 檢查不閃爍、不穿進衣服、不跑到地下、脫掉不留東西。
- 新冠由 assets/raven/TwinRavens.js 以獨立命名空間 CoutureRaven 載入同目錄的 CrownFX.mjs 及其桌機或手機 GLB。沿用遊戲 trGlow 材質，頭飾包含光環、吊飾及世界空間的行走落羽。不要再呼叫舊冠的 trTick 去更新新冠。舊款 hb_twinravens 維持原狀。
- 部署包含 public/couture-v1/set.js、36 張圖示、12 張服裝材質、4 張特效與裝飾圖集，以及 raven/ 的全部四個檔案。首次穿戴要能以 JavaScript MIME 載入 .mjs，確認 GLB 不是指標文字或 HTML。保留材質透明、光暈、掛點與動畫，不要把它們烘成靜態 GLB。
