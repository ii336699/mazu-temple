# 沉砂地下城：試玩怎麼跑

看得到畫面的測試（不用開整個小鎮，比較快）
1. `cp` 或連結：public/_dev.html → tools/dungeon/dev.html、public/_bot.js → tools/dungeon/bot.js、public/three.min.js（three r128）、public/_gltf.js（GLTFLoader r128）。這四個不進版本。
2. 在 public/ 開 `python3 -m http.server 8931`，開 `http://127.0.0.1:8931/_dev.html?step&phone`（step＝時間自己推，不會自己跑；phone＝手機介面）。
3. 頁面上的工具：`__room(房間,樓層0–2,{w:武器,lv:強化,fg:[鍛紋],boons:[加護],relics:[聖物],hp:多幾點,coin,mat:{cu,ob,au},row,en:大招,heat,room:{ev:奇遇,tk:'three|dig|trap|light'}})`、`__go(秒)`、`__bot(秒,技術)`、`H` `W` `P`（主角、房間、這一趟）、`DG.SV`（存檔）、`DG.HUD.*`（面板）、`__err`（錯誤）。

平衡：`node tools/dungeon/sim.cjs 趟數 技術0–1 武器|all 難度0–8 養成0|1`
