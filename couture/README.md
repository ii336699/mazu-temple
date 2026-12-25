# 十一套典藏服飾

主委指定正式版。保留其餘裝備與取得規則。頭飾、服裝、背飾的唯一品項表是 items.json，服裝位置 77 至 87。套裝順序要和同編號的 look、extra 檔案及材質相符。

## 發放與收件

- 主委工具內先選一位收件人或自己，再搜尋名稱或選典藏類別。每次送一件。頭飾與背飾在背包操作，服裝在換造型或家中衣櫃操作。
- 只經原先驗證主委的單人送禮處理。帳號持有清單及收件通知同一交易寫入。重送不會複製。通知已讀或存檔還原不會改變資格。
- 登入與領取禮物時同步伺服器持有清單。請保留帳號切換時的清理、權限和衣服欄位檢查。大殿與比賽從連線帳號取得穿戴資格，33 件不可用一般 32 位元位元遮罩儲存。若日後擴充索引，要同步調整服裝位置及伺服器範圍檢查。

## 角色與特效

- 建置腳本在 Prism 後執行，產出 public/couture-v1/set.js 和 47 張 WebP。程式由 loom.js、look、extra 與 effects.js 組成。維持獨立頭飾、服裝、背飾群組，勿把動態模型烘焙成靜態網格。
- 服裝保有原試穿版的環繞與移動粒子。阿努比斯的象形文字跟服裝，眼光和轉身拖尾跟頭飾。隼翼跟背飾。丹霞雙鳳、牡丹琵琶可各自拆下。切換裝備時要釋放舊模型，最後一位使用者離開時回收共用貼圖。素材無需連到試穿室。
- 頭飾和背飾若日後新增 Print 材質，請更新 visual.js 中的貼圖對應。其他角色的骨架、袖口、手掌、配件掛點和相機更新都需保留。

## 建置與測試

在乾淨副本從專案根目錄執行下列命令。測試採用模擬帳號，無須主委密碼。

```sh
node atelier-v2/build.cjs
node cozy/build.cjs
node prism/build.cjs
node couture/build.cjs
node --check public/couture-v1/set.js
node --check src/worker.js
node prism/test-prism-worker.cjs src/worker.js
node couture/test-worker.cjs src/worker.js
node couture/test-client.cjs public/index.html
```
