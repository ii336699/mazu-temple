# 手機版減面工具（12/24）

主委 12/24 02:21：「找出所有還可以優化 並且優化後外型不會有太大差異的東西來優化 … 這是給手機的優化」、02:44：「每個優化過的都要拍比對圖給我」。
神像（神尊）與石獅子不可以簡化（12/24 01 點多主委講過兩次）。電腦版完全不受影響。

手機多載入 `public/mapx/phone.js` ＋ `public/mapx/phone.wasm`（不是程式，是資料；取這個副檔名 Cloudflare 才會壓縮），
在新地圖第一次畫出來之前把每個物件換成「看不到的面拿掉、多餘的面合併」的版本，另外附遠看用的簡單版。
每個物件用「點數＋四個點的位置」認，對不上就原封不動；檔案載不到也是原封不動。

**`public/v35/town/`、`public/v35/forest.js` 的地圖形狀有改，就要整套重跑**（不重跑不會壞，只是改到的物件沒有減面）。

## 步驟（程式裡的路徑是 /home/claude/work/opt/，換地方要一起改）
1. `dump.js`／`dumpf.js`：在模擬頁把 joinTown 剛做好的地圖（e_meta.json、e_geo*.bin）和載入完成後的（meta.json、geo*.bin）存出來；`ext_dump.py` 存額外的點資料（路燈地光 groundGlow、店內 interior8、cafeGlow…）→ ext.json、ext.bin。
2. `prep_vis.py` → `vis`（`gcc -O3 -march=native -ffast-math -o vis vis.c -lpthread -lm`）：
   `./vis occ.bin cand.bin side.bin seeds.bin vis1.out 40`，再 `REFINE=vis1.out ./vis … vis.out 40`（第二輪每 2.5 公分一點，窗框、門板 1 公分的細邊才不會漏掉；單面牆從背後看不擋視線）。
3. `seeddist.py` → `simp.mjs`（簡化；`dev.c` 逐點核對：每個看得到的位置，新的模型在容許距離內要有同顏色、同方向的面，沒有就把那裡鎖住重做）→ `inst.mjs`（燈籠燈泡等大量重複的）→ `pack.mjs` → 複製 phone.bin 成 public/mapx/phone.wasm。
   `skip.json` 是不處理的物件（草、花、狐狸石像、觀音甘露池）。
4. `views.py` 挑玩家走得到的角度，`live.py`＋`setup.py`＋`fulldef.py` 在同一個畫面切換前／後拍照算差異。

GLB（頭飾、戲台、貓…）：`glbsimp.mjs in.glb out.glb 容許比例 [法線權重] [名稱規則]`，比對 `glbcmp.py`＋`glbcmp.html`。手機讀 `名稱-ph.glb`，讀不到就讀原檔。
