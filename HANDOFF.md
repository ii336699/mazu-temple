# 雲端天后宮：交接說明（2026-11-04）

給接手的帳號：**先讀 `START-HERE.md`（11/06 最新懶人包）**，再讀完這份，再動程式。






## 2026-12-18 14:00 新地圖：拿掉開場準備、逐一對照補回、木門牌、神明位置
- 主委 11:45：「新地圖準備中是什麼鬼 一開始就超卡」「看不到昆蟲 冰池不見了 大白不見了 企鵝不見了 椅子不能坐 … 逐一檢查並放回來 門神不見了 廟裡牆壁很沒層次」；12:19：「把聖誕佈置都放回來並重新規劃位置 … 門口的誰的家牌子放回來 但做成木牌 字要清楚」「廟到小鎮的傳送點 經過後會怎樣」。
- 開場：不再藏著等 warm；地圖直接顯示，warm(gw,true) 12 秒後在背景每 140ms 一塊、貼圖每 60ms 一張；LOD 改 30 秒後才開始。
- 小鎮各區（load）照常建：C.g 標 mapScenery 藏起來並釋放；它們登記的座位（TW.seat／addHit iseat）、冰池、釣點都回來。backdrop、exteriorJob 仍略過。ZN 廟↔小鎮切換（owVeil/zoneGo）在 MAPON 時不跑。
- keep 規則（MAPX）：人物、Sprite、mapKeep、聖誕（window.MZ_XMAS 的 anim/px/ims/myIg）、PROP（子物件有 act 為 donate|lot|jieqian|burn|lamp|lampR|bell|drum|cats|gacha|fountain|fortune|catMom|cat:|tudi|wenchang|innDesk 且 <6 萬面）、以及新地圖好了 20 秒後才出現、<6000 面、不是 mapScenery 的東西。mapKeep 加在：bugMesh、xmIcePond、xmMyIgloo、門口聖誕裝飾 doorDecoAll、跳舞小貓、招財貓扭蛋機、貓窩、鐵口直斷攤位。
- 對照：模擬器在 162 個互動點舊／新各拍一張（/home/claude/work/mapx/aud，sheet_0..7.jpg）。新地圖缺的：光明燈櫃、金爐、鐘、鼓、觀音噴泉、扭蛋機、跳舞小貓、鐵口直斷攤 → 已補（n2_sheet.jpg 驗證）。土地公、文昌帝君的點在牆裡 → godSpots()：12 位神明的 station 和 addHit 改到 GPT 神像前（v24-interior.js 的 rooms／sideAltar／place 座標）。
- 門神：nightDeco 裡在 GPT 門口放門神門扇：正殿 (0,14.9,w3.2)、(±6.3,14.9,1.9)；後殿 (0,−31.2,3)、(±5.4,−31.2,1.9)；偏殿 (±15.25,10.4,1.9)（從 zone.walkable 掃出門洞）。
- 廟內：rooms 內 diffuseColor 往天花板漸暗到 .5（白天也有），晚上暖光 .42 且越高越弱。
- 木門牌：lotSigns()，每個 TOWNX.LOTS 一塊（原本 laneSign 的位置），木紋＋奶油色粗字（LIFE.lotTxt，去掉表情符號），TOWNX.lotRefresh 包一層、每 30 秒重畫有變的。模擬器 103 塊。
- 待做：聖誕布置依新地圖重新規劃位置（XMAS.P 有不少落在新地圖不能走的地方）、門口聖誕物品的位置、企鵝在冰池旁沒看到、家具行與收藏家小屋的點在新地圖建築裡。
## 2026-12-18 12:30 新地圖夜飾（燈籠光暈、石柱燈、吊燈籠、圍牆黃燈籠）
- 主委：「燈籠要有光散出去吧 還有之前廟口有石柱燈 你加上去 你直接做就好 還有上面有吊燈籠 也裝一下 後殿也是 其他就圍牆也掛一整圈黃色燈籠 紅字雲端天后宮」。
- MAPX.nightDeco(tg)：在 新地圖v35 底下加 `mz夜飾` 群組（預先準備前建好）。燈籠用 LatheGeometry＋InstancedMesh（同種一次畫完）。
  - 廟埕：x=−11、−5、5、11 四串紅燈籠，從正殿簷下 z=17.4（6.4m 高）拉到山門 z≈54.6（5.6m），各 12 顆、中間下垂 .9；後埕：x=±3 兩串，z −15.8 → −30.6、7 顆（GPT 自己在 x≈±7.3 已有兩串，現在也會亮）。
  - 石柱燈：(±6.4,52.2) 山門內、(±7.4,64.6) 山門外；燈箱晚上自發光 1.6，地上有光。
  - 圍牆：照 GPT 的廟牆 x=±25.6、z −50.5～57.5（前牆留山門 |x|<11.5），內側 .5m、離地 2.75m，每 3.2m 一顆黃燈籠（貼圖紅字「雲端天后宮」兩面，朝廟埕和外面），共 90 顆，地上有光。
  - 光暈：所有燈籠（找到的 glb 燈籠、GPT 前殿 6 顆紅燈、殿內與後埕的 lit9、我們加的）共 208 個點，一個 Points＋ShaderMaterial（每點大小以公尺計、相加混色、晚上才亮），只多一次繪製；地上的光 94 塊合成一個網格。
  - 室內暖光改用 GPT land.js templeMirror25 的房間範圍（正殿、後殿、四個側殿）＋我們的走廊，強度 .55→.75（側殿原本太暗）。
- 模擬器晚上看過：廟埕吊燈籠有光暈、圍牆黃燈籠看得到紅字、山門外石柱燈和地上的光、側殿變亮。沒有錯誤。
## 2026-12-18 11:30 新地圖晚上：燈籠、廟內、神像
- 主委：「晚上該亮的都要亮燈籠 廟裡室內都沒亮 檢查一下 還有佛像請自己稍微發光 不要黑黑暗暗的」。
- 查到：GPT 的 hall.js 和 v24-interior.js 裡的 glow7／wash9（燈籠光暈、地面打光）都是空函式，emit7 也從來沒被設；殿內燈籠材質（#dd3616／#ffe49b）自發光只有 .17／.28；正殿屋簷下的大紅燈籠是 hall0.glb 裡 #8e0f05 那件模型的一部分，沒有自發光。
- MAPX.templeNight()（在預先準備之前跑，所以著色已含在內）：天后宮群組所有 Standard/Lambert/Phong 材質包一層 onBeforeCompile（key 加 -mzN）：
  - 室內：世界座標落在 ZRECT 的 M、S±、K±、H、Q±、B（各外擴 .45m）且高度 -.6～6.4m → 加 albedo×暖色×.55×NIN。
  - 燈籠：紅／橘色模型用 union-find 找出各個零件，0.55–1.5m、圓的、離地 2.5–9m 的標成 mzLan 頂點屬性（材質 defines MZ_LAN），晚上加暖橘自發光。模擬器找到 12 顆。外面 outside.js 用頂點色 #e74323 的燈籠也一起亮。
  - 殿內燈籠（FIX）：自發光強度 原值→1.5；神像（tripo_mat_*，15 尊）emissiveMap=map，強度 白天 .2、晚上 .45。
  - NIN：白天 0、黃昏 .5、晚上 1（nightSet 跟著 phase）。
- 未處理：左右側廊（例如 -15,-6）看起來還偏暗（地磚本身很深色）；之後才載入的材質不會被包。
## 2026-12-18 10:40 新地圖：載入時先準備、遠處簡化（畫面不變）
- 主委：「載入時準備好也先做」「我要畫面影響最小的變輕」。
- 載入時準備（warm）：新地圖建好後先藏著（gw.visible=false），先套日夜／雪（會改著色），再把 gw 底下一塊一塊 renderer.compile（每塊借用 gw 的燈和霧，shadow 開、NoToneMapping，和正式畫時一樣），然後 initTexture 全部貼圖，分批 setTimeout 讓出；完成才顯示。模擬器 384 塊、164 張貼圖；之後走一圈只新增約 30 個著色（另有海面倒影那種畫進貼圖的版本約 50 個沒先準備）。
- 遠處簡化（LOD）：public/mapx/meshopt_simplifier.js（meshoptimizer 0.21，MIT）＋ public/mapx/lodw.js（Worker）。GPT 的網格 ≥8000 面（不含 instanced、skinned、多材質、有自訂 onBeforeRender 的）送到背景執行緒：LockBorder＋ErrorAbsolute，誤差 2cm 與 8cm 兩級；沒有 index 的先依位置＋法線焊接。≥3 萬面且半徑 >12m、非透明的件先切成約 14m 的塊（小塊合併），每塊是原件的子物件、共用原件的點，原件本身 layers.disableAll() 不畫。每格 lodTick：用到包圍球邊緣的距離換算誤差像素（畫面高/(2tan(fov/2))），<0.8px 才換簡化版。原件被 GPT 換形狀或換材質時，塊會跟著換或自動撤掉。
- 模擬器：154 件候選、144 筆（55 個塊）；廟埕 139 萬→109 萬面（-21%）、老街遠望 -27%、老街近處 -2%、森林 0%（森林多半是 instanced 的植物）；畫面像素差只有飄雪和屋脊邊緣零星幾點。手機上背景計算第一次大概要幾十秒（不卡畫面）。
## 2026-12-18 09:50 新地圖順暢度第三輪
- 主委：「好像還可以 剛剛當機一次後 後來變順了」「但我想你再繼續找還有什麼可以優化」。
- 模擬器 CPU profile：96% 是畫圖（swiftshader），JS 熱點很小（updateMatrixWorld 0.6%）→ 瓶頸在畫圖。
- 影子：原本照 walker 每 4 格 needsUpdate，但 walker 只在走路時這樣做；我們連站著也一直重畫（GPT 會投影子的有 835 件）。改成鏡頭移動超過 0.8 m（SHP）或日夜／下雪變了才重畫。模擬器：站著 15 秒只畫 2–3 次。
- 人物（isAvatar）castShadow 一律關（人物本來就有自己的圓影子 a.shadow；遊戲原本沒開 shadow map）。
- noOurSnow（走過整張新地圖）改成建好後 2、6、12…秒，第 7 次起每 30 秒。
- 主委說第一次進去當機一次、之後就順：推測是第一次下載新地圖約 33MB＋同時建舊廟，記憶體尖峰。已請主委下次當機貼 MZCRASH。
## 2026-12-18 08:40 新地圖開著時不蓋舊地圖
- 主委：「不是早就不蓋舊地圖了嗎？我沒有要蓋舊地圖啊」。之前其實是蓋好再藏。
- 新的全域 `MAPON`（主 script 最上面，取代 MAPX 裡原本的判斷）：測試站＋mz.map=35。載入失敗 → MAPON=false 並呼叫 window.__mzLiveBack() 讓小鎮區塊重蓋。
- 不建：TOWNX 的 load(d)（小鎮各區，原本每區 10–15 萬面、走近才蓋＝走路時的卡頓）改成放空的替身 {ph:1}；backdrop()、exteriorJob() 直接略過。
- 啟動時一定會建的舊場景（廟、殿等，S0 約 390 個頂層物件）：藏起來 20 秒後 strip()：沒有人能點的網格換成共用空形狀 DG（attributes 用 Proxy，舊程式要任何屬性都給一個小的，不會報錯）、舊形狀 dispose、沒被留下物件用到的畫布貼圖縮成 1×1。可點的（pickables 非地板）和它們底下的都保留。材質不換（舊程式晚上還會改顏色）。模擬器：釋放 958 個網格，舊場景形狀 51MB → 30MB（剩下多半是能點的神像等）。
- 點地面：MAPX.rayGround 沿射線找新地圖地面（zone.ground），比任何可點物件近就走過去；舊地板不再用（MAPX.floorOnly 過濾）。
- 會壞／待做：主委的「建造」模式放東西要點舊地板（新地圖時不能用）；旅館二樓點地板（tapGy）新地圖時一律當一樓；walkTo 的路徑還是舊地圖的分區。
## 2026-12-18 02:00 新地圖：馬路掃雪、海反光、順暢度第二輪
- 主委：「你有辦法掃掉路上的雪嗎 我想要馬路沒有雪」「還是有點卡 海上的反光怎麼不見了 再找找還有什麼可以優化」。
- 找到：頁首的 snowy()（把 MeshStandard/Lambert/Phong 換成會積雪的類別）也套在 GPT 的材質上 → GPT 的雪上又疊我們的雪，馬路因此一直白。現在新地圖所有材質 userData.noSnow=1（建好時跑一次、之後每 240 格補一次），只留 GPT 自己的雪（walker.js frost）。
- 掃雪：roadClear() 包在 continuous_ground 材質最外層（第一次下雪、frost 裝上後才包），把 land.js street29() 的路床距離存成 bands29，frost 的 weight 在柏油（bands29.y>0）內歸零；人行道保留。
- 海反光：GPT 的 ocean.js 在下雪時(snow27)故意關掉倒影；載入時把 ocean() 的 snow 參數換成固定 0，冬天海也有倒影（代價：多畫一次倒影，GPT 原本夏天就會畫）。
- 順暢：(1) 藏起來的舊場景頂層物件 updateMatrixWorld 改成空函式（先算一次；每格輪流重算一個，讓點擊位置不會錯）；(2) scene.traverse/traverseVisible 走到 新地圖v35 時不往下走（texFar、zoneFar、lightState 等），GPT 自己呼叫 gw.traverse 照常；(3) GPT 的燈從 LK.L（燈光預算）移除，不會被當成多的燈關掉。模擬器主場景一次 render 5.6ms → 2.2ms。
- 還在：gpuTrim 每次仍走舊場景 ~10ms（模擬器）；人物 47 個（含 bot）約 137 draw calls；新地圖本身老街約 51 萬面。
## 2026-12-18 01:35 新地圖：窗戶晚上亮燈
- 主委：「你加燈就好」。GPT 的老街窗戶全部併成一個網格（facades.js streets() 的 glass：MeshPhongMaterial 0x588098）。
- MAPX.winLights：用位置相同＋同一個三角形把頂點分成一扇一扇窗（模擬器約 1664 扇），每扇給 lit8 屬性：約 2/3 會亮、亮度 .55–1、其中一半黃昏也亮（負值標記）；onBeforeCompile 包在 GPT 原本的外面，加進 totalEmissiveRadiance（暖黃到淡黃）。NIGHT8 跟 phase：白天 0、黃昏 .5、晚上 1。
- 只處理老街這種玻璃；廟、天后大廈、旅館等其他建築的窗戶還沒加。
## 2026-12-18 01:10 新地圖：日夜跟遊戲時間、順暢度第一輪
- 主委：「建築物怎麼都沒燈」「我不能控制天亮天黑了」「為什麼測試網頁都很順 上伺服器就這麼卡」。
- 日夜：MAPX.phaseNow 改用遊戲自己的 TOD（24 分鐘一天，TOD_LEN）與 window.MZ_TOD（主委面板「白天黑夜」）。p<.32 或 ≥.97 白天(0)、.32–.5 與 .86–.97 黃昏(1)、.5–.86 晚上(2)。
- 卡：新地圖好了以後 SNOWC.ok=false（snowCapture 會 traverse 整個 scene 再用正交相機重畫一次，含新地圖）；dprLadder 包一層上限 1.22（GPT walker 的 maxDpr）後 applyDPR()。
- 主場景畫一次約 490 draw calls、58 萬面（老街）；大頭是 NPC／玩家人物。舊場景還在記憶體、舊的每格邏輯（TOWNX.tick 等）還在跑 → 下一步：開新地圖時不要蓋舊場景。
- 建築沒燈：GPT 獨立頁晚上也一樣（窗戶不亮），是美術本身；已問主委要請 GPT 加還是我加。
## 2026-12-18 00:58 新地圖改用 GPT 的天空與渲染
- 主委：「為什麼天空跟渲染沒用gpt的」。
- MAPX 現在照 walker.js enter() 在 `新地圖v35` 群組裡放 GPT 的 HemisphereLight＋DirectionalLight（含影子設定）、background、FogExp2→zone.fog；並把 walker.js 裡 `// V24 colour response` 到 `function activeScene` 那段（installSeason27：調色、霜、雪花、聖誕燈）切出來單獨執行。
- 畫主場景時暫時換成：scene.background/fog＝新地圖的、environment=null、NoToneMapping、影子開（PCFSoft、每 4 格更新一次）、camera.far≥420；畫完還原，所以小遊戲場景不受影響。
- 新地圖好了以後，我們的天空 sky、燈、Points（雪／雨）也一起藏。
- 白天／黃昏／晚上照台灣時間（6–17 白天、17–19 與 5–6 黃昏、其他晚上）呼叫 zone.setPhase；下雪跟 WINTER.on。注意：twNow 在 LIFE 裡面，MAPX 拿不到，要自己算台灣時間。
- 模擬器：晚上、下雪、月亮都是 GPT 的樣子；沒錯誤。
- 街頭畫家等「特別訪客」是 T2ON（只在測試站開）的功能，不是 GPT 地圖帶來的；已問主委要不要測試站也關。
## 2026-12-18 00:45 換地圖第一步：遊戲裡載入 GPT v35（只在測試站、要加 ?map=35）
- 主委：「我只要換地圖啊 資料沒有要換」。做法＝保留整個遊戲本體，只換場景。
- index.html 結尾（`/*LIFE>>*/` 後）加 `MAPX`（window.MZ_MAPX）：只在 audio-fix／127.0.0.1／localhost 且 localStorage `mz.map`=35 時啟動；網址 `?map=35` 打開並記住，`?map=0` 關掉。
- 載入方式：fetch /v35/ 的 facades、v24/rounded、forest、town/*.js；把 `'town/` 路徑改成 `/v35/town/`、`document.currentScript.src` 換成實際網址；town 八支檔案串成一個 IIFE 執行（它們頂層有 FRONT、INN、ZEN、G… 會跟遊戲撞名）。
- GPT 世界蓋在 `新地圖v35` 這個 Group 裡（當成它的 scene 傳進去），所以分得出哪些是它的。
- 舊場景：renderer.render 外包一層，每次畫主場景前把 scene 底下「不是 新地圖／人物(isAvatar)／燈／Sprite／Points／天空 sky」的頂層物件全部 visible=false（之後才加進來的也會被藏）；從第一格就藏，舊場景不會上傳到 GPU。
- 互動：pickables 是 raycast，看不見的照樣點得到，所以拜拜等互動點暫時用舊的隱形物件。地板點擊走路也還是打在舊的隱形地板上。
- walkable／groundAt 換成 zone.ground／zone.walkable；每畫一次呼叫 zone.update(t,dt,camera,renderer) 和 zone.onStep。
- 載入失敗 → 全部還原成舊地圖並跳提示。
- 模擬器看過：廟埕、正殿、老街、森林都畫得出來、人物和 NPC 在、能走；沒錯誤。未驗證：iPhone 記憶體與效能（舊場景仍在記憶體）、燈光色調、各互動點位置、塔樓門口（62,-48 不能走）、樓上地板、夜市等活動。
## 2026-12-18 00:10 新地圖更新到 v35；換地圖的方向（測試站）
- 主委 23:57 上傳 Tianhou-v35.patch.txt：「先修改v35 目前玩起來沒什麼大問題 還算順 先把天后宮這一段作為我們的遊戲 其他三張地圖先放著 你試著把npc放回來 互動點 互動物件 放回來」。
- 在獨立副本套用 patch（git apply --check 通過）。它自己的檢查都過：greenhouse、bridge、combined（67 個瞬移點）。
- 測試站資料夾 public/v33 改名為 public/v35，網址 https://audio-fix-mazu-temple.harper88888.workers.dev/v35/?v=35&zone=forest&world=1&spot=temple
- 主委 23:59「我應該怎麼做才對 流程應該是怎樣 我要試著把我們遊戲地圖換成gpt 這版」。建議的方向：
  - 保留正式遊戲本體（伺服器、帳號、存檔、人物、所有系統），只把「場景」換成 GPT 的地圖。
  - GPT 地圖的地標座標跟正式遊戲大致是同一套：天后大廈 (62,−63)、巨像 (0,−65)、禪院 (−48,−20)、大街 x≈29。這點還要逐一核對。
- 分階段做，都先放測試站，用網址開關：
  1. 遊戲裡載入 GPT 的森林＋小鎮＋天后宮當場景，走路改用它的地面高度和可走範圍。
  2. 依區域放回 NPC 和互動點。
  3. 多人、比賽場地、活動、iPhone 效能。
  4. 正式切換，舊地圖留著當備援。
- 望月丘陵、曠野、沙漠、雲湖先不接。

## 2026-12-17 23:05 新地圖試走 v33 放上測試站（只在測試站）
- 主委 22:48 上傳 Tianhou-v33-Claude.zip，22:55 說「放上去」。
- 這包是獨立的新地圖試走版，不是遊戲本體：
  - 內容：小鎮、天后宮、北岸森林合併成一張地圖，可以走路、飛行、景點瞬移、切日夜、下雪。
  - 沒有遊戲系統、伺服器、NPC、存檔。
  - 用 three r128。SHA256SUMS 全部比對通過。
- 把 dist 原封不動放到 public/v33/（72 個檔、33 MB），沒改任何一行。
- 網址：https://audio-fix-mazu-temple.harper88888.workers.dev/v33/?v=33&zone=forest&world=1&spot=temple
  - 換景點：spot=town、mazulamp&time=dusk、xmas&time=night&winter=1 等。
- 測試站從網址實際載入：手機尺寸廟埕正常，沒有錯誤。
- 部署注意：
  - 正式部署只帶 index.html、worker、mg、音樂，不會把 public/v33 帶上正式站。
  - 要上正式站或接進遊戲，等主委決定。
  - 包裡的 CLAUDE.md 建議先做 NPC，還沒做。
- 主要風險：
  - 檔案大：小鎮 17 MB。
  - 繪製量大：廟埕每格約 140～170 萬面，陰影另約 100 萬面。
  - 要 iPhone 實測。

## 2026-12-17 22:15 deploy76 部署（main e72e385）
- 主委 21:45「部屬」。做法：從 origin/main 開 deploy 分支，再從 audio-fix 帶入 public/index.html、src/worker.js、public/mg（不含沒用到的 public/mg/rope_walk 重複資料夾）、public/music/rc-dance.m4a、HANDOFF.md。
- wrangler.jsonc、package.json 保留 main 的版本。`ISL_OPEN=false` 有確認。
- Workers Builds 成功。正式站首頁確認是新版，107 個新美術和音樂檔都回 200（剛部署完有幾個暫時 404，約 1 分鐘後就正常）。
- 這次上線的內容：
  - 十款新小遊戲，打地鼠換新美術。
  - 組合賽可以自選關卡，關卡間隔縮短。
  - 組隊賽斷線判斷。
  - 小遊戲多人閃退的優化（人物烘焙與釋放）。
  - 數學／猜數字的輸入修正。
  - 自己頭上的紅三角形。
  - 小遊戲拿掉表情符號。
  - 主委服保留。
  - 各遊戲音樂。
  - 每關開始前的規則卡。

## 2026-12-17 22:05 搶椅子拿掉假停（測試站，未部署）
- 主委 21:43「不要有假停啦」：chairsPlan 每一輪的假停 fake 固定為 0，說明文字拿掉「主委偶爾會假停騙人」。
- 音樂停時的逼逼聲只會在真的停的時候響。

## 2026-12-17 22:00 小遊戲音樂、搶椅子逼逼聲、疊供品特效（測試站，未部署）
- **音樂**（21:39「跳舞遊戲音樂改這個 其他遊戲音樂隨機 但划龍舟跟求籤的那兩首不用」，附 Level_Up.m4a）：
  - 上傳的歌是 Opus 編碼，iPhone 不一定能播，已轉成 AAC 96k，存成 public/music/rc-dance.m4a，給記憶跳舞王用。
  - 划龍舟保留 rc-boat.m4a，因為划船節拍跟著那首歌。
  - 其他遊戲從 `RC_POOL` 隨機挑一首。歌單是所有小遊戲歌加 racesong.mp3，扣掉划龍舟、擲筊（rc-jiao）和跳舞那首。
  - 用比賽 id 加遊戲名稱算出來（`rcSongSrc`），同一場比賽的人聽到同一首；預載（rcPreload）也用同樣的算法。
  - 「求籤的那首」我解讀成擲筊連勝王的 rc-jiao.m4a，沒有跟主委確認。
- **chairs 搶椅子**（21:40「音樂停掉的時候加個小逼逼聲」）：音樂停時改成兩聲短高音「逼逼」（1480 Hz 方波），假停也會響。
- **stack 疊供品**（21:38「我沒倒掉也一直有倒掉特效」）：
  - 別人那疊倒的時候，盒子原本隨機往左右飛，會飛過自己的供桌。現在一律往遠離自己的方向掉。
  - 自己的盒子只有不到 1/4 壓在下面那盒上才會掉下去。
  - 模擬器不放盒子觀察 20 秒，畫面上沒有掉落特效。

## 2026-12-17 21:50 疊供品判定、布簾、第一盒；釣魚看整個海底（測試站，未部署）
- **stack 疊供品**（21:29「布簾深色一點 為什麼還是一直有倒掉的特效 第一個看不到他在上面左右位置 要點一下才會看到」）：
  - 判定改成堆漢堡的方式：
    - 新放的盒子中心在下面那盒範圍內（再加 14 cm），就放得住。
    - 中心超出就只有這一盒掉下去，不會整疊倒。
    - 只有整疊重心超出下面那盒邊緣 55 cm 才會倒。
    - 模擬器自動放 12 次：0 次整疊倒。
  - 第一盒：原本比賽開始前就把「目前要放哪一盒」記住了，開始後不會重新放上去，所以第一盒看不到。現在開始就看得到它在左右滑。
  - 布簾：backdrop 材質顏色乘 0.42，反射強度 0.2。比賽場景補上環境反射之後，GPT 的場景整體也變亮了，這次只把布簾調暗。
- **fishboat 釣魚**（21:33「要可以看到整個海底 讓玩家知道什麼時候釣」）：鏡頭不再跟著魚鉤，固定看從船上的人到海底的整個剖面；手機直向時下緣多留空間給釣魚鈕。

## 2026-12-17 21:35 小遊戲主委服、跳舞記憶時間（測試站，未部署）
- **主委服**（21:18「遊戲裡面衣服還是暗暗的 你把頭飾拔掉了??」）：
  - 原因：小遊戲的人物用 `sanitizeLook(r.l)`，沒開 allowChair，所以主委的主委服（outfit 16）被換成預設衣服。
  - 改法：新增 `rcLook(r)`，人物的造型跟這場比賽開場的主委造型（`S.inv.cl`）相同時，才允許 outfit 16。avIn 和跑步大賽 addRunner 都改用它；其他人仍不能穿。
  - 模擬器測試：自己 outfit 16 → 保留 16；電腦玩家 16 → 換成 0。金鳳冠在主世界和小遊戲都有戴著，頭飾沒有被拿掉。
  - 「衣服暗」還沒有真機確認。模擬器裡小遊戲的衣服亮度跟主世界差不多。
- **dance 跳舞**（21:22「讓大家看久一點點 多1/3時間看 然後題目出來要有音效 每一個一個音效 小小的就好」）：
  - `DC_STEP` 改成 0.8 秒一步（原 0.6），最後多等 1.6 秒（原 1.2）。
  - 每個箭頭出現時播一個小小的 triangle 音，四個方向音高不同。

## 2026-12-17 20:50 一批小遊戲修正（21f7a34、0d9e498 等，測試站，未部署）
- **bump 大亂鬥**（20:22–20:23「我一開始就在場外不能動」「別人都進去了我卡在外面」）：
  - 原因：加球棒時，`if(!B){…}` 插在 `if(B){…}` 和遠端玩家的 `else` 之間，自己和電腦也跑進遠端分支。
  - 自己的位置因此從空的網路資料 bpDec(0) 算成 (−12,−12)，畫在場外角落。已修正。
- **自己頭上的三角形**（20:22「很多關 三角形都沒有在我頭上」）：
  - 原因：三角形在 avTick 裡定位，但各遊戲在 avTick 之後才移動身體，所以三角形停在舊位置（大亂鬥差了 17 m）。
  - 改法：新增 `meMarkSync`，在 SX.render 每次畫比賽場景前，才把三角形放到身體上方。
  - 換關時清掉上一關的三角形。跑步大賽（`addRunner`）也加上了。
  - 模擬器 21 款都檢查過：三角形都在自己頭上方約 2.5 m。
- **chairs 搶椅子音樂**（20:18「根本沒有會停的音樂」）：
  - 原因：每個音效都會經過 ensureAudio→playMusic 把音樂重新播起來；每秒的卡頓檢查也會把暫停的歌再播起來；setTrack 切回 race 也會播。
  - 改法：新增 `window.MZ_RACE_HOLD`。搶椅子停音樂時設為 true，上面三處都不會再恢復播放；結束或離開時清掉。模擬器確認「快坐！」那段時間音樂是暫停的。
- **stack 疊供品**（20:17）：
  - 「沒疊歪也會有倒下來的特效」：倒塌判定放寬，重心可以超出下面那盒邊緣 22 cm。
  - 「畫面放大到只有自己就好」：鏡頭貼近自己的供桌。
- **fishboat 釣魚**（20:21）：
  - 水深 19 改成 9.5 m，魚、垃圾、主委的深度都跟著縮；收放線速度改成 5／3.8 m/s。
  - 魚模型的頭朝 −x，所以往 +x 游的轉 180°，不再倒著游。勾到的魚改成頭朝上。
  - 主委游出來前 3 秒，會顯示「注意！」和「有不明生物從左邊／右邊游過來了…」，加警告音。
- **每關開始前的規則卡**（20:25「每關開始前 都會說遊戲規則 倒數三秒就關掉說明」）：
  - `rcRules`／`rcRulesTick`：進場後顯示遊戲名稱、規則和「N 秒後開始」，剩 3 秒時移除。
  - 所有用 shell 的遊戲和跑步大賽都有。觀戰的人不顯示。

## 2026-12-17 20:35 屁屁飛行放大、大便變大變少、Q彈落地聲（測試站，未部署）
- **fartfly 屁屁飛行**（20:12「人物太小了 根本不知道自己在哪裡 畫面放大一點 人物要有明顯分辨的辦法」）：
  - 畫面寬度從 18 m 改成 12 m，比例固定 16:9，所以手機、電腦往前看到的距離一樣。
  - 鏡頭跟著自己上下移動（`FFV`）。往左推出畫面的出局線還是在 camX−4.6，沒改。
  - 自己身後有會閃的金色光暈，頭上有紅色三角形。人物大小維持跟碰撞範圍一致（0.82）。
  - 模擬器手機直向看過：自己很好認。直向畫面還是一條橫的長條，可以橫放手機。
- **poop 丟大便**：
  - 20:14「大便大一點 數量少一點 不然好卡」：間隔改成 0.95→0.32 秒（約少一半），拿掉一次丟兩坨，大小從 1.35 倍漸漸變到 2.7 倍。
  - 20:15「大便丟下來聲音q彈一點」：落地聲改成合成的 `ppBlop`，啵一聲加兩下小回彈，越大坨聲音越低，不再播 sfx_splat。

## 2026-12-17 20:25 跳舞每拍喊「嘿」（測試站，未部署）
- 主委 20:09「開始跳的時候用小小兵npc的聲音喊類似嘿的聲音 跟著節拍喊」。
- 跳舞時改成每一拍（0.5 秒）喊一聲合成的小小兵「嘿」（`dcHey`）：
  - 每 4 拍的第 1 拍音比較高、比較大聲。
  - 第 4 拍拉長、尾音往上揚。
  - 回合越後面音越高一點。
- 原本每 2 拍輪流喊不同短句的 `dcChant` 留著，但沒用到了。

## 2026-12-17 20:20 跳舞失敗動作陷進地板（測試站，未部署）
- 主委 20:09「跳舞 有時候失敗人物會淹進去地板裡」：
  - DC_ODD 的「在地上蠕動」原本 y −0.85，「躺地上耍賴」原本 y −0.55，躺下時整個人沉到舞台下面。改成 y +0.12～0.22、+0.14，躺在舞台面上。
  - DC_STYLE 的「蹲下拍手」原本 y −0.35，腳陷進去。改成只下沉 0.08，身體往前傾一點。
- 只改數值，沒有在模擬器逐一看每一種舞。

## 2026-12-17 20:15 木頭人看全場、倒地不見；跳繩打地板聲（測試站，未部署）
- **木頭人**（20:04「輸了 或贏了 就會放大視野看全部的人 側躺下去的人為什麼不見了」）：
  - 出局 3 秒後、走到終點後、觀戰時，鏡頭會慢慢拉高拉遠，從最後面倒地的人到主委整個場地都看得到（`WV`）。
  - 倒地不見的原因：八點檔倒法先跪下（y −0.35）再側躺，但躺下時沒有回到地面，整個人沉進沙地裡。現在躺下時會回到 y +0.12；往前倒、往後倒、轉三圈、粉筆框也一樣墊高 0.12。
  - 模擬器手機尺寸看過：出局後整個場地都看得到，自己倒在地上看得到。
- **跳繩**（20:05「跳繩繞下去的時候要有音效 打到地板的音效」）：
  - 繩子每次打到地面（ph 過整數）會播一聲啪的合成音（兩段雜訊加低音）。
  - 繩子從近側甩下來（ph 0.68–0.95）會先播一小段風聲。

## 2026-12-17 20:10 三角形紅色、木頭人粉筆框與台詞放回（測試站，未部署）
- 主委 20:02「三角形改紅色 人形框可以 文字可以留著」：
  - 自己頭上的旋轉三角形改成紅色（#ff2a2a），邊線是深紅色。
  - 木頭人的粉筆框倒法、倒下時頭上的原台詞（RL_WORDS）都放回去了。
  - 白布、花圈、遺言語音 vo_drama_last 維持拿掉。「才算過關／過關了／還在場上」這些用詞沒改回。

## 2026-12-17 20:05 木頭人拿掉不吉利的東西、踉蹌反應時間加長（測試站，未部署）
- 主委 19:59「木頭人 踉蹌反應時間給久一點 不要蓋白布 這遊戲不要有任何不吉利的東西」：
  - 八點檔倒地後不再蓋白布、不放花圈；「粉筆框」死法改成「大字趴」，只趴著，沒有粉筆人形框。
  - 不再播 vo_drama_last；八點檔配樂 bgm_drama 保留。
  - 倒下時的台詞改成好笑、跟生死無關的句子（腳麻、抓癢、雞排沒吃完、再給我一次機會…）。
  - 文字：「才算活下來」改「才算過關」，「活下來了」改「過關了」，「還活著」改「還在場上」。
  - 踉蹌和忍不住的「忍住／穩住」按鈕反應時間從 0.75 秒改成 1.6 秒。
- 美術檔 white_cloth、flower_wreath、outline_chalk.png 還在 mg/redlight，但已經不載入、不使用。
- 以後小遊戲都避免白布、花圈、粉筆框、遺言這類東西。

## 2026-12-17 19:15 跳舞箭頭超出畫面、組隊賽斷線處理（測試站，未部署，worker 有改）
- **dance 跳舞**：
  - 18:35「方向鍵不見了啦」「超出畫面了」：手機上只看得到大螢幕中間那段。現在 drawScreen 在直向畫面時，把箭頭排在 560 寬內（橫向 900 寬）。
  - 上方步驟卡改成用 mg/dance/arrow_*.png 箭頭圖（`DC_IH`），不是表情符號。
- **組隊賽斷線**（18:35「如果有人斷線 有沒有辦法判斷 不然有些組隊賽的很可憐」）：
  - worker：比賽連線斷掉（不含被新連線取代的）時，廣播 `{t:"roff",id}`；已報名的人重新連回（rj）時，廣播 `{t:"ron",id}`；`rPub` 多帶 `on`（目前有連線的 id 清單）。
  - 客戶端用 `S.off` 記錄誰斷線，判斷函式是 `rcLive(id,val,now,grace)`。以下情況不算進隊伍：已斷線；或開局的寬限時間過後，分數 6 秒都沒動（手機睡著、人跑掉）。動了就重新算。自己一定算。
  - 拔河：每回合力量＝還在玩的人的平均（寬限時間＝每回合開始後 4 秒）。
  - 划龍舟：船速＝還在玩的船員的平均（寬限時間＝開始後 6 秒）。
  - `rcOffNote`：有人斷線或連回時，提示「某某 斷線了，不會拖累隊伍」／「連回來了！」，頭上也冒「斷線了…」。
- 沒驗證：真的有人斷線時的情況（要多人連線）。

## 2026-12-17 19:00 組合賽關卡間隔縮短（測試站，未部署，worker 有改）
- 主委 18:33「每關結束後的間隔請優化 遊戲要等好久」。
- `CB_NEXT` 從 45 秒改成 25 秒：大家都看到結果後，下一關在 25 秒後開始（約 10 秒看結果，15 秒進場倒數）。
- 新增 `CB_PRE`＝15 秒（原本寫死 25 秒），用在伺服器 rStage 和客戶端 cbStageAt。下一關提前 15 秒進場。
- 卡住的情況：以前只要有一個連線中的人沒看到結果（掛機、在別的畫面），就會等到原本排定的最長時間。
  - 現在客戶端送 rdn 之後 10 秒，會再送一次 `{t:"rdn",w:1}`。
  - 伺服器收到這個訊號時，若這關第一個看到結果的人（`R.dn0`）已經超過 9 秒，就不再等其他人，下一關改成 18 秒後開始。
  - `R.dn0` 在換關時（rStage）重設。
- 沒驗證：要開一場真的組合賽才能確認換關時間。

## 2026-12-17 18:50 組合賽自己選關卡（測試站，未部署，worker 有改）
- 主委 18:30「開組合關卡的時候 我可以自己選要哪幾關」。
- 活動比賽面板的組合賽區新增「自己選關卡」按鈕，打開後列出全部 20 款（RC_G）。
  - 照點的順序排關卡，再點一次就拿掉。上方顯示順序、關數和大約幾分鐘。
  - 按「開放報名」會送出 `combo:list:k1,k2…`，跟隨機組合走同一條路送出。
  - 程式在 `CB_SEL`、`cbPickDraw`、`HANDLERS.cbPick`、`HANDLERS.cbPickGo`。
- worker：組合賽上限從 12 關改成 20 關，總長上限從 1 小時改成 2 小時。
- 「三關／五關／全部」這幾個隨機組合還是只從舊的 10 款裡抽，沒有動。

## 2026-12-17 18:40 木頭人連點、被打叫聲、自己頭上三角形（0847300，測試站，未部署，worker 有改）
- **redlight 一二三木頭人**：
  - 18:10「要讓玩家可以左右連點加速 距離遠1/3」：距離從 35 改成 47 m。
  - 操作改成兩顆按鈕「左」「右」（電腦按 ←→ 或 A D），要左右輪流點才算。每點一下加 0.45 m/s，最快 2.2 m/s。速度一直以 2.2 m/s² 掉，停點 0.3 秒後改成 7 m/s² 快速煞停。
  - 場地美術：ground、walls 往 z 拉長；stage、board、看守人往後移 12 m。
  - 18:14「主委被樹擋住了」：樹移到左後角（x −8.6）。
  - 18:14「聲音要跟字對上 一個字一個聲音」：`rlCall` 會回傳每個音節的開始時間，上方依序一個音節跳一個字「一 二 三 木 頭 人」，還沒開始喊時顯示「快跑！」。
  - worker：d 上限改成 el×24＋20、最多 470；rf 門檻改成 465。
- **被打的叫聲**（18:13「都用像吊牌樓鞭打的叫聲 做幾種類似的來放」）：
  - `whipYelp` 從 4 種增加到 9 種，每次音高隨機 0.85–1.2 倍。
  - 用在：木頭人中槍、跳繩被打（自己和別人）、大亂鬥被撞或被球棒打、大便打中、走鋼索摔下去、跳舞被丟蛋、搶椅子淘汰。
  - vo_scream 錄音已全部不用。
- **自己頭上的旋轉三角形**（18:14「每個遊戲 玩家自己頭上會有個旋轉三角形標示」）：
  - `avIn` 建立的角色如果是自己（`S.rs[myId()]`），就呼叫 `meMarkAdd`，放一個黃色、有深色邊的三角錐。
  - `avTick` 每格跟著身體移動、保持直立、慢慢轉，身體隱藏時一起隱藏。
- 跳繩的「⤴️ 跳！」按鈕改成「跳！」。

## 2026-12-17 18:15 供品疊疊樂改成堆漢堡式（測試站，未部署）
- 主委 18:07「供品遊戲直接做成像堆漢堡 冰磚遊戲 不用鉤子」。
- 拿掉吊鉤：下一盒直接浮在疊頂上方 1.3 m 處，左右等速來回滑動（三角波，振幅 ±1.9），每放一盒變快一點。
- 按「放！」盒子直直掉下去；放上去的判定、重心倒塌、被埋的邏輯都沒改。說明文字已同步更新。

## 2026-12-17 15:40 小遊戲拿掉表情符號（測試站，未部署）
- 主委 15:04「小遊戲文案 按鈕都不要有表情符號 請拔掉」。範圍是比賽報名面板，加上 RACE 模組（index.html 約 13150–16147 行），共拿掉 447 處。
- 改成文字的：
  - 命數改成「剩 N 條命」。
  - 結果名次的獎牌改成數字。
  - 猜拳按鈕改成「石頭／剪刀／布」。
  - 跳舞和跑步的方向改成純箭頭 ↑↓←→。
  - 跑步道具改成 AI／墨／巨／菇。
  - 數學的確定鍵改成「送出」。
- 留著的（都是畫面上的圖，不是文字）：撒花特效、頭上的猜拳手勢圖、皇冠、骷髏、章魚噴墨、AI 機器人、擲筊金手。
- 以後小遊戲新增文字和按鈕都不要用表情符號。

## 2026-12-17 15:10 小遊戲回饋修正（b756568，測試站，未部署，worker 有改）
- **按鈕按不到**：`UI_FONT` 裡有雙引號，放在 `style="…"` 裡會把屬性提早截斷，後面的 pointer-events:auto 全部失效，畫面上的觸控層就蓋在按鈕上。
  - 新增 `UI_FONTA`（單引號版），所有 style 屬性裡改用它（50 處）。以後寫 HTML 字串的 style 一律用 UI_FONTA。
- **頭飾變暗**：比賽場景沒有反射環境貼圖，金屬感的帽子、冠會變黑。`rcAv` 在角色加進場景時，把那個場景的 environment 設成主世界的 scene.environment。
- **bump 大亂鬥**：
  - 一般衝撞只推開一點（3.2–4.6）。
  - 新增道具箱（`PL.BOX`）：撿到球棒可揮 3 次，揮的時候轉一圈，1.9 m 內的人會被打飛（17）。
  - s 位元新增 64＝拿著球棒、128＝正在揮；worker 的遮罩改成 &252。
- **poop 丟大便**：更密，後半有時一次丟兩坨；大便和紅圈隨時間變大，到最後約 2.2 倍；大坨的也更常出現。
- **redlight 木頭人**：
  - 速度從 3.2 改成 0.95 m/s，全程綠燈約要走 37 秒。
  - 喊聲改成 `rlCall()`：合成 6 個亂講的小小兵音節，長度配合轉頭時間，不再播 vo_chair_123 錄音。
  - worker：d 上限改成 el×14＋20；rf 門檻原本是 400，但終點只有 350，到終點永遠不算名次，已改成 345。
- **dance 跳舞**：
  - 上方步驟卡會換行，不再被切掉。
  - 自己站前排正中間、腳下有黃色光圈；其他人排在後面，手機每排 5 人、電腦每排 8 人，間距 1.15 m，鏡頭拉高，看得到全部的人。
  - 聲音全部改合成小小兵聲（`dcChant`、`dcAngry`、`dcBoo`），不再播 vo_npc_dance、vo_chair_angry、vo_crowd_boo。
  - 按錯也能按完；跳舞第一拍才揭曉對錯，上方會同時列出答案和你按的。名次和對錯數也等揭曉後才更新。
  - 舞步：答對的人一起跳這回合的舞風（`DC_STYLE` 共 6 種，每個方向一個動作）；答錯的人各跳不同的怪舞（`DC_ODD` 共 8 種）。
- **rope 跳繩**：手機鏡頭拉遠看全部人，站位間距縮小；場景調暗，聚光燈跟著自己。
- **ropewalk 走鋼索**：拿掉豬圈，谷底改成咖啡色泥地，有 10 隻豬走來走去（pig_1–3 縮成 0.6 倍）。

## 2026-12-17 14:30 新小遊戲第三批＋打地鼠換美術（557257f、b8ba017、7f34ace、ccda296、b232a0d，測試站，未部署，worker 有改）
- **chairs 大風吹搶椅子**：
  - 排程 `chairsPlan(seed)`，共 24 輪，35% 假停。
  - 反應時間在自己的畫面量。d＝輪×10000＋毫秒。
  - 每輪淘汰 `nOut(n)` 人，依毫秒和 id 排序，每個畫面算出來的結果一樣。
- **fishboat 釣魚大賽**：
  - 側面剖面，大家站同一艘船的欄杆。按「釣魚」：線依時間沉到 −19 m，再往上收，沿路勾到的魚都會掛上。
  - 魚用 `LIFE.fishMeshOf`（原本的魚模型，LIFE 有新匯出 FISH、fishMeshOf、fishReady）。
  - 計分：稀有度 1/3/6/12 分，垃圾 −2 分。
  - 主委約在 20、44、68 秒游過。勾到他：吊在線上一路拉上船，生氣、把整串魚收進袋子、戴竹蜻蜓飛走，那串魚不算分。
  - worker：d＝分數（可變低，在 client 的直接覆蓋清單），x＝條數，s＝0/1/2。
- **bump 舞台大亂鬥**：
  - 搖桿或 WASD 走路，按「撞」（空白鍵/J）衝刺。被撞的判定在被撞者自己的畫面做：看到對方 s 有衝刺位元又碰到，就把自己彈飛。
  - 掉水 3 次出局，臉朝下浮在池子裡。外圈在 25、45、60 秒依序搖晃後掉落。
  - 香蕉皮會打滑，肥皂地很滑；鐵鍋落下前有紅圈，砸到會暈 1.5 秒、頭上戴鍋 5 秒。
  - worker：x＝位置編碼，s＝落水次數（只增）＋4 衝刺＋8 暈＋16 滑＋32 掉落中。
- **ropewalk 頂香爐走鋼索**：
  - 每人一條繩，間隔 2 m。按住「走」前進，◀▶ 平衡，物理用固定 0.02 秒小步算。
  - 強風和烏鴉由 seed 決定，大家一樣。太歪就摔進豬圈，從檢查點重來（30、10、−10 m）。
  - 100 秒內先過橋的贏。新增素材 public/mg/ropewalk/。
  - worker：d＝公寸（可變低），x＝傾斜×100＋100（過橋後改成完成時間，十分之一秒），s＝0/1/2。
- **mole 打地鼠換美術**：
  - mole_scene 機台（放大 1.35 倍），9 個 hole 貼在機台頂面，後面是攤位，招牌由程式寫字。
  - mole_items 有地鼠、金地鼠、炸彈、槌子，打中換成叉叉眼，打中的星星用 hit_star.png。
  - 玩家站在機台左右兩側，手機上只看得到槌子揮過來。
  - 舊的手做攤位留著，美術載入前先顯示。
- 十款都已做完。沒驗證的：真人多人連線（尤其大亂鬥的碰撞手感、搶椅子各畫面淘汰是否一致）、真手機效能。新遊戲還沒加進組合賽 POOL。
- 部署時記得一起帶 public/mg/（含新的 ropewalk 資料夾）。

## 2026-12-17 13:00 新小遊戲第二批（a8d1b35、f2f5647、0bf3200，測試站，未部署，worker 有改）
- **fartfly 屁屁飛行**：
  - 路線 `ffCourse(seed)`，長 370 m，捲動速度固定 4.2 m/s。
  - 物理 `ffStep`：固定 1/60 秒一步，步數跟著時鐘走，卡頓的手機不吃虧。
  - 被擋住時人停下、畫面繼續走，推出左邊就出局；擋住後脫困會加速追上。
  - 可視範圍固定 18×11 m，用 scissor 補黑邊。
  - worker：d＝公尺×10，x＝金幣×1000＋高度×90，s＝0／1 出局／2 到終點。
- **poop 主委丟大便**：
  - 落點 `poopPlan(seed)`，大家看到一樣的。另外每 1.3–3.3 秒有一坨瞄準自己的玩家：每個頁面瞄自己的人，所以每人數量一樣。
  - 搖桿 #ppStick，或方向鍵、WASD。
  - 中 3 次換成咖啡色材質，3 隻蒼蠅繞頭，播 sfx_fly_buzz。
  - worker：d＝存活時間（十分之一秒）＋金色大便×1000，x＝位置編碼，s＝中幾坨（只增）。
- **stack 供品餅乾疊疊樂**：
  - 11 種餅乾盒（ST_ITEMS），順序 `stackSeq(seed)`。
  - 沒對準就掉下去；`settle()` 檢查重心，倒的話上面全掉，人倒栽在餅乾堆裡只露腳。
  - 60 秒比高度。
  - worker：d＝高度（公分，可以變低）；client 的 rp 對 stack 直接覆蓋 d。
- 還沒做：chairs、fishboat、bump、ropewalk、打地鼠換美術。新遊戲都還沒加進組合賽的 POOL。

## 2026-12-17 12:00 新小遊戲第一批＋GPT 美術包（993c53e…099826f，測試站，未部署，worker 有改）
- 主委 12/17 10:23 要再做十款小遊戲（清單與美術規格在文件「十款新小遊戲 美術素材與規格」https://claude.ai/artifact/PNHiGTUi9oVh1XTLv8eAZs ），10:47「先做吧」。
- 11:14 主委傳來 GPT 做好的 Tianhou_Minigames_Art.zip：模型、貼圖、圖示放在 public/mg/<遊戲>/，39 個音檔放在 public/mg/audio/（沒放 Blender 原檔和預覽圖）。
- 共用工具（RACE 範圍）：
  - `mgLoad(url,cb)`：載一次就快取，_glow 材質會發光
  - `mgPlace(場景,節點)`：照原位置取出
  - `mgPart(道具,節點)`：歸零到原點
  - `mgTex`
  - `mgPre([音檔])`、`mgSfx(名稱,音量)`：WebAudio 解碼快取；還沒載好就回傳 null，程式改用合成音
  - `RC_SONG` 加了十款新遊戲的背景音樂
- 已完成三款（都接進 GM、startGame、RC_G、worker GAMES 與 rp 規則；還沒加進組合賽的 POOL）：
  - **redlight 一二三木頭人**：
    - 場地 35 m（GPT 場地往後移 19 m）。
    - 時間表 `rlPlan(seed)`，綠燈 2.2–6.5 秒、紅燈 2–4.2 秒、會假轉頭。
    - 轉頭 0.35 秒＋寬限 0.15 秒後還在動就出局。
    - 急停會踉蹌；紅燈時有機率噴嚏、抓癢、放屁、手機響，要在 0.75 秒內按「忍住」（Enter／F／E）。
    - 六種死法，s=1–6。
    - worker：rp 的 d＝公尺×10（≤400），s 只能從 0 變成出局；到終點用 rf。
    - 語音：依綠燈長度選快、一般、慢三種版本，讓「木頭人」剛好在轉頭時說完。
  - **rope 全員跳繩**：
    - 繩速 `ropePlan(seed)`：越來越快，偶爾變慢或突然加快。
    - 判定用繩子真正到底的時間 tc，跟幀率無關（node 模擬 60／20／8 fps 都 0 誤判）。
    - 每人 3 命，鞭痕用 welt 貼圖；出局四種姿勢，一半機率是屁股翹高，之後繩子每圈抽一下。
    - 11:15 主委要求改成全員擠在一起、每個人在自己畫面上站最前排中間（SLOTS 4 排×11）。
    - worker：x＝命，只會減少；s＝出局姿勢。
  - **dance 記憶跳舞王**：
    - 7 回合，4–10 步，`danceRounds(seed)`。
    - 按錯跳錯舞，被丟雞蛋或垃圾；錯 3 次主委生氣（vo_chair_angry），玩家走下台。
    - 舞台螢幕用 canvas 畫箭頭。
    - worker：d＝回合×1000＋速度分，x＝錯誤次數，s＝回合×4＋結果。
- 模擬器手機尺寸三款都試過，沒有錯誤；畫面截圖看過。
- 還沒做：fartfly、bump、poop、stack（供品餅乾）、chairs、fishboat、ropewalk、打地鼠換美術。

## 2026-12-16 23:20 小遊戲多人閃退、數學／猜數字輸入、數學手機版面（548b33c，測試站，未部署，只改 index.html）
- 主委「小遊戲一堆人進去會閃退 可能瞬間讀取太多人 有什麼解法」：
  - 原因 1：每個參賽者都是完整人物（約 40 個零件），40 人時手機每格要畫約 1,700 次。
  - 原因 2：每關的人物結束後還留在 AV_ALL，整個比賽場景都放不掉，組合賽一關一關往上疊。模擬器 iPhone 尺寸量到 AV_ALL 32→71→110→151。
  - 改法：
    - `avIn` 和跑步大賽的 `addRunner` 改成合併烘焙 `bakeAvatar`（跟世界裡其他玩家一樣，`autoBake` 換頭飾會重烘）。
    - 結束時 `rcFreeAv()` 把人物從 AV_ALL 移掉。手機上跑步大賽先拿下的人物也交還顯示晶片，烘焙骨架的骨頭貼圖也釋放。
    - 主委造型的巨人和主持人不烘焙，只追蹤釋放。
  - 模擬器 40 人（390×844 手機）每格繪圖次數：
    - 數學 1,721→285
    - 跑步 1,686→560
    - 青蛙 1,480→595
    - 知識王 970→239
  - 連玩四種後 AV_ALL 回到 31，貼圖回到約 258，不再累積。建人物約 0.25–0.4 秒（模擬器）。
- 「猜數字跟數學奧林匹克 輸入錯誤自動幫他們刪除 他們可以在繼續下個數字」：
  - 數學：打到跟答案一樣位數就自動判斷，對了下一題，錯了清空（✔ 鍵照舊可按）。
  - 猜數字：送出後清空；超出 1～100 也清空。
- 「算術遊戲 用手機玩畫面會被擋一半」：
  - 原因：手機上算式換成兩行，答案框被排行榜和「衝上台」訊息蓋住。
  - 改法：算式固定一行、字隨螢幕寬度縮放；排行榜放在題目卡下面；訊息放在數字鍵盤正上方。
  - 360×640、390×844 都看過。
- 沒測過：真機多人比賽。閃退要等部署後看新的 MZCRASH。

## 2026-12-16 22:10 組合賽兩關之間不用乾等（de47a7b，測試站，未部署，worker 有改）
- 主委「那個小遊戲 為什麼有時候兩局之間離超久」→「改」。
- 原因：組合賽每關開始時間在建立時就排死（第 13169 行：上一關開始＋該遊戲最長時間＋30 秒）。例如青蛙過街最長 330 秒、跑步 300 秒，大家 1 分鐘跑完也要等到排好的時間。
- 改法：
  - 每個玩家的頁面顯示這關成績時（`rcComboStage`）送 `{t:"rdn",ci}`。
  - 比賽房間（worker `raceMsg`）記下誰完成了。所有「有報名且還連著」的玩家都完成時，下一關改成 45 秒後開始（`CB_NEXT`：看成績 20 秒＋原本的 25 秒），後面每一關提早同樣的時間，再廣播 `{t:"rcb",cbs}`。
  - 只會提早，不會延後；斷線的人不等；最後一關不動。
  - `rPub` 帶 `cbid`、`cbs`，重新整理或晚到的人連上就拿到新時間表（`cbTimes`），會直接跳到正確的關。
  - 頁面跳出「🏁 大家都完成了！45 秒後開始下一關：…」。
- 驗證：
  - worker 用 node 假環境測過：2/3 完成不動；全部完成變 45 秒；第三關同步提早；錯關、重複、舊關的回報都忽略；離線玩家不等。
  - 頁面在模擬器測過：送出 rdn、收到 rcb 後時間更新並提示、25 秒後切到下一關、用 rs 重連時直接跳到正確的關。
- 沒測過：真的多人在測試站跑一次組合賽（需要主委開比賽）。

## 2026-12-16 21:45 交接包（給 GPT 重製 3D 世界）— 沒有改程式
- 主委要求整理原始版完整交接包，只提取、驗證、匯出，不改遊戲。
- 基礎版本：main 47a76a0（deploy75）。GPT 美術只在 v24-scene 分支，沒有混入。
- 已交給主委 4 個 ZIP（Tianhou_Original_Master_part1–4，約 247 MB，全部解壓到同一資料夾）。內容：原始碼（已去除機密與文件裡的玩家 ID）、高度與可行走格點、場景物件 16,709 個、互動點、Shader、API、正俯視圖與各地截圖、驗證與效能報告。
- 驗證結果：
  - 不連網可以獨立啟動，0 錯誤。
  - 高度抽查 400 點全部一致。
  - 可行走抽查 600 點，597 點一致；不一致的 3 點在巨神像周圍，碰撞隨模型載入改變。
  - 14 個主要地點互相連通。
- 伺服器端沒有實際啟動驗證。

## 1. 主委（使用者）的規則

- 一律用**繁體中文**、白話回覆。
- **每個修改先做進「單機測試版」**給主委試，主委說「部署／佈署」才推上正式版。
- **不要重新設計主委自己給的美術和模型**（可以減面、上色，不能改造型）。
- 主委很在意「畫面有沒有變」：任何優化都要先給**改前改後同角度對照圖**，動作類要錄影；不可以說「差不多」卻沒驗證。
- 主委密碼存在 Cloudflare Secrets Store（`ADMIN_KEY` / `mazu_admin_key`），**任何地方都不要寫出密碼本身**。

## 2. 程式在哪

| 項目 | 內容 |
|---|---|
| 倉庫 | GitHub `ii336699/mazu-temple` |
| 開發分支 | `audio-fix`（所有新修改） |
| 正式版 | `main`，目前 `09aa703`（11/04 12:30）：d940dcb 再加上主委挑選的部分更新——飛行、移動速度、財神爺與撒紅包、贊助牆 28 塊（WebP、無探照燈）。其他測試版內容都還沒上。 |
| 備份分支 | `backup-live-20261103`（正式版）、`backup-test-20261103` |
| 遊戲本體 | `public/index.html`（單一檔案，three.js r128 + GLTFLoader + meshopt） |
| 伺服器 | `src/worker.js`（Cloudflare Worker，Durable Objects：Hall／Lobby；/layout、/hongbao、/wish 等） |
| 部署設定 | `wrangler.jsonc`，只發佈 `public/` |
| 工具 | `tools/test`（測試版建置與自動測試）、`tools/models`（模型切割、上色、減面） |
| 主委建築配置 | 已寫進 index.html 的 `BUILD_DEFAULT`；原始碼存 `tools/layout_u1.json` |

**部署方式**（只在主委說「部署」時）。注意：`main` 的 09aa703 是另外從舊版移植的分支，已用 `merge -s ours` 記錄進 audio-fix，所以 audio-fix 仍然包含 main，下面的指令照樣可用：
`git fetch origin main && git merge-base --is-ancestor origin/main audio-fix && git push origin audio-fix:main`，再看 GitHub 的檢查結果（Cloudflare 會自動部署）。

## 3. 測試版怎麼做

1. `MZ_WORK=~/mz-work python3 tools/test/build_test.py` → 產生 `~/mz-work/test/index.html`（給 claude.ai 發佈成 artifact）和 `~/mz-work/hook/index.html`（本機測試用，多了 `__me/__mz/__scene/__lp/__build…` 等除錯掛鉤）。
2. 測試頁不能讀 .glb，每個模型要另外有 `名稱-model.js`：`python3 tools/test/make_model_js.py ~/mz-work/test`；贊助看板 `thanks*.webp`、`nm/` 圖片也要一起發佈。
3. 本機自動測試：`cd ~/mz-work/hook && python3 -m http.server 8765`，再跑 `tools/test/*.py <工作資料夾>`（Playwright + Chrome swiftshader，很慢，等待時間要長）。`act_test.py` 裡的 `LOCAL` 需要本機的 three.js r128 檔案。
   - `err2.py`：頁面錯誤；`cam2.py`：固定鏡頭截圖；`bench.py`：效能基準（五個場景、夜晚）；`calls.py`：繪製次數分類；`zscan2.py`：找會閃爍的重疊面；`rear6.py`：自動走路路線。
4. 測試版（舊帳號的 artifact）是私人的；新帳號要自己重新發佈一個測試頁。

## 4. 一定要知道的坑

- **單行註解**：index.html 很多地方一行很長，行中插 `//` 會把後半行註解掉（已經害過三次，其中一次整個畫面更新停住）。一律用 `/* */`，改完用 `node -e` 把最大的 `<script>` 丟進 `new Function()` 檢查語法。
- **模型減面**：gltfpack `-cc -si 0.085`（比例要寫 0.085 不要寫 .085）。有貼圖的模型（屋頂）**不要加 `-sa`**，貼圖會糊；只有頂點色、沒貼圖的（石獅、花窗、圍牆）可以加。
- **Color.set(1,1,1)** 在 r128 會被當成色碼 0x000001，要用 `setRGB`。
- **Material 預設就有 onBeforeCompile 函式**，判斷「是否已被改過 shader」要跟 `T.Material.prototype.onBeforeCompile` 比。
- **閃爍**：兩個面距離不到 1 公分，手機上就會閃。地面用 `floorLayers()` 依高度自動加 polygonOffset；新貼片請離牆 2 公分以上。
- **建築模式的物件編號**（如 `g-M-27` = 玄天上帝）是依區域自動編號的，增減同一區的物件組會讓編號位移，主委的配置會套錯，改完要跑檢查。
- 燈光：主委很在意「燈忽明忽暗」，換燈一定要淡出淡入、保留目前的燈。

## 5. 目前狀態（11/04 13:50）

正式版 `main` = 舊版 + 主委挑選的部分更新（飛行、移動速度、財神爺與撒紅包［50/100/500：88%/10%/2%］、立即前往財神爺、飛行時腳不動、贊助牆 28 塊 WebP）。這些是另外從舊版移植（分支 live-partial / live-csgo），已用 `merge -s ours` 記錄進 audio-fix。

audio-fix（測試版）另外完成、**尚未部署**：
- 建築與外觀：主委配置、後殿群、偏殿與文昌殿／福德祠相連、石獅、石欄圍牆、八角花窗（自動挖牆）、外牆紅磚、櫻花許願樹等。
- 角色存伺服器：`/me`（伺服器設的 `mzu` cookie，400 天）、取回碼 `/me/claim`（7 碼，每 IP 每天 20 次）、首次存檔後跳「請截圖保存」卡；造型頁可輸入取回碼。
- 主委送禮：`/gift`（要密碼）→ 存在對方的 `G:<uid>`，透過大殿 `/giftping` 通知 → 對方 `/gifts` 領取並跳禮物字卡。主委工具「送禮」或直接點玩家。對方要先存過檔（進場約 3 秒後自動存）。
- 效能：燈光池（17→6、7 盞）、動態解析度、效能面板、人物合成蒙皮網格（每人約 16→7 塊；廟埕繪製 1338→850、正殿 935→560）、神像遠近分級（先載輕量版，15 公尺內換完整版）、Service Worker 把模型／圖片／音樂存在手機（一天檢查一次更新）＋設定裡「預先下載全部」。
- 伺服器新端點已用 Node 模擬測過；Service Worker 與跨殿功能只能部署後在真手機驗證。

仍待主委決定：屋頂小投射燈要不要拿掉；石獅／花窗／圍牆顏色。

## 11/04 下午補充
- 新增：主委送禮（金幣／道具／飾品，對方跳中央字卡）、角色存伺服器＋7 碼取回碼。飾品也寫進取回碼。
- 修正：bakeAvatar 人物合併時兩腿兩手綁到同一骨頭（geometry.clone() 共用 userData），已改成每份複製品給新的 userData。
- 已單獨上正式版：飛行、速度倍率、財神紅包 50/100/500、贊助卡、立即前往、飛行腳不動。其他都還在 audio-fix 等「部署」。
- 對話與修改紀錄（Claude Docs）：https://claude.ai/artifact/6PytU1SUH36BCESuYpLhzC（私人，要分享給新帳號才看得到）

## 11/04 晚上（新帳號接手）第 1 批
- 參拜插香順序改成 13 站（CENSER_ORDER）：天公爐、媽祖、玄天上帝、武財神、文昌帝君、關聖帝君、月老、土地公、觀音菩薩、註生娘娘、斗姥元君、九天玄女、地藏王；清香一份 13 支。
- 匾額：龍門／虎門、斗姥殿→太歲殿；偏殿往文昌殿／福德祠的門，兩面各寫通往的殿名。
- 偏殿三道門（八卦門、往花園、往後埕）都改成同一個圓拱門（MOON 常數），位置沒動。
- 後埕橫跨的那串燈籠拿掉，只留兩串直的。
- 團名紅布：歌仔戲台、布袋戲台都可以由主委打團名（8 字內），用紅布蓋住模型上原本的團名；空白就顯示原樣。/stage、/puppet 多了 name 欄位。
- 跳舞貓咪：主委工具「收起貓咪／放出貓咪」，狀態存在 /stage 的 cats 欄位（預設放出）。
- 後殿音樂：走進後埕（z < RY0-1）原本的廟音樂淡出、rearsong.mp3 淡入，走回去再換回（rearZone、zoneFade）。
- 測試版：mock.js 模擬角色伺服器（/me、/me/claim、/gift、/gifts），測試徽章可以「換手機」；頁面用 window.MZ_SIM 判斷。
- 本機自動測試注意：mock 的 /stage、/puppet 狀態會被定時抓回來覆蓋，測戲台要先 POST 到 mock；swiftshader 載入戲台模型要 30 秒以上。
- 下載排隊與第一次進廟的下載畫面（11/04 晚）：loadRaw 改成排隊，最多同時 3 個；順序是建築（roof/shishi/weiqiang/huachuang/decor、天公爐/金爐/媽祖輕量版）→ 神像輕量版 → 神像完整版 → 戲台和夜市攤位（等建築和神像都到了才開始，測試頁的 bdx／攤位預載也一樣，whenEssential）。#dlPack 下載畫面：超過 1.2 秒還沒載完才出現，顯示件數百分比，進度條上是遊戲裡的財神爺（dlRunner：獨立小畫布，用 Avatar＋csDress 原地走路）。下載中不能進廟（沒有跳過鍵）；每個模型最多等 30 秒就算過，300 秒是最後保險。財神爺小一點、跳得比較高。

## 11/04 晚 第 2 批
- 新模型（public/）：doumu（斗姥元君，換掉舊的，不再上金漆）、longquan（龍泉水，取代後埕牆邊泉水；舊的程式泉水保留但隱藏，避免建築編號位移）、ylantern（黃燈籠，decor 的 lantern 全部換成它，發光：litLantern）、huashu（花束，bouquet()：每張神桌左右各一束；建築清單也能加）。龍泉水、花束加進 BUILD_MODELS。
- 神像亮度統一：DEITY 名單的模型載入後一律 deityLook（自身貼圖當發光，.3／低配 .42）。
- 偏殿：拿掉兩顆燈籠，改 3×3 天花板崁燈＋一盞較亮的點光。
- 地板：室內 floorTex 改成無接縫拋光石（沒有磁磚線）；花園路的石板路和草地隱藏，全園區戶外用同一種地磚；文昌殿／福德祠連接段地板補滿（原本有一條縫）。
- 花圃 flowerBed()：花園路兩側（文昌殿／福德祠到廟埕那段）、櫻花許願樹的石座上。
- 遠看亮燈：HALL_GLOW 暖色光暈放在每座殿內（夜裡較亮），大殿三個正門內各一團光。
- 已確認建築模式編號（g-S-R-1、g-M-27/28、g-G-*-3、rdec*、roof-*）都還指到同一個東西。

## 11/04 晚 第 3 批：神明小遊戲共用基礎
- 飾品多一格「嘴邊」：eq 變成 [頭, 手, 嘴]（舊手機只送兩格也能讀）；ACC_MOUTH[id](g) 畫嘴邊飾品、ACC_BUILD_HAND[id](g) 畫新的手持飾品（掛在頭的 (0,-.08,.25)、右手）。背包飾品分頁多「嘴邊」。
- 扭蛋幣 bag.gacha：背包上方顯示（標示扭蛋機尚未開放），寫進造型代碼／取回碼（最後 8 bit，舊代碼讀成 0）。
- gameReward(g,accId)：第一次過關給飾品並戴上；之後每天每個遊戲給 1 枚扭蛋幣（bag.gd[g]=台灣日期）。主委「重置今日」會清 bag.gd。
- godGameWin(g,ms,accId)：過關畫面（時間、獎勵、排行榜）。伺服器 /lb：每個遊戲每人最快時間，前 20 名（GET ?g= / POST {g,t,name,id}），測試版 mock 也有。
- 遊戲代號：wenchang、tudi、guanyin、zhusheng、doumu、jiutian、dizang（GOD_GAMES）。

## 11/04 晚 修正
- 測試頁媽祖一直沒出現：模型 js 的變數名是 GLB_MAZU / GLB_MAZU_LITE，頁面卻找 MAZU_LITE_B64，已統一。媽祖下載順序最先（lqPri -1），輕量版到了立刻接著下載完整版。
- 偏殿後門移到路線上（x=SHXC），跟往文昌殿／福德祠的圓門、文昌殿／福德祠通往廟埕的門（也改成圓拱門 MOON）三道對齊；後門旁的窗戶拿掉。路徑 doorPts、walkable、camOK 一起改。
- 室內地板反光：floorsPlain 對 floorTex 地板用 Phong 高光（shininess 45、specular #b0906a），沒有多加燈或貼圖。
- 後殿加深 4.5 m（RH.z1 -43.5 → -48，RH_WALK）。主委存的後殿屋頂位置（z > -39.5 的舊配置）套用時自動往後移、拉長。
- 後殿格局比照前殿：觀音在中間神龕；註生娘娘、九天玄女改成兩側獨立神龕（±7.9，像玄天上帝／關聖帝君）；神龕兩側的空位留給之後的神尊。
- 土地公・尋寶（GOD_START.tudi=thStart）：園區戶外隨機可走的點（C/B/K/P 區，離玩家 12 m 以上）立金色光束，計時開始；走近點光束（station "treasure"）→ 鏟子挖三下、泥土飛、寶箱跳出打開。內容：平安幣 42%（30~120）、臭襪子 24%、魚骨頭 24%、扭蛋幣 10%（每天最多一次，bag.gd.tudiG）。排行榜時間＝開始到開挖。神明面板有「開始遊戲」「排行榜」鍵（GOD_PLAY / GOD_START）。
- 註生娘娘・哄睡（GOD_START.zhusheng=playLullaby）：按住搖得用力、放開變輕，金色指標要停在會移動的粉紅區；在區內累積睡意，區外累積「快醒了」，滿了寶寶哭醒（扣睡意）。睡意滿＝過關。獎勵飾品 pacifier（奶嘴，嘴邊，冒粉紅愛心）。測試用 window.__zs() 讀狀態。
- 後殿觀音放大：神龕柱子 PH 4.4→5.2，中間加紅金台座，觀音 3.9（神龕內單位，約 3.3 m），是後殿最大尊。
- 文昌殿／福德祠：GH.H 4.8→5.6（跟偏殿一樣高），神龕在建築配置裡最大 1.1 倍（buildApplyOne 限制 g-G-*-3），燈籠換成崁燈 downlight()，連接段天花板和外牆補滿。
- 室內地板改成約 2 m 的大塊石板（有淡淡接縫和石紋），反光調弱（shininess 28）。
- 九天玄女・八卦迷宮（GOD_START.jiutian=playBagua）：每次隨機生成 9×9 八角形迷宮（從中心深度優先挖），起點＝離中心最遠的格，5 個坑放在不在正解路上的死路。手機傾斜（deviceorientation，iOS 在按開始時要權限）或手指拖曳控制彈珠；掉坑回起點。獎勵 peachsword（桃木七星劍，手持，身邊兩條仙女飄帶 av.ribbon）。測試用 window.__jt() / __jtPush()。
- 觀音菩薩・接福水（GOD_START.guanyin=playFushui）：5×6 木水道，每次先隨機鋪一條從寶瓶（左上，從左邊進）到雙手（右下，往右出）至少 12 格的路，其餘格隨機，全部隨機轉向；點格子轉 90°，水即時流過接通的格子。獎勵 bamboo（受祝福的竹葉，嘴邊，全身閃亮粒子）。測試用 window.__gy() / __gyTap(i,j)。
- 地藏王・記憶碎片（GOD_START.dizang=playMemory）：public/ghost1~14.webp（主委給的 14 張小幽靈圖），5×5 有凹凸的拼圖，可雙指或＋／－縮放、拖空白處平移；放到正確位置附近會吸住。bag.dz.done 記錄拼過哪幾張，滿 10 張不同的給「小幽靈」（第 4 個飾品格 pet，飄在肩膀旁發光，buildGhostPet）。每次過關照共用規則給扭蛋幣（每天一次）。
- 飾品格現在是 [頭, 手, 嘴, 夥伴]。嘴邊飾品位置往下移到嘴巴；竹葉改成一片長葉子咬在嘴角（像 RO 的草葉）。
- 仙女披帛改成兩條細絲巾掛在肩膀、繞過頸後往上，尾巴往後飄，粉紅到紫色漸層（vertexColors）。
- 龍泉水：龍嘴噴出流動的水柱落進水池，有水花和漣漪。

## 11/04 晚：八卦迷宮重做、披帛、竹葉
- 九天玄女 `playBagua` 重做：真正的八角形同心環迷宮（每環每邊格數 PS=[0,1,2,2,4]，往外加倍，環與環的門口才不會被牆端擋住），獨立 WebGL 畫 3D 木盤（八卦金爻、太極、坑、彈珠、會跟著傾斜的盤面）。
  - r128 的 hex 顏色當線性讀，盤內顏色都過 `LC()`（convertSRGBToLinear），不然整片泛白。
  - 彈珠半徑 MR=.2（再大會卡門口）；`__jt()` 回傳 way（格心＋門口中點）與 segs，機器人 t_jt4.py 約 50 秒走完。
  - 「📱 用手機傾斜」按鈕：點了才要求 iOS 權限；1.5 秒沒收到訊號就提示改用手指拖曳（claude.ai 測試頁的 iframe 可能收不到）。
- 仙女披帛：肩後拉寬，繞頭一圈像光環（`half()` 弧線，n=72 段）。
- 受祝福的竹葉：改成一般大小的葉子、往下垂。

## 11/05 凌晨：文昌寫字、斗姥眾星歸位
- 竹葉再往嘴裡塞 1/3（葉子各部位 x 往內 .05）。
- 文昌帝君 `playWenchang`：每局從 WC_POOL 抽 3 字，米字格宣紙上描紅，限時 60 秒。判定用 72×72 遮罩：字被墨蓋到 ≥62%、墨跑出字外 ≤30% 就過，蓋紅圈 ✓「100分」。逾時跳「再寫一次」。測試鉤子 `__wc()`、`__wcAuto()`。
  - 獎勵 `wenbi` 文昌筆（ACC 末端新增）：毛筆＋紅緞帶兩條尾巴飄、身邊浮出紅色 ✓／100分（`WB_TEX`）。
- 斗姥元君 `playDoumu`：60 秒 8 顆星。第一段把星圖需要的形狀（愛心／星星／方塊／三角／圓圈，`DM_KIND`）拖進左下籃子；流星會撞掉手上的、雲飄過遮住、打雷讓你掉。第二段北斗七星＋北極星的洞，拖進對的形狀就點亮。全亮：天空變亮、光芒、「眾星歸位・斗姥元君 賜福」4 秒後結算。測試鉤子 `__dm()`、`__dmAuto(n)`。
  - 獎勵 `starwand` 星星法杖：頂端旋轉發光星星，5 顆小星繞身轉（`av.orbit`，換掉法杖會移除）。
- ACC 目前 11 個（上限 15）。

## 11/05 凌晨（二）：地板凹凸、評分變嚴、特效、哄睡美術
- 室內地板加 `floorBump`（bumpMap，scale .045，只套在亮面石地板）：接縫下凹有倒角、石板微傾、小坑與細刮痕，反光會被打散。
- 文昌寫字評分改嚴：墨線遮罩寬 M*.075；整個字蓋到 ≥80%、字切 4×4 區每一區（≥12 像素的）都要 ≥60%、跑出去 ≤25%。限時改 90 秒。`__wcAuto(frac)` 可只描上半部測試（應該不過）。
- 文昌筆特效改成紅色圈圈粒子（`RING_TEX`），不再浮 ✓／100分。
- 星星法杖：拿掉光暈，改 7 顆大小不一的實心亮星繞身（`STAR_CRISP` 五角／四角）＋一路灑下小星星粒子。
- 註生娘娘哄睡換主委給的美術：public/zs-*.webp（竹架、搖籃、吊環、ZZZ、懷錶、雲朵指標、直條、紫／紅橫條），白底去背（cut.py：從邊緣洪水填充＋白色轉透明，封閉白洞另外判斷）。橫條、直條用三段切片拉長，兩端花紋不變形。測試頁要把 zs-*.webp 一起發佈。
- 神明對話點（stations 的 approach）改成每 1.5 秒依香爐實際世界座標重算：`fixGodStations()`，香爐前方 1.2 m（玄天、關公 .86），面向神桌。原本建造模式移動神桌後對話點留在原地（財神偏 2.6 m、月老 2.1 m）。媽祖、天公、虎爺不動。
- 地板磁磚統一大小：`floorUV()` 依每塊地板的實際尺寸重算 UV（不動共用貼圖的 repeat），室內石板每 4 m 一循環（2 m 一塊）、戶外地磚每 4.4 m 一循環（55 cm 一塊）。clone 幾何時保留 parameters（建造模式會讀）。
- 戶外地磚加 `yardBump`（8×8 接縫下凹、每塊微傾、小坑），Phong shininess 14、specular #2e2820、bumpScale .06。

## 11/05 早上：省電第一批、音樂、隱藏人群、面板不跳頂
- 音樂重寫：每首歌（main/rear/cat/fw）各一個 audio、各自 gain（`TRK`/`TRG`/`MIX`），換區 2 秒交叉淡入淡出、不重新載入、不跳段；進出後殿要停留 2.5 秒才換（`rearDwell`）；`trkPrime()` 在下一次點按時先把快要用到的歌靜音啟動（手機規定要在點按裡 play）；`musicTick` 內有卡住偵測（3 秒不動就推一下、7 秒重新載入接續）。music/rearsong/fwsong 轉成 96kbps（約省 25%）。
- 贊助牆燈點批次化：`bulbBatch()`（每面牆燈泡一個 InstancedMesh＋光暈一個 Points）、`speckCloud()`（火花、金粉）；點的大小要乘 `PT_FOV()` 才跟原本 sprite 一樣大；遠離贊助牆（>45 m）不更新。實測看贊助牆 1300～1430 次繪製 → 150～220 次。燈泡球面 10×8 → 7×5。
- 遠處人群變色：`crowdMat()` 在別人身上的材質加一段 shader，8 m 內原色、24 m 外變深紫人群色（`FARCROWD`），每 2 秒補新來的人；不多畫任何東西。
- 隱藏其他玩家現在連示範跪拜的人一起隱藏（主委要求）。
- `openSheet` 重畫同一個面板時保留捲動位置，不再跳回頂部。
- 功能整理：設定頁改成「畫質 → 流暢度 → 下載到手機（預先下載＋加到桌面）」，效能面板和綠點測試只有主委（me.sp）看得到；預先下載清單補上 rearsong、ghost1-14、zs-*。
- 訊息合併：右上「公告」改成「公告與訊息」面板＝公告＋主委的回信（未讀回信也讓公告鈕亮）＋寫留言給作者（聯絡作者表單有「← 公告與訊息」返回）。左上的「聯絡作者」「主委回信了」兩顆浮動按鈕藏起來（元素還在、display:none，舊程式不會報錯）。
- 清舊程式：贊助牆已拿掉的探照燈殘留、臭香腸沒用的台詞、殿別面板標題統一。

## 11/05 中午：搖桿、文昌評分、盆栽、龍泉水、燈下光圈、小幽靈模型
- 小遊戲關閉時 `inputReset()`（搖桿、按鍵、畫面拖曳/雙指、pointer capture 全清，0.3 s、1.2 s 再清一次）；搖桿收到新手指時先放掉舊的。
- 文昌寫字改判定：字切 5×5，每格都要有墨（粗筆刷 M*.12 判定，不用回頭塗滿）＝寫完；寫完立刻給分＝墨落在紅字內（含 1 格容差）的比例 0–100。三字平均分在結算時顯示。
- 後殿前盆栽 x 改 ±7.1/±9.0/±18.5，不擋龍門虎門與太歲殿／地藏殿門。
- 龍泉水：水柱改不透明、口細下粗（半徑 .10→.22），一路延伸進池水面下，蓋住模型原本雕的石水柱。
- 燈下光圈 `lanternPools()`：改米黃色、範圍大（半徑 4.2–11 m）、鐘形淡出；用往下射線找燈下真正的地面高度（只算大面）；黃燈籠模型（`lanternBody`）也算；模型載入後 1.5/6/20/60 秒重算。夜晚亮度隨 `_dn.night`。
- 小幽靈寵物換主委的模型：原檔 64 MB／約 200 萬面 → gltfpack 縮成 public/ghostpet.glb（35 KB、約 3 千面）與 -lite；`lqPri` ghostpet=0。
- 待確認：重疊的窗戶（14 個八角花窗拍過沒看到重疊，等主委截圖）。
- 小幽靈：自發光加強（emissive .75、不受色調壓暗）、光暈放大，身邊持續飄出白／淡藍／淡紫小光點。
- 燈下光圈太亮（手機上一串燈籠疊成白光）：3.5 m 內的燈籠合成一個光圈，亮度降到夜間 .22。
- 舊的紅色格子窗全部拿掉：正殿兩側牆改成實牆（WIN 不再開洞、陽光光束取消），偏殿 `win()` 改成把開口補成牆。八角花窗保留。
- `wallBricks()` 改寫：所有紅色、牆的形狀（厚 <.75 m、寬高都 ≥2.4 m）一律換紅磚，室內也貼（不再室內純色）。
- 金色壁磚：`goldCarvedTex` 改成方塊金磚（凸邊框、回紋角、福字圓章、四葉），加 `GOLD_BUMP` 立體刻紋。
- 斗姥眾星歸位 v2：一開始就有星圖（每局隨機 10 洞，最短連線組成星座），落下的形狀星星直接抓到同形狀的洞；雲在最上層擋視線；流星撞掉、偶爾打雷；背景傍晚紫→橘＋遠山。

## 2026-11-05 batch (games)
- 哄寶寶: removed the painted eye dots and tears (kept 「哇——」); the meter's cloud picture is replaced by a drawn gold/red arrow; zs-cloud.webp no longer loaded.
- 接福水 (playFushui) rebuilt: 6×8 board on portrait, 8×6 on landscape; start = top-right cell (from above), end = bottom-right cell (down into the hands).
  Pipes are drawn in code (tileArt) with symmetric stroke layers so every edge joins seamlessly; wood board is one cached canvas (boardArt).
  Assets: gy-bg.webp (panel removed), gy-vase.webp (stream animated via STREAM centre line), gy-hands.webp. Hooks: __gy, __gyTap(i,j), __gySolve().
- 眾星歸位: every game is 3 stages in a row (DM_LV: 8 holes 45 s sp1 → 10 holes 55 s sp1.3 → 12 holes 65 s sp1.55 bigger chart); score = total time, a failed stage restarts with its limit added.
- 拼圖: 7×4 = 28 near-square pieces; each piece cached as a sprite with a raised bevel; picture chosen + downloaded when 地藏王's panel opens (dzPrep / DZ_PRE); clock starts when the picture is ready.
- Joystick stuck after games: the god-table approach points of 玄天上帝/關公/註生娘娘/九天玄女 sit on unwalkable ground; the stick now lets you walk off a blocked spot.
- 文昌寫字: a character is scored only when strokes ≥ its hand-written stroke count (WC_STROKES) AND every part has ink; 「✔ 寫好了」 button allows one stroke short (joined strokes). Time limit 120 s. Board for wenchang ranks by total = avg×10 + 2×(seconds left of 120) — worker key `lb:wenchang:c` (old time board untouched); mock.js updated. Needs a deploy for the live worker.
- 接福水 scramble: whole board regenerated (≤30 tries, ≤0.9 s) until min-conflicts finds one where no two channels touch, no water enters, every path tile is turned wrong and ≥10 taps are needed; paths that run straight beside themselves are rejected (sideOK).
- Layout v2: BUILD_DEFAULT now carries v:2 (user's layout + 福德祠 g-G-L-1 mirrored to z 4.5 + mirrored bouquet pair). A saved layout with lower v (server or local) is replaced by the default; buildCollect saves v; worker keeps v.
- 文昌殿／福德祠: main-hall outer wall inside them gets a brick panel; their roof-clip box now spans from the main hall wall to the front wall (roof models no longer show inside).
- Indoor fill: in any room except 正殿 and outdoors, hemisphere +.42 and ambient up to .48 (eased), no extra lights.
- Download screen: background dl-bg.webp (preloaded); the 3D avatar above the bar is replaced by a 2D white butterfly with glitter dust (dlRunner, no WebGL).
- 花束: every built-in bouquet (main altar, 天公 table, every side shrine) uses bouquetStd — the size/turn of the chair's 文昌帝君 pair (2.561×2.8×1.8, left +.468 rad, right −.055). The added huashu items were removed from BUILD_DEFAULT (now v:3) since the shrine's own pair is placed there.
- Fireworks: FW_SHOWS — 0 經典 (218 s, fwsong.mp3), 1 春櫻 97 s (fw1.mp3), 2 龍騰 126 s (fw2.mp3), 3 眾神 186 s (fw3.mp3); fwProgramN(sh,seed). New pieces: wheel events (吊車 hang / 風火輪 rise), giant, tail (sk 4 coloured trails), strobe (sk 5), god (fw-gods.json, 13 line-art gods traced to points; random god per show, fired alone after the climax). Chair picks a show + closing words (≤24 chars, FW.txt → #fwEnd vertical text). Server starts shows 10 s ahead (el<0) so phones fetch the song (countdown banner .fw-count). Worker /fireworks body {sh,txt}; hall stores {seed,at,sh,txt,len}.
- 巨型菩薩像: statue.glb (5k tris, 512 px, from the user's bodhisattva model), 42 m at (0,0,-65) behind the 後殿, MeshBasic (always bright, no fog) + soft additive halo; loads last (lqPri 3).
- Statue lighting: floodlight baked once into vertex colours (3 ground lamps in front, falloff with distance, faint moon fill), unlit MeshBasic + vertexColors; 3 faint additive beam cones + lamp boxes. Halo removed.
- Moon: MOON_S (canvas sprite + soft glow) low over the rear of the temple, opacity follows _dn.night.
- Fireworks look: stars drawn as instanced streak quads (fwStreak; points no longer drawn). Per-star streak amount fwTr/FW_TR (FW_TRK per shell type: chrysanthemum/willow/kamuro/tail/palm long lines, peony/ring/heart/smile/strobe/twinkle/god round). Softer individual fades (life ±20 %, smooth alpha). New types: smile, bees (亂飛), kamuro (銀柳), cloud (七彩祥雲), twinkle, huge (超巨大). Wheels spray 360° outward, colour per turn. God: palette per show (FW_GOD_PAL), sk 9 slow twinkle-out, always the last shot; closing words 5.2 s after it (fwGodEnd).
- Layout: fwLayout moves high shells behind the temple (z −16…−28), centred ones above the statue, god at (0,60,−80); fountains/mines/fans/wheels/low shells on side pads (x ±26…, z −5). Show sky: night .38.
- Music: show song not looped; STALL watchdog leaves the fw track alone; resync only if >1.2 s off, every ≥6 s.
- 湖畔賞煙火 (LAKE): lake at z 66–114 in front of the temple, cherry trees (blossom points), stone lanterns; camera fixed at (−6,3.6,118). Still-scenery reflection rendered once (lakeReflect, 512² RT, projective texMat); fireworks mirrored live by a flipped copy of fwStreak masked with stencil. Foreground out-of-focus blossom cards + petals. Button 🚃 搭車去看煙火／搭車回廟裡 (trainTo: black overlay, 搭車中…, synth train 3 s). Available from countdown on.
- 觀音殿: sheer gold tied-back curtains (custom geometry + small glitter shader) replace the middle-bay swags.
- 2026-11-05 evening: shells larger/higher/brighter (fwLayout y+8, s×1.3; star size ×1.3; streak colour ×1.75); louder (fwSound k floor .5, thumps up). Silk mode: fwTr>1.5 draws a fixed-length thread behind the star (willow 5, kamuro 6.5, palm 3, silkfall 9). New "silkfall" (sk 10, 30–48 wandering stars that fall ~4 s with gold glitter). Twinkle brighter (sk 6 size+alpha pulse). God shell has no caption. Lake reflection of fireworks: wider, faint, rippling (mirror shader). Travel overlay 移動中… ~2 s, whoosh; button 前往湖畔看煙火／回到廟裡, available during countdown. Fly: flyClamp ±140, sky follows camera, far 520 when flying.
- goldCurtain(): 媽祖、千里眼、順風耳 bays and the three 觀音 bays. wallBricks also tiles 1.2–2.4 m pieces (the walled-in window strip in the 偏殿 front walls).
- 山門 at z 53.7 (under the chair's roof3): brick walls, arch passage, lanterns, uplights, plaque, stone lions. Sponsor wall unchanged.
- Bag: acc-icons.webp (starwand, ghost, wenbi, peachsword ribbon, bamboo leaf, pacifier) via ACC_IC2 in bic().
- Correction: the 山門 I built is removed. The brown building outside (hallSil at z 54 under the chair's roof3) is now litHall(): brick walls, arch passage with gold trim, plaques, pillars, lanterns, uplights, pool lights, stone lions outside.
- しだれ柳: sk 3/8/10 stars lay down segments along their path (20/s, life 3–4 s, velocity×.2 so each segment is a short streak) → curved hanging lines. "silkfall" is now a huge gold weeping willow (40–70 stars). Willow 70 stars, kamuro every 3rd. Straight silk threads removed (FW_TRK willow/kamuro/silkfall 0, palm/meteor 1). Smiley shells removed from the shows.
- Demo people: leave/arrive at walkable spots by the courtyard balustrade (botExit) and shrink away / grow in over .55 s (botVanish, growT) instead of popping; log-offs also shrink. Lantern floor pools warmer yellow (#ffc95a).
- Pretend players log off instantly again (no walking off); arrivals use placeBot. Warmer floors: hemisphere ground #5a3a14, ambient #6e4c22 (.26 base), pools #ffb53a opacity .12–.32. 偏殿 bagua window lowered to y 3.82 (1.05 m). Roof clip boxes for 偏殿／文昌福德 now reach 0.6 m above the ceiling. Build mode: rotation step choice (BUILD.rstep .5/1/5/15/45°). Peach-sword icon drawn (acc-icons slot 3).
- Fireworks: low show (fountains, mines, fans, wheels, low shells) launches from the temple roofs (fwRoofY raycast, cached per 2 m); big shells ×1.6 and kept out of the statue column (|x|≥17) or high above it (超巨大 at y 92); god at y 74; bigFan (17-tube fans ×2) several per show; colour more saturated; kamuro thinner; 七彩祥雲 removed; finale no longer moves the camera. Lake: one viewpoint per show (LAKE_VIEWS), longer lens (fov 47 portrait / 34 landscape).
- Restored: main-hall lattice windows (WIN openings, gold-framed) and the sunset shafts through them; the middle-door board is red wood again (wallBricks back to ≥2.4 m pieces, plus userData.brickMe for the 偏殿 walled-in window pieces only).
- Fireworks: 🙈 隱藏介面 button (body.fwclean hides all UI and name labels; faint 👁 top-right brings it back; auto-off when the show ends). Weeping willows: 60–110 stars, life 7.5 s, longer slower trail segments (life 4.5–6 s), FWN 36k (16k low); silk() fires 5–6 willows in a row at once.
- Camera can tilt up (camPitch down to −0.9: camera stays, rotateX up); lake view tilt up to .6. During a show the normal view widens to fwFov (≤96°). Blinking stars (twinkle/strobe) smaller, no over-bright/size pulse so they stay sharp.
- Statue rebuilt at ~27k tris, 1024 px texture (statue.glb ~385 KB). Show view/lake: drag direction no longer mirrored. While a show is on, rendering goes to full device resolution in any view (DRES.fw); star size ×1.3, round heads narrower.
- Chair tools: 📷 記錄視角 (copies MZVIEW camera code) and 🌫️ 除霧 toggle (local only, survives lake trips).
- 天燈 restyled: palette SL_PAL (cream/amber/rose/lavender/pink), unlit paper lit from the flame (bright bottom), soft halo, size variety, cached textures; mass release 70 lanterns + SLFAR (one Points cloud of 220–520 distant lantern lights rising for ~110 s).
- Fireworks viewpoints: FW_SPOTS numbered (1 廟頂上空 = chair's MZVIEW, 2 湖畔 = per-show lake view); 🎥 切換視角 cycles 自由→1→2→自由 with the 移動中 overlay. 🔭 廣角/標準 toggle (FW_WIDE) for every view. Spark streak width capped in screen space (no smears from roof-mounted fans near the camera); sharper edges. Main-hall windows: wall pieces between windows bricked (brickMe); the brick panel that covered the windows from the 文昌/福德 side removed. Sky lanterns: no lid. Chair speed also speeds fly up/down (and new 8× step).
- Fireworks round: whistle sound removed; ring = 3 nested rings + pistil; dring → fourcolor (quarters in 4 colours); sk 11 colour-cycling stars (35% of peony/chrys/twotone/crossette/multi/glitter, plus giantcc); every 巨型 randomly giant/giantcc/giantduo/giantwillow in contrasting colours; megaSenrin (8 big 千輪 at once over the whole sky); sweep (roof cake sweeping L↔R with colour change); wheels merged into symmetric rows of four, fixed at y 17, longer sprays. Spark width ∝ 1/dist^0.75 (far bigger, near finer), uGain dims in wide views. Viewpoints: no free option (🎥 看煙火視角 → 1 → 2 → 1…); ✕ leaves the viewpoint and ends the sparkler; after the closing words you're taken back automatically. Courtyard yard plane 50 % larger (78 × 1.5 length).
- trainTo busy flag is now a timestamp (free after 2.1 s even when timers lag) so ✕ and auto-return always leave the viewpoint.
- 11/06 batch: 虎爺 is the 14th censer (清香 pack = CENSER_ORDER.length). ⚡ 一鍵參拜 (#autoBtn, autoWorship): buys what's missing at the shop, then walks every censer in order — bow, plant, 平安符過爐 (3.6 s) — clears offerings, burns 金紙; tap again or joystick to stop (arrivedCheck sets AUTO.arrived instead of opening sheets). 月老紅線 is now accessory `redthread` (own `wrist` slot, threadOn(); floating hearts in accTick; icon cell 7 of acc-icons.webp). Ten modelled hats (hats.glb named nodes, HAT_FIT sizes, hat-icons.webp rendered from the model); save codes carry accessories past 15 in a 6-bit extension after 扭蛋幣. Giant statue = user's new model (statue.glb 30k tris / lite 22k). Boundary: drawn white stone balustrade (instanced) on both sides, the back and the front either side of an 17 m gate; weiqiangfar model no longer used. Courtyard tiles warm terracotta; hemisphere/ambient back to live values; yard tile repeat 17.5×10.5. Mass lantern release: far cloud forms a diagonal Milky-Way band, near lanterns drift back over the temple. Wheels: one row at a time ≥28 s apart, 6.5 s, every nozzle its own changing colour; ring/dring shells mapped to fourcolor/twotone; 55 % colour-cycling; streak width cap .0052, colour ×1.6 (less white blow-out); one soft additive halo sprite per burst (pool of 28). 偏殿 bagua window .86 m at y 3.72. 註生娘娘 art preloads once you are behind the main hall. Build mode: 櫻花樹 (makeSakura, seeded by the item id so every tree differs).
- Chair (me.sp) always owns every accessory in ACC, so anything new shows up in the chair's bag automatically (accState + renderChairBtn).
- 11/06 later: hats sit on the head (HAT_FIT y lowered; the head top is ~.06 above the head origin), 月老紅線 = red cord + glowing pulsing heart charm (makeRedThread; floating hearts removed), sparks drawn as round sharp dots with a fading tail (fragment uses distance to the trail segment; width .001–.0036), halos fainter, giant's strobe crown fewer/coloured (no more white disc), 🔭 button gone — pinch / wheel zoom (FW_ZOOM 1–2.8) while a show or viewpoint is on, giant statue rebuilt at 132k / 66k tris.
- 11/06 afternoon: fireworks — uMinW floor on spark size scaled by fov + brighter core for tiny sparks (uGain back to 1); lake reflection fixed (mirror material was missing uGain); show sky night .6; random pitch/length per bang (fwThump); 彩千輪 sub-bursts bigger/contrasting/longer; 銀柳 (kamuro) twice the strands and more of them; "giant" = four-colour chrysanthemum (no white strobe crown), giant/huge star counts down; gerbs bottom/top opposite colours cycling; new `fanjet` (9-nozzle continuous fan on the roof); god climbs in 1.9 s and goes up earlier (春櫻 82.6, 龍騰 106.8); 眾神 ends with godRows(163.5): all 13 gods in rows of 4/4/5 (gs .5, keep:1 events skip fwLayout), decoration at the sides and low; 🚪 退出看煙火 button while in a viewpoint. ⏰ 定時活動: Lobby `/schedule` (chair key) + DO alarm runs fw / mkOpen / mkClose (daily repeats); runFw/runMarket shared with the chair buttons; test page keeps the timetable in localStorage. Accessories: threadOn no longer needs bag.redThread (chair can wear it), bigger glowing heart; star wand held upright a quarter up the staff; ghost circles its owner; bag details/actions open inline under the tapped item's row.
- 11/06 evening: shells also go up in the middle of the sky (40 %: x ±10, y 52–62, z −30…−38), a gap filler adds centre shells wherever 3 s pass with <2 shells, nothing high bursts from 4 s before the closing god until it fades; one god at the end (gs 1.35, y 80); 春櫻 pink 銀柳 fills (willowFill, e.pink; pink trails), 眾神 ends with silver 銀柳 fills low then one god at 171.2 (all done by ~185 s); giants bigger and start slightly opened (no white-hot first instant); shader colour ×1.3, white core .1, alpha cap .82, halo no longer whitened. Gift to 全伺服器: /gift to:"all" stores GA (last 20, 14 days), /gifts returns them, page remembers taken ones in bag.gaSeen; hall giftping {all:1}. Gift ids now keep underscores (hat_*).
- 送給全伺服器 now has two modes: 🌐 所有玩家 (stored 14 days, GA) and 🟢 只有現在在線上的人 (/gift to:"all", online:true → hall giftping {all,gift} → clients get {t:"giftnow",g} and apply once; nothing stored).

## 11/07 凌晨（本帳號）
- 土地公尋寶：每天 3 次（bag.gd.tudiN，主委不限）；TH_LOOT 加「big」500 幣 5%。
- 日夜循環：todPhase 一天 24 分鐘（TOD_LEN=1440）：白天→黃昏→夜→清晨；天空 shader 白天加白雲；測試可設 window.MZ_TOD=0~1。
- 畫面濾鏡：設定「畫面濾鏡」關閉／柔和（預設，低配預設關）／電影感；CSS filter + #vig 暗角（FLT、fltApply、mz.flt）。
- 靜思禪院（ZEN，常數在 RS 後面，模組在 cushions 後面）：後埕左牆 z=-27.6 開門（牆分兩段），石欄杆留缺口，紅色拱橋（groundH 讓人走上拱橋、禪堂地板 .55）、小溪、石燈籠、竹籬（X -76…-26.2, Z -50…-6）。禪堂四面無牆只有柱子、上方紙窗、欄杆；「靜心」卷軸掛西側中間；50 個坐墊（SEATS 後 50 個，.zen/.face，盤坐姿勢在 Avatar.update 的 zenK）。鏡面地板：只在人進禪堂時把 ZEN.g（layer 3）鏡射畫進 RT（zenMirror）。樹：instanced 葉片卡（ZEN.leaves），晚上 zGlow 發光；在庭園內時燈光偏暖紅、殿內變暗（zenTick 在 dayNight 之後調）。庭園只有鏡頭靠近才畫。原本 g-X 圓球樹在 x<-26,z<9 的在 mergeStatic 前隱藏（zenHideTrees）。zone "Z"、ZLINK B↔Z、doorPts 走門→橋→石板路。音樂：x<-23.5 也算後殿音樂。遠端玩家 x 範圍放寬到 -78。
- 🎼 煙火編排器（FWED，主委工具「煙火編排器」）：選歌→進看煙火視角；播放時點天空＝那一拍在那裡炸（火箭提前發射）；26 種（FWED_TYPES，圖示會動、▶試放）、大小 4 級、隨機／配色、左右對稱、復原、刪除、拖動、時間軸、✔檢查（主委四條規則 fwedCheck）、💾存檔。節目 {id,name,song,len,n,ev:[{t,ty,x,y,s,c}]}；fwedEngine 轉成引擎事件（keep:1）。伺服器 Lobby /fwc（GET 清單／?id=、POST 存或 {del}，要密碼，最多 20 場、900 發）；/fireworks 與 /schedule 多收 cu（自訂節目 id），Hall 廣播 {t:"fw",…,cu}，手機 fwStart(…,cu) 會先抓節目。測試頁存在 localStorage mz.fwc。已用 Node 模擬測過伺服器；跨手機要部署後測。
- 新帳號的測試頁：https://claude.ai/artifact/RBTUGkpRZg1i8AWxyUH4bt（.glb 不能放，模型用 -model.js；一次最多 64MB，分兩次發佈：先輕量版和其他檔，再完整版 -model.js）。
- 11/07 01:00 後：禪院樹色不規則（鄰色、少量綠、內深外淺）＋每棵 2–4 根樹枝；拱橋改木頭；禪堂地板深咖啡（鏡面帶咖啡色）。編排器加「低空扇形噴射」fanjet、「風火輪」wheel（掛在 z=-6）、「沖天線」skyline、「螺旋升空」spiral（引擎新 kind "spiral"：繞圈上升拖尾後開花，R=0 就是直線）；金色瀑布線條加倍；巨型變色更久更亮；星閃變亮會閃。編排器不用瀏覽器 confirm/prompt（測試頁框架會擋，之前「離開」沒反應），改頁內 fwedAsk。禪堂音樂：玩家可選（ZEN_SONGS，按鈕 #zenMusicBtn，track "zen"，存 mz.zenSong，預設後殿音樂）。搖桿卡住防護：整頁 pointerup/touchend 都會放開搖桿，切到背景也會。
- 11/07 02:30：禪院木橋和禪堂地板原本被 floorsPlain（地板統一換材質＋白色自發光）變灰，加 userData.keepMat 排除；樹往外移（禪堂外圍留 2.6 m 空帶），樹變高（樹幹 1.6–2.4、樹冠拉高）讓窗景仍然滿。
- 11/07 02:40：禪堂掛軸換成主委的圖 public/zen-scroll.webp（含掛繩，雙面，掛在西側橫樑），測試頁要一起發佈這個檔。
- 11/07 03:10：天氣（WX，wxTick 在 dayNight 之後）：晴／陰／風大／雨／雷雨，依時間每 6 分鐘自動換（wxAuto，全服一樣不用伺服器），主委工具「🌦️ 天氣」可指定 20 分鐘（Lobby /weather，Hall /wx 廣播 {t:"wx"}，手機每 2 分鐘輪詢）。雨：相機周圍 LineSegments（室內不下）、戶外地板變濕變亮並用一次性 CubeCamera 反射（WX.wetMats）；雨天戶外假人回家、新假人在室內（botSpot）。雷雨：閃電（天空 flash uniform＋燈光）＋合成雷聲（wxThunder）。風大：花瓣樹葉 Points、偶爾報紙／塑膠袋／鋁罐飛過（wxTrash）。聲音全部用一段雜訊 buffer＋濾波器（雨、風有陣風）。測試：window.MZ_WX="storm"。
- 欄杆外：地面改草皮（outsideGround），種櫻花（SAKURA：近處 87 棵細緻、外圍 230 棵大葉片，共約 9000 片，兩個 instanced draw），g-X 圓球樹與外面的深色錐形樹都拿掉。
- 禪堂音樂按鈕（#zenMusicBtn）要直接 onclick：data-act 只在 sheet 裡面才會被處理。
- 11/07 03:40：影子（shadowTick：人物圓影依太陽方向拉長、櫻花樹草地上的影子、sunLight 跟著轉；陰天變淡；夜晚還原圓影）。人數自動模式改成：真人 >60 只顯示真人，≤60 加約 20 位假人（autoCrowd2）。禪堂屋頂加瓦片貼圖（每面依方向算 UV）。雨天：戶外假人「走回家」（leave，不再縮小消失）、戶外的人都撐傘（umbTick，共用幾何、8 色）、貓咪躲雨（CATS.rainHide）。風：葉片／櫻花用 swayPatch（vertex shader 依高度搖晃，SWAY.w 跟風力）。櫻花樹改成野生感：大小高低、樹冠扁長、歪斜、成叢分布。
- 11/07 03:50：天氣改成「一天一種」：每天台灣時間 06:00–11:00 之間隨機一個時刻換（wxAuto/wxDay/wxHash，全服一致）。雨天：鐵口直斷攤（FTB.g）和兩位收驚阿嬤收起來（WX.shut；點了會提示躲雨），排收驚的假人也會離開；戶外假人 45% 機率陸續走回家。傘：八片傘面、傘骨線、舉傘的手（Avatar.update 裡 umbArm）。
- 11/07 04:30：
  - 禪房（INN，模組在 floorsPlain 之後；右側後埕外 x 31–55、z -40…-15）：外觀簡約公寓，前方坡道＋玻璃欄杆走廊上 2F。1F 櫃台阿姨（station innDesk：領床具、飯店說話）、榻榻米通鋪 20 個床位（要領床具，躺下才出現棉被）、日式溫泉（進水自動頭頂毛巾）。2F 4 間套房：大床可躺、床頭櫃、電視播小幽靈輪播、廁所／浴缸可坐、蓮蓬頭點了會噴水；門可鎖（#innLockBtn，離開房間或下線自動解鎖）。
  - **建築模式陷阱**：buildUnits() 把場景最上層的群組依序編號 g-區-N，新加的最上層群組會讓編號位移，主委存的配置就會去藏錯東西（禪房一開始整棟看不到就是這原因）。新加的最上層東西一律設 userData.noBuild=1（skipTop 會跳過），舊編號才不會亂。禪院、禪房、櫻花、雨、影子片都已加。
  - 欄杆外的磁磚刪除：前庭 yard 原本 78 寬、往前多出 25 m，現在只鋪到欄杆內（x ±25.6、到 HZ+YX+24），外面全是草皮。
  - 禪堂音樂／廣角按鈕修好：頁面主程式不是全域，HTML 的 onclick="…" 看不到 ensureAudio/HANDLERS/ZEN，之前按了會報錯沒反應。改成在 JS 裡設 .onclick。以後新按鈕不要用 inline onclick 呼叫遊戲函式。
  - 建築影子（shdBuild/shdPlace）：正殿、側殿、後殿、金爐、許願樹一片柔和影子，跟太陽方向走；欄杆外的東西不加。
  - 雨天：假人直接下線；只有收驚阿嬤、鐵口直斷走路回家。第一次下雨卡頓：改成 9 秒時先預編譯，反射用 64px 立方圖每幀只畫一面。傘改成 8 片小斜面＋細骨線。
  - 每日統計：頁面 statInc(k) 累積（選單 a_、按鈕 b_、地點 st_、座位 sit_、各區在線分鐘、訪客／進場），每 5 分鐘和切走時送 POST /stat（每 id 20 秒最多一次、每次 40 項、每天 300 種）。伺服器自己算的：許願、點燈、留言、紅包等 POST，和每小時最高同時在線（/set）。存 Lobby "st:YYYY-MM-DD"（台灣日期，保留 60 天，記憶體累積每分鐘最多寫一次）。主委工具「📊 每日統計」看今天、熱鬧時段、今天的許願、近 14 天。之後 NPC 互動用這份資料。
- 11/07 12:40：
  - 禪房太亮：原因是 3 顆「窗戶夜光」加亮光球放在一樓室內、白天也亮，鏡頭一靠近整片變白橘。現在只在晚上亮，在禪房裡面時關掉；溫泉蒸氣淡一半。
  - 櫃台後補牆（x=41.05，通往通鋪、溫泉各一道門，門上掛「通 鋪」「♨ 溫 泉」牌），通鋪和溫泉之間也有牆。
  - 模擬市民切開視角（INN.cut / innCutTick）：一樓時整個二樓＋屋頂消失；二樓時屋頂消失。靠鏡頭那面（或擋在鏡頭和人中間的）外牆降成 0.5 m，室內牆 1.1 m，遠的外牆保持完整。鏡頭在禪房裡不受房間限制（camOK/camRoom 看 INN.cutMode），俯角至少 .66、距離至少 6.5。
  - 通鋪：床位改成 49 格鋪滿整片榻榻米；有床具時，在通鋪出現「🛏️ 睡在這裡」→ 找最近的空位鋪棉被躺下。
  - 泡湯：進水自動換黑色短袖短褲（innSwim，style 9 顏色 0、拿掉裝備），出水換回；遠端玩家換裝訊息在泡湯時只記下不套用。
  - 鏡頭：① 焦點高度跟著腳下地面（之前固定 1 m，上二樓、上拱橋鏡頭就掉到下面）② 只剩一個 FOV 控制：之前禪院程式和主鏡頭一個要 62°一個要 55°，每幀互搶 → 抖動，已移除禪院那段 ③ 鏡頭被牆擠近時改成慢慢變廣角（camTight，最多 +24°）④ 後埕左右兩道門鏡頭可以穿過（拱門不再卡）⑤ 禪院裡雙指縮放／滾輪改成調廣角（ZEN.fovX 0–34°），拿掉廣角按鈕。
- 11/07 13:20：
  - 禪房整棟往外移 6 m（INN.DX=6）：模組裡的座標都是「房子自己的座標」，房子群組 root.position.x=DX；給外面用的 innIn/innSuiteAt/innPool/innWalkable/innRoute 是世界座標包裝（內部版本叫 …L）。建造時登記的 SEATS、蓮蓬頭、阿姨、櫃台、電視點按都已加 DX。
  - 上樓改成樓梯：在門口步道北邊（z -30.4 起步 → -40.2），上到北側平台（LZ0 -42.4）再接前面二樓空橋；不再壓在大門口上方。樓梯兩側、平台、空橋都有欄杆（白柱＋木扶手＋玻璃），可走範圍都在欄杆內。
  - 二樓地板高度修正：INN.F2 4.6→4.96（之前人站在地板裡 0.36 m、躺床時身體埋進床墊）。躺下姿勢改成身體置中、頭在枕頭上（parts z +.55），套房床位 z 改 s0+1.2。
- 11/07 13:40 報紙第一批（天后宮日報）：
  - public/paper-gen.js：產生報紙的純函式（buildPaper），伺服器和單機測試頁共用。各種新聞有多種寫法，用日期當亂數，並記住最近 80 個用過的寫法，避免重複。天氣和兩個「事件」（晴天收驚阿嬤中暑、風大鐵口直斷攤子被吹走）的公式跟遊戲裡 incHeat/incStall 一樣，兩邊要同步。
  - 伺服器：/stat 會帶名字，記每位玩家的數字（st.p，每天最多 400 人）；/nev 記有名字的事件（tudi500、pkBig）；/lb、/nmrec 有人拿到第一名就自動記一筆；GET /paper 回傳昨天的報紙（當天第一次有人要時才產生，存 paper:日期，保留 30 天），?live=1 是主委預覽今天到目前為止的版本。
  - 遊戲：進遊戲時，若今天還沒看過報紙（新玩家第一次除外）→ 黑畫面 →（瀏覽器規定要先點一下才能出聲）點一下 → 叮叮兩聲＋阿嬤聲音「報紙到囉！」→ 報紙轉著放大成全螢幕；公告裡有「📰 天后宮日報」可以再打開。彈珠台買珠子與換錢會記 pkBuy/pkCash，大額換錢記 pkBig；土地公挖到 500 記 tudi500。
  - 照片（3D 現場照）是第二批；目前照片位置用大圖示代替。
- 11/07 14:30：
  - 影子：所有戶外物件（建築模式的物件群組：石燈、石獅、香爐、旗杆、樹…）在合併場景時收集（shdCollect），每個一片柔和影子，用同一個 instanced draw；長度上限 SHD_MAXL=1.5 倍高度，人物也用同一個上限與方向；影子高度 SHD_Y=.065（之前 .024 被廟埕磁磚蓋住看不到）。
  - 雨天：合併後的地板若有 1/3 以上在戶外就會變濕（偏殿旁磁磚）；草皮淋濕變暗、變光滑，反射天空。
  - 禪房：溫泉改橢圓池＋石頭沿池邊、黑色亮面地板、L 形落地窗＋窗外彩色樹（用禪院樹葉材質）、水面第一次靠近時拍一張反射圖（CubeCamera 128）；大廳與套房地板木紋（innWood：木板貼圖兼凹凸、略亮）；大廳沙發角（可坐）、10 幅畫（inn-art.webp 圖集）、暖色紙燈＋光暈（不加真的燈）；套房開窗；每間套房屋頂分開，在房內只掀自己房間的屋頂，鏡頭只停在自己房間上方，隔間牆保持全高（看不到隔壁）。
  - 收費：通鋪床具一次 50（睡一覺就收回），套房房卡一次 100（離開房間就退房；沒房卡進套房會被請出來）；主委免費。
  - 禪房靜態物件合併成每種外觀一個 mesh（innMerge，約 340 個合成，剩約 575 個 → 之前 830）。
  - 入口：踏石路改兩排大石；牆門通行寬一點；鏡頭可以從後埕兩側牆上方越過。
  - 靜思禪院改成一直顯示（之前要靠近才出現）；禪院木橋改木紋。
  - 電腦滑鼠：在地上要點兩下才會走過去（點一下物件照常）。
  - 廟門：門扇改用主委的兩張門神圖（door-god-l/r.webp），不再等裝飾模型。
  - 報紙：黑白；頭條和第一則新聞各一張照片（開報紙時用遊戲畫面在對應地點拍）；人數改用玩家畫面上看到的數字（真人＋假人，/stat 帶 m:{sp,sHH}）；拜拜／擲筊／求籤／許願加上「常客」估計值（每小時假人數 × 次數），所以熱鬧的日子不會只寫幾次。
- 11/07 14:40：主委選單重新分組（訊息／報紙與統計／表演與活動／環境／線上人數／主委自己／測試工具）。新增「📰 報紙測試」：播放開場、昨天的報紙、預覽今天（伺服器 ?live=1）、換一份範例、範例情境（阿嬤中暑、攤子被吹走、雷雨、下雨、彈珠台破產、平靜的一天；paper-gen 的 force 參數只在測試用）、讓下次進遊戲再出現一次。
- 11/07 14:55：新增 public/about.html（遊戲介紹＋香油錢贊助頁，給金流公司審核）：部署後網址是 /about.html。黃底是待填（營運者名稱、統編、地址、客服信箱電話、服務時間、贊助金額、發票／收據方式、退款天數）。「前往付款」按鈕目前停用，金流開通後把 #payBtn 的 href 換成金流付款連結並拿掉 aria-disabled。
- 11/07 15:30（進行中，尚未截圖驗證）：
  - 報紙：照片自動調亮（auto levels）、第二張照片改成新聞旁的小圖、廣告改用主委的 10 張彩色海報（public/ads/p01–p10.webp）＋10 張版畫插圖配我寫的廣告詞（b01–b10，文字在 paper-gen.js 的 BADS）；「換一份範例」每次換日期、人名、數字、新聞組合。
  - 禪房：一樓挑高 H1 5.6（F2 5.96），一樓不再切開（只有套房內才掀屋頂）；畫改掛在空牆（大廳大張橫幅、通鋪牆、床頭上方高一點），不再蓋住門牌；溫泉內牆黑色；電視無字幕；拿掉空橋上飄的黑條；二樓陽台加屋簷；203 門口的木條移開；櫃台降低、阿姨放大 1.2 倍；套房窗邊一桌兩椅（可坐）；陽台加墊高花圃種彩色樹。
  - 坐下／躺下：鏡頭對準身體，坐定後自動轉到角色背後。
  - 每日統計：拜拜／擲筊／求籤／收驚（sjDone）／算命（ftDone）／點燈／許願＋各有幾位不同玩家（伺服器 uniq）；其他項目全部中文，沒有中文名的併成「其他操作」。
- 11/07 16:30：禪房二樓改成八間套房：201–204 在西側（門開在外面空橋），205–208 在東側（門開在室內走廊 x 42–43.6）；走廊從北側陽台進去（陽台沿北牆從樓梯平台延伸到 x 43.6，有欄杆）。INN.suites 每間有 e（東側）、xa（門那面牆）、xb（窗那面牆）、ox（東側家具位移 12.6）。innSuiteAtL 回傳 0–7，innCorr 是走廊，路線多了 b（陽台）和 k（走廊）兩區。東側房間窗外地上有 2.6 m 高的花台，樹長到窗戶高度；西側房間在門旁開小窗＋浴室霧面窗。屋頂每間一塊＋走廊一塊（suiteRoof 8），在走廊時只掀走廊屋頂。已用程式模擬走到 202 和 206，一路高度正確。
- 11/07 16:40：只部署網站：main 加了 public/about.html 與 public/about/*.jpg（5206a04），遊戲本身沒動；audio-fix 已合併這個 main，之後照常「部署」即可。
- 11/07 17:50：碰撞（COL）：場景建好時（mergeStatic）和 8/20/45 秒後各掃一次，把地面上每個實心物件（底部低於 1 m、高於 0.3 m、不是地板、不是整棟建築那麼大）的外框蓋進 25 cm 格子；座位、拜墊、床、各攤位站的位置、收驚排隊位、溫泉池保持可走。walkable() 先查格子（禪房二樓不查）。點地走路時 planPath 會在穿過物件的那一段用 A* 繞路（planPath0 是原本的分區路線）。搖桿本來就會沿著擋住的東西滑。

## 2026-11-07 晚 — 禪房／廟區一批修正（測試版 v17）
- 拱門（石獅外面那座 g-X-17）：zenHideTrees 只藏「樹」，有廟紅色的物件不藏。
- 碰撞格 colBuild 改成「三角形切 0.3–1.0 m 高度帶」：月門／拱門／門框的開口不再被外框盒子堵死（搖桿卡側殿入口、正殿側門）。長條細物件也走三角形。
- 影子 shdCollect：最薄邊 < .35 的不投影（贊助牆下的怪條紋）。側殿門口兩支投射燈拿掉。
- 下雨：磁磚反射 .32→.2；濕草地不再變平滑鏡面（roughness→.66、metalness 0、env .28）。
- 後殿／側殿後方到後欄杆鋪滿磁磚。
- 路人／跪拜假人：約一半隨機戴夜市小遊戲獎品（地瓜球／珍奶／爆炸頭／香腸／烤肉串）。
- 算命先生：臉上咖啡色魚尾紋／法令紋／斑點拿掉。
- 禪房：
  - 二樓中間走廊 1.6→2.4 m（SX1 41.6、KX1 44.0，中心仍是 42.8）。
  - 內牆（走廊側、浴室牆）平常全高，擋在鏡頭和人之間才降一半（e.drop，key 含 ib）。
  - 套房門預設關，有人走近才滑開（上鎖不開）。
  - 西側（面廟）浴室窗加窗簾，點一下開／關（innCurt:i，只在自己畫面）。
  - 樓梯平台、外走廊、北陽台加屋頂（INN.eaveM，人在下面且鏡頭比屋頂高時變半透明）；wxOutdoor 把這區當室內（不撐傘）。
  - 外牆清水模（每片外牆加子物件 skin，跟著剖面一起降）。
  - 櫃台阿姨面向大門（每幀固定 root.rotation.y=-π/2，原本被別處改成 π），身後木板掛畫。
  - 大廳灰色玻璃→三幅大畫；溫泉窗上方與轉角補黑牆；窗外的樹往外移不穿模。
- 禪房東側一樓的高花圃（連同裡面的樹）整個拿掉。
- 真實玩家名字前加「．」，只有主委（me.sp）看得到（av.real=1；me.sp 變了會重畫名牌）。
- 測試版注意：artifact 不收 .m4a，發布測試版時把 busk/*.m4a 複製成 .mp4、index.html 裡 .m4a 全換 .mp4（正式站不用）。
- 玖玖：聽得到的範圍減半（約 16 m 內，28 m 外不載入）；頭髮全黑；麥克風降到嘴的高度；原本根本沒人呼叫他的 update（不會動、方向也錯），現在 buskTick 裡固定位置＋update，彈唱時左右搖擺、點頭、靠近麥克風、腳打拍子。
- 路人跳舞：planBusk(n)——同時約 2–3 個路人走到玖玖前方隨機空位，面向他跳 25–55 秒（buskD／buskSpot）。

## 2026-11-07 晚（v19）
- 玖玖 12 首（第 12 首〈城市停電了〉新加）全部從原檔重轉，loudnorm I=-15（實測 -13.3～-14.5 LUFS，彼此一致）。BUSK.names 歌名、BUSK.order 播放順序 1,11,10,9,12,8,7,6,5,4,3,2（buskNow/buskNext）。
- 點玖玖（addHit "buskTip"）：打賞 50／100（主委免費）→ 他說「玩家名謝謝你！愛你！」；應援 → 走到他身邊空位、跳一支 loop 舞 12 秒 → 幸福感 UP（愛心飄＋音效）。走開就沒有。stat：buskTip / buskCheer。
- 禪堂音樂：先選分類（廟裡音樂／煙火／街頭藝人玖玖），進去可選單曲、單曲循環／循環播放／隨機播放（ZM，存 mz.zenMode；TRK.zen ended → zenNext）。
- 禪房：外牆壁燈（樓上樓下，晚上亮＋光暈 INN.scM/scG）；二樓窗戶晚上透出暖光（INN.glass2）；溫泉門口「湯」暖簾、通鋪門口「ZZ」暖簾；溫泉煙霧變多變明顯一點。
- 坐下／躺下：鏡頭對準身體（torso 世界座標），不再往前上方看（camSeatK）。
- 禪院：溪水做反射（靠近時拍一次 cube map）；廳內光束改成從南、西兩側開口斜照進來落在地板，不再從天上直直下來（花園裡的光束不變）。
- 修：在玖玖旁邊跳舞的路人，每輪跳完改成「幸福感 UP」，不再跑出貓咪那邊的「股市飆漲」（n.danceBusk）。

## 2026-11-07 晚（v21）
- 報紙加玖玖新聞：點播榜（bk01–bk12：在他旁邊或禪院裡聽同一首滿 60 秒算 1 次）、打賞總額（buskTipC，worker KEEP 也加了）、應援人次；下雨天他留下來唱 → 隔天頭條「街頭藝人雨中深情開唱」（失戀梗）。
- 下雨／雷雨：玖玖通常收攤（人、麥克風架、音箱都收、音樂停、路人不去跳）；約 28% 的雨天留下來淋雨唱（evBuskRain，paper-gen.js 與 index.html buskRainStay 同公式）。報紙測試加「🎸 玖玖雨中開唱」。
- 禪房小徑：兩側櫻花樹、4 支路燈（晚上亮）；戶外只能走石板小徑和樓梯口，不能繞到房子兩側和後面。
- 禪院：白色灰塵粒子只留在斜照進來的光束裡，變少變淡、原地飄。
- 坐椅子起身：恢復坐下前的鏡頭角度，起身 1.6 秒內鏡頭不往上爬（之前會跳到高空）。
- 東側套房窗邊兩張椅子改成面向大窗，坐下鏡頭在背後低角度，看得到人看窗外。
- 天氣：機率 晴 40%／陰 20%／風大 15%／雨 15%／雷雨 10%，每天早上 6–11 點之間換一次；正式站 main 還沒部署過天氣系統。
- 天氣改成跟「遊戲裡的一天」走（24 分鐘，遊戲天亮時換）：gDay/gStart/wxG（index.html 與 paper-gen.js 同公式），機率不變（晴 40／陰 20／風 15／雨 15／雷雨 10）。
  - 玖玖雨天留下來：每個遊戲日各自決定（wxHash(g*41+7)<.28）。
  - 事件仍以日曆日決定：中暑日只在晴天的遊戲日少一位阿嬤；攤子被吹走＝當天下午第一個風大的遊戲日吹走、到半夜都不在（incStallG / stallG）。
  - 報紙的天氣用 dayWx：一天裡雷雨 ≥10 次記雷雨、雨+雷雨 ≥20 次記雨天，否則取最多的那種；預報同理。
- 修：玖玖雨天收攤時，他站的位置不能再點（從 pickables 拿掉），不會再對著空地說「收攤了」。
- 算命攤被吹走時：老師傅改成站著（ftTick 跳過坐姿），點他只說「我早就算到會有這麼一天，今天只能休息一天了」，不開算命；報紙三篇內文的老師傅台詞也改成這句。
- 報紙照片：攤子新聞改從老師傅正前方拍（舊角度被旁邊的燈柱擋住），左右晃動幅度縮小；玖玖的四種新聞也有自己的拍照位置。
- 阿嬤中暑改成一週一次（每週隨機挑一天，那天只要遊戲裡是晴天就少一位）。
- 算命攤被吹走也改成一週一次（每週隨機挑一天，當天下午第一次颳大風時吹走）。
- 禪堂裡鏡頭不會跑出禪堂（camLimit 加 inZen：限制在 ZEN.hall 內、高度 FY+3.2 以下），廣角最遠就到牆邊。
- 卡頓：禪院溪水、溫泉的反射照片改成每幀拍一面（6 幀拍完，96 解析度），不再走進去瞬間卡一下；禪堂地板倒影改成隔幀更新（低配每 3 幀），每幀掃整個場景找燈的動作改成約 2 秒一次。
- 報紙：paper-gen.js 加版本號避免手機讀到舊檔；玖玖雨中開唱頭條降到大約一週一次。
- 名字、對話泡泡、主委彩字改由第二個小畫布（#lblc，最高 2 倍解析度）畫在最上層：3D 畫面為了順暢降解析度時，字不會跟著糊（LBL / lblReg / lblRender，原標籤放 layer 7 主鏡頭不畫）。在別的殿裡的人（camRoom 不同且不是戶外）名字不顯示，免得穿牆。
- 所有聲音最後經過一個輕限幅器（audioOut），音量疊加時不再爆音；背景音樂、玖玖的音量只有真的變化時才調（之前每幀重設，部分手機會有電流聲）。
- 走過禪院／禪房的拱門時，鏡頭直接穿過去，不再自動調角度。
- 溫泉煙霧減為 9 團、縮小（大片半透明圖蓋滿螢幕會拖慢手機）。
- 「睡在這裡」「鎖門／開門」按鈕移到畫面下方中間（跟看煙火按鈕同位置、同樣式，class act-mid）。
- 修：拿掉上一版的限幅器（壓縮器讓音樂聽起來快破音），改成單純總音量 0.85。
- 修：畫面忽然跳一下——自動調解析度時會呼叫 resize()，把鏡頭焦距硬設回 62/52 度；現在調解析度只改清晰度，resize 也只有第一次設焦距。鏡頭位置要大幅移動時（撞牆、拱門、廣角）改成較慢地滑過去。
- 「🎵 禪堂音樂」按鈕也移到畫面下方中間。
- 新動作（ACTS 10–13，加在最後）：🐢 趴下、🧘 坐下、😭 哭泣（雙手摀臉、肩膀抖、噴眼淚）、🩰 芭蕾轉圈（踮腳單腳、雙手舉高一直轉）。都是持續型，走動就停；路人也會隨機做。
- 修：做完動作走路腳歪——停止動作時腳、身體、頭的角度全部歸零（坐下、芭蕾、廣場舞都會留下側傾）。
- 修：凌晨轉早上畫面突然變亮——太陽位置在一天交界時從傍晚低角度瞬間跳到中午高角度；現在天亮那段（p .86→1）太陽平滑爬回去，交界前後光線數值連續。

## 2026-11-07 23:20 — 禪堂閃退修正（未部署）
- 原因推測：手機（尤其 iPhone）圖形記憶體不足。v27 起名字/對話泡泡用了「第二個 3D 繪圖面」(LBL WebGLRenderer)，加上禪堂鏡面地板、河面反射，進禪堂時記憶體與著色器編譯尖峰一起來，瀏覽器就把頁面殺掉。
- 修正：
  - 名字/泡泡改用 2D 畫布疊在上層（canvas #lblc，getContext("2d")），不再開第二個 WebGL；字一樣清楚，房間遮擋判斷不變。
  - 禪堂鏡面地板不再用 clippingPlanes（會讓每個材質多編一份著色器），改成「斜近平面」投影切掉地板下。
  - 手機 (Q.phone)：鏡面 256、每 3 幀更新；禪堂/溫泉反射 cube 64。
  - webglcontextlost：記下 mz.crash、提示後自動重新整理；20 分鐘內「自動」畫質會以低配跑。

## 2026-11-08 00:45 — 玖玖下雨走路離開、拔掉方形雕花窗（未部署）
- 玖玖下雨：先說「下雨了，今天先收攤囉！」，1.4 秒後收麥克風架和音箱，再走到 x=-22.5 才消失（跟收驚阿嬤一樣）；雨停從那裡走回來，到位才擺回架子、開唱。音符與音樂在收攤那一刻就清掉。一進遊戲就在下雨則直接不在。BUSK.ex / B.wk（pack/out/gone/back）。
- 後殿的方形雕花窗 decor "win"（正面牆兩個疊在八角花窗後面、兩側牆各一個）拿掉；用 ++dn 保留 rdec 編號，存好的配置 id 不會錯位。
- 若主委在擺設模式自己新增過「雕花窗」(decor:win)，那些不受影響，要在擺設模式刪。

## 2026-11-08 01:50 — 真人多時假人全消失（未部署）
- 原因：botWant 的名額 = 繪製上限(BOT.cap) − 真人數。真人 45 位，加上人多變慢時 BOT.cap 自動往下調，名額變 0，假人一個都不生，但人數顯示仍是 89。
- 修正：名額至少保留 floor（一般 20、低配 12、省電 6），真人再多也有假人在場；仍不超過該殿應有的假人數。

## 2026-11-08 01:45 — 部署
- main = 3b905f1（Workers Build success）。包含：天亮平滑、禪堂閃退修正（2D 名字圖層／斜近平面鏡面／手機減量／context lost 自動重整）、玖玖下雨走路離開、拔方形雕花窗、真人多時保留假人。

## 2026-11-08 01:55 — 沒名字的跪拜假人不戴小遊戲飾品（未部署）
- 只有有名字的假人（makeBot）隨機戴夜市獎品；蒲團上沒名字的跪拜假人拿掉飾品。

## 2026-11-08 02:20 — 溫泉微光（未部署）
- 不加真的燈（加燈會讓所有材質重編，手機會卡），改用：黑石地板與岩石加一點暖色自發光、水面青色自發光略增、石燈籠窗格亮起＋光暈、水底兩團青光、牆邊六團低矮暖光（additive sprites）。
- d316a07 已部署成功（main 的建置 128480278453 success；128480183785 是卡住的舊一筆）。

## 2026-11-08 04:20 — 三十個新頭飾（未部署）
- 模型：主委給的三個 glb（每個一張 5×2 頭飾）依連通塊中心切成 30 頂 → `public/hats2.glb`（貼圖 768，gltfpack -cc -kn）、`hats2-lite.glb`（貼圖 512，-si 0.6）。工作檔在 ~/hats30（split.py / merge.py / icons.py）。
- 圖示：主委給的三張圖去白底裁切 → `public/hat2-icons.webp`（一排 30 格，順序同 HAT2）。bic() 先查 HAT2。
- 程式：HAT2 陣列（id、名稱、特效說明）加進 ACC 與 HAT_FIT（m:"hats2"，w .74 y -.15；髮箍類較小）；HAT2_LIFT 名字高度。順序是存檔代碼的一部分，新的只能加在最後。
- 特效：HFX 表 + hfxTick（accTick 內呼叫，25 m 內才噴、parts>420 停）。種類：粒子（文字、愛心、花瓣、水滴、米粒、硬幣、貓掌、像素、彩紙…）、煙、地上金色光圈、固定光暈（天使光環、鮟鱇燈泡、南瓜燈）、繞頭轉（鬼火、小鮭魚、粉紅螢火蟲）。
- 戴模型頭飾時：隱藏造型自帶的帽子（hat-*）與頭頂翹起的頭髮（hair-* 內 min.y>.12 或 max.y>.4 的網格）；已烘焙的真人會重建造型（_bakeTop）。
- 取得方式：跟前十頂一樣，目前只有主委（自動擁有全部）和主委送禮。測試頁另外上傳 hats2-model.js / hats2-lite-model.js / hat2-icons.webp。

## 2026-11-08 10:58 — 部署
- main = 74d7678（Workers Build success）：三十個新頭飾（只有主委有，主委可送禮）。

## 2026-11-08 12:40 — 頭飾特效第二輪（未部署）
- 殭屍官帽：走路變殭屍跳（update 內 hop），新增動作 ACTS[14]「殭屍跳」。
- 蘋果帽臉頰紅暈發光；天使光環：模型上的光環切掉（merge.py 對 h_angel 去掉上方 34%），改成遊戲畫的發光光環（兩圈 torus + 光暈）。
- 鯊鯊帽紅色血汗、飯糰帽冒煙、電視螢幕彩條發光（加法混色平面）、扶桑花一隻蝴蝶、蒸汽龐克齒輪繞飛、壽司小魚改平面魚（頭朝前進方向）且變大、海盜金幣更多更亮、櫻花花環三隻蝴蝶、貓掌帽走路粉紅腳印、荷葉雨滴更明顯。
- 尺寸：綿羊、小惡魔加大；荷葉抬高加大；小籠包 rx .2 rz -.45 擺正；啤酒杯 w .95 蓋住後腦。HAT_FIT 新增 rz。
- 刪除鮟鱇魚帽、兇兇鯊魚帽：ACC.gone=1（保留條目，存檔代碼順序不變），各清單過濾，setAcc 視為沒戴。
- 舊頭飾特效：金鳳冠閃光、瓜皮帽紅包環繞、竹斗笠噴汗、桃花髮箍小花旋轉、鈴鐺貓耳黑腳印、虎頭帽大腳印、月亮巫師帽掛月亮、茉莉花環粉紅香氣、福氣帽紅「福」、狐狸面具長尾巴（foxTail，掛在 hips）。
- 腳印：FOOT 清單 + footTick（主迴圈），4 秒淡出，最多 160 個。
- 假人（npcs）也跑 accTick，戴的飾品有特效。

## 2026-11-08 13:20 — 報紙擴充、贊助登報、頭飾定位工具、頭飾第三輪（未部署）
- 報紙：每個夜市攤位都會上報（nmP_*/nmW_* 計數，nmStart/nmEnd），夜市人氣榜、收驚 sjDone、算命 ftDone、溫泉 sit_tub；內頁最多 7 則。worker KEEP 加 nmP_*。
- 贊助登報（主委工具 → 報紙與統計）：/sponsor（checkKey）。「今天」= 重新出刊昨天那份（paperOld:day 保留期數，rev+1）；「明天」= 寫進今天的 nw。單人模板 sponsor1、多人模板 sponsorN（條列）。頭版 white-space:pre-line。測試頁存在 mz.spTest。
- 報紙打開不卡：先打開，照片之後一張一張拍再換上（paperPhotos 非同步）。paper-gen import 版號 20261108a。
- 頭飾定位（主委工具 → 頭飾）：選帽子 + 拉桿（大小/上下/前後/左右/前後傾/左右歪/轉向/前後厚度/特效上下前後左右），用換裝的臉部鏡頭；存 /hatfit（checkKey），所有人載入時套用（hatFitLoad）。測試頁存 mz.hatfit。
- hats2 預設改用帽子下緣（rim）定位：HAT2_RIM 表（離線量），w 依下緣寬度、ox/oz 下緣置中、zs 前後拉深包住頭。
- 物品說明不再描述特效（新舊頭飾、神明飾品都拿掉特效描述）。
- 青蛙帽：多一顆「🐸 跳」按鈕（ACTS[15] 青蛙跳，hide 不出現在動作選單）。墨鏡：閃光在鏡片左下角。小籠包戴正（rx .1）。電視光往前。西瓜籽從嘴巴噴。乳牛帽：每約 10 秒合成牛叫聲（mooSound）。蝴蝶改 3D 側飛拍翅。貓腳印 ×1.5。月亮移到帽子右上。茉莉花小白花往外飄。福氣帽「吸福」：福字從四周吸進來（一半倒福）。狐狸尾巴短胖捲。殭屍跳更高。蘋果紅暈下移、拿掉平安字。

## 2026-11-08 13:40 — 帽子不再前後拉長、乳牛帽噴牛奶（未部署）
- 拿掉 hats2 的前後拉深（zs），帽子恢復原本形狀；下緣置中與寬度仍用 HAT2_RIM。頭飾定位工具的「前後厚度」仍可手動調。
- 乳牛帽：牛叫聲改成每約 2.6 秒從嘴巴噴一陣白色牛奶滴。

- 頭飾定位加「左右厚度」(xs) 拉桿。

## 2026-11-08 15:10 — 報紙大量新聞、照片預拍、贊助留言改主委（未部署）
- 贊助留言是「主委說：「…」」（單人）／「主委：「…」」（多人條列）；表單提示改「主委想說的話」。
- 照片預拍：paperPrepare 在報紙打開前先拍好（第一次彈出前 1.5 s 先拍，已看過的 9 s 後背景拍），存 mz.paperPh（key=日期#rev#種類），打開直接用。重新出刊（rev）會再彈一次。
- 新增：煙火新聞（runFw 時 newsAdd k:"fw"，寫哪一場、HH:MM、主委結尾的話）、fun 趣聞 90 則、tale 神蹟／網路社團 32 則，每天 2~4 則；中暑、算命攤、玖玖雨中各多 1~2 種寫法；online/zen/sleep/calm 多寫法。
- pickT 的 used 改成「種類:id」（舊的 id 有跨種類重複），保留最近 260 筆。模擬 30 天不重複。
- 昨日數字拿掉「最高同時在線」，最熱鬧顯示 20:00 格式。
- 乳牛帽：嘴巴牛奶噴泉一直噴。

## 2026-11-08 15:40 — 彈珠閃退：記憶體洩漏修正（未部署）
- 根因：Avatar.dispose 只從場景移除，烘焙的身體幾何、名牌、對話泡泡貼圖都沒釋放；泡泡到期也只移除不 dispose。假人來來去去、一直講話，記憶體只增不減，玩久了（彈珠一玩很久）手機就關掉頁面。
- 修正：relSprite（貼圖+材質+canvas 歸零）用在名牌、泡泡；dispose 釋放 skinBake 幾何與頭飾特效；小遊戲關閉時 canvas 歸零（iPhone 才會真的放掉）；報紙照片 canvas 歸零；tone 每 0.25 秒最多 24 個。
- 驗證：模擬 20 個假人建立/移除 5 輪，舊版每輪多 ~20 貼圖、~17 幾何；新版每輪 ~1~2。

## 2026-11-08 16:00 — 玖玖歌聲可以自己關（未部署）
- 聲音面板多一條「街頭藝人」音量（VOL.b，bVol()）；0 = 完全不播、背景音樂也不再為他壓低。點玖玖多一個「我不想聽他唱歌／我想聽他唱歌」切換。只影響自己。

- 乳牛帽改成像後埕龍泉的牛奶噴泉：從嘴巴拉出一條會流動的牛奶水柱（MILK_TEX 捲動、左右輕擺、粗細抖動），落點有水花和濺起的奶滴。

## 2026-11-08 18:40 — 報紙自己送到（未部署）
- 當天第一次：等「正在點燈」讀取畫面消失後 1.2 秒、照片預拍好，直接播「報紙到囉！」（不用點），1.7 秒後自動打開。
- 福氣帽：頭後面多一個金色光圈（光盤＋兩圈光環＋慢慢轉的光芒），吸福特效保留。

## 2026-11-08 19:05 — 主委的帽子定位寫進遊戲
- HAT_FIT_CHAIR：主委在測試頁調好的 35 頂（設定碼），在 HAT_FIT0 快照之前套用，成為內建預設（重設也回到這裡）。之後在正式站調再存到 /hatfit 會疊在上面。

## 2026-11-08 19:30 — 榮譽功德榜（未部署）
- 觀音後面那面牆：36 塊感謝看板拿掉，改成左右兩塊黑色花崗岩（刻所有贊助人＋金額，500 以上金字、其餘白字，依金額排序），上方各一塊「榮譽功德榜」紅底金字匾，整面牆外圈和石板、匾額都有彩虹跑馬霓虹（InstancedMesh，靠近才更新）。
- 資料：THANKS（早期 28 位，從文字解析名字/金額）＋伺服器 /honor（贊助登報新增時自動加入，刪除登報那筆也一起刪）。點石板開清單，早期贊助人可看感謝圖（openThanks）。
- 測試頁存在 mz.honor。

## 2026-11-08 20:30 — 招財貓扭蛋機＋功德榜累計（未部署）
- 功德榜：同名（不分大小寫、去空白）金額自動累計成一筆；清單拿掉感謝圖按鈕。
- 扭蛋機：主委上傳的招財貓模型（gacha.glb 750KB / gacha-lite.glb 405KB，gltfpack -si），放在廟埕三隻小貓旁 (9.6, 35.2)，約 4.1m 高，面向 -x。點它或走近 station 開面板。
- 10 枚扭蛋幣轉一次，獎池 = HAT_FIT_CHAIR 的 35 頂（排除 ACC.gone），只抽沒有的 → 35 次抽滿不重複。主委全都有 → 示範轉（不扣幣不改擁有）。
- 防洗：GACHA.busy 鎖、轉之前重讀 localStorage 的 mz.bag（取幣較少、擁有合併，防多分頁）、先扣幣+寫入擁有+saveBag+profSave 再播動畫。
- 開蛋特效：DOM 覆蓋層（光芒、蛋掉下、搖、裂開、帽子圖示、火花），按鈕 馬上戴上／再轉一次／關閉。
- 贈送新增「扭蛋幣」（1/5/10/20/50 或自填，上限 255；存檔碼 bag.gacha 是 8 bits）。worker gift kind gacha。

## 2026-11-08 19:50 — 扭蛋圖鑑先黑影（未部署）
- 扭蛋機面板下方圖鑑：沒拿到的是全黑剪影、名字顯示「？？？」，拿到才出現正確的圖。主委全都有，所以主委看的圖鑑以「這次進遊戲轉到的」為準（GACHA.demo），示範轉會先轉沒轉過的。

## 2026-11-08 20:50 — 贊助登報刪除後不能新增（修正，未部署）
- 主委回報：刪除一位後，後面都新增不了。本機用假 storage 跑 worker（scratchpad/wk/run.mjs）新增/刪除/再新增都正常，推測是正式站「報紙重新出刊」那段出錯或和玩家同時開報紙撞在一起（舊寫法先刪掉報紙再重做，中間有空檔；出錯整個請求就 503）。
- 改法：重新出刊改成先做好新報紙再整份換掉（不再刪除、不再用 paperOld），失敗也不影響贊助存檔，只回 paperErr 讓主委看到原因；報紙多存 usedIn（出刊前的已用題目），重新出刊時故事不會被換掉。
- 前端：伺服器 503/非 JSON 不再當成密碼錯而清掉密碼（之前會清掉，之後每次都失敗）；顯示真正的錯誤（伺服器忙／密碼錯太多次／重新出刊失敗原因）。測試頁刪除也會從功德榜拿掉。

## 2026-11-08 21:10 — 功德榜編輯器、換報紙內容、彈珠台新聞降溫（未部署）
- 主委工具「🪨 榮譽功德榜」（主委點牆上石板也會開）：新增／修改／刪除每一筆。第一次打開會把早期 28 位（THANKS）複製進伺服器（honorSeeded），之後牆上只用伺服器名單，全部都能改。同名自動加總。
- 贊助登報新增時自動加一筆到功德榜；刪除登報那筆不會動功德榜（主委說兩邊各管各的）。
- 主委工具「🔄 換報紙內容」：POST /paper（主委）把今天大家看的報紙用不同 seed、避開剛剛的題目重寫，贊助仍在頭版。報紙多存 seed/usedIn/recentIn，之後贊助重新出刊會沿用同一份內容。
- 「彈珠台大失血」每天都上：那是照真實數據寫的（每天都有人大贏）。paper-gen 加 recent：前三天出現過的數據型新聞優先度 -50（贊助、煙火、紀錄、天氣、趣聞等不受影響）。paperMeta.recent 存最近三天的 kinds。paper-gen ?v=20261108d。

## 2026-11-08 21:55 — 主委查取回碼（未部署）
- 主委工具「玩家 → 🔑 查取回碼」：打名字（部分也行）或取回碼，伺服器 GET /lookup?q=（主委）掃 P:* 存檔，從存檔碼解出名字和平安幣（worker snapInfo()，跟頁面 lookCode() 同格式），列出名字、最後存檔時間、平安幣、取回碼＋複製。玩家到「設定 → 取回碼」輸入就拿回角色。
- 只找得到有存過檔的角色（存檔碼裡的名字）；主委自己的存檔名字是空的。

## 2026-11-08 22:10 — 閃退紀錄（未部署）
- 玩家反映「跳遊戲」越來越多，但沒有任何回報資料。加 CRB：每 4 秒把「在做什麼（面板/站/小遊戲）、位置、玩幾分、畫質、DRES、繪製數/幾何/貼圖、JS heap、人物數、最近錯誤」存 mz.alive；離開（pagehide/切到背景）標 bye。下次打開時若上次沒 bye 且 15 分鐘內 → 上次是在畫面上被殺掉（閃退），POST /crash（kill；1 分鐘內有 webglcontextlost → ctx）。window error / unhandledrejection 也回報（每個訊息一次、每次最多 5 種）。
- 伺服器 /crash：同 IP 20 秒一筆，存最近 400 筆；GET 要主委密碼。
- 主委工具 → 測試工具「💥 閃退紀錄」：近 24 小時依種類／當時在哪／手機＋App／畫質統計，加最近 60 筆明細。
- 本機模擬記憶體 3 分鐘沒有明顯增長；貼圖總量和上次穩定版差不多（扭蛋機 1024 貼圖）。原因要等真實回報。

## 2026-11-08 22:35 — 閃退對策：人物減量、轉向、報紙照片（未部署）
- CUT（mz.cut）：上次在畫面上被關掉（mz.alive 沒 bye）→ 這次人物減半（假人 botWant 一半、跪拜假人 6 位、真人只畫一半，主委一定畫）；3 天內再被關 → 全部關掉（botLimit 0、跪拜 0、真人 0）。進遊戲讀取畫面結束後先跳說明卡（維持原本／好），3 天沒再閃退自動退一級。設定新增「畫面上的人物：全部／減少一半／全部關掉」（手動選的不會自動變，選全部後 6 小時內不再自動降）。真人沒畫的仍算進人數（PEERS.n）。
- 閃退紀錄多記天氣/濕地板/開過哪些反射、同場人數。
- 手機轉向：resize 等 220ms 穩定且尺寸真的變了才重設畫布（以前轉一次觸發好幾次，全螢幕畫布連續重配，可能撐爆記憶體）；小遊戲畫布同樣處理。
- 報紙照片：人物減量或低配時不拍；手機上已看過的報紙不再背景預拍（每張照片會把遠處區域的貼圖載進記憶體）。
- 發現：手機預設假人上限 96（botLimit），加上真人、與「至少 20 位假人」的下限，人多時同場人物很多，懷疑是主因，待閃退紀錄確認。

## 2026-11-08 23:20 — 報紙照片改成預先拍好（未部署）
- public/paperph/<地點>-<n>.webp：用模擬器在遊戲裡拍好的 59 張（前庭、大殿、玖玖、收驚阿嬤、算命攤、土地公、香爐、許願樹、貓、功德榜、溫泉、夜市各攤、彈珠台、夜晚前庭/玖玖），640×400 webp。拍照腳本：scratchpad t_ph2.py＋ph_plan.py（壞掉的鏡頭刪掉）。
- paperLib(p)：依新聞種類（PH_LOC）和日期挑照片，大家看到同一張；PH_IDX 記每個地點有哪幾張。手機不再畫 3D 拍照（paperShoot/paperSpot/mz.paperPh 全拿掉，舊快取清掉），paperPrepare 只是預先下載兩張圖。
- 雨天/風/禪/住宿暫時借用大殿、玖玖、貓、溫泉的照片（雨天拍不出雨，禪院、禪房角度不好）。

## 2026-11-08 23:40 — 閃退紀錄分析＋手機人物上限（未部署）
- 主委貼回 82 筆：幾乎全是 iPhone（iOS 15/17/18/26，Safari 和 LINE），發生在哪都有（走動、面板、剛進遊戲 0.1～1.5 分鐘）。共同點：同場真人 47～58 位＋假人 22～36 位，約 80 個人物；幾何 3000～9800、貼圖 400～960（模擬器同位置約 950／180）。每個人物有自己的臉、頭髮、衣服貼圖（512），80 個就是幾百 MB。LINE 的 iPhone 一進遊戲就 ctx（記憶體不足）連續好幾次。
- 改法：手機上真人只畫最近的 20 位（人物減量一半時 10、關掉時 0；主委一定畫；已畫的人排到第 26 名之後才拿掉，避免邊緣閃爍），新的人物每次最多做 4 個（不再一進來就做 50 個）；假人在手機上和真人加起來最多 32（減半 16），假人下限 6；跪拜假人手機 6 位。人數顯示照算全部。
- 接福水：贏的時候 k3 可能是負數 → ellipse 負半徑報錯，加 Math.max(0,…)。

## 2026-11-09 00:20 — 養貓系統（未部署）
- 模型 public/cat.glb / cat-lite.glb（主委給的 Tripo 貓，去掉法線貼圖，gltfpack -cc -noq；不能量化，花色 shader 用模型座標）。花色全靠 shader（CAT_GLSL，10 種：橘/灰/棕虎斑、三花、玳瑁、賓士、橘白、暹羅、銀虎斑、豹紋），每隻 seed 不同。臉的位置：臉中心 x=-0.09，眼睛 (±0.097, .622)，鼻 (-.09,.567)。原型在 tools/cat/。
- 流浪貓 3 隻（bag.cat.s）：在廟埕走、坐、舔毛、睡（側躺＋Zz），好感 40 以上會靠近你。點牠走過去開面板：摸摸（每天 3 次 +5）、餵罐頭（每天 1 次 +20），滿 100 可領養（一次一隻），隔天補一隻新的。
- 愛心媽媽（15.2, 28.6，station catMom）：罐頭 10 平安幣一罐（1/5/10）；牠旁邊有貓窩、貓砂盆、碗。土地公尋寶多「🥫 貓罐頭」12%。背包有罐頭格。
- 自己的貓（bag.cat.pet）：跟著你（站久會睡），或「回貓窩」。每天餵一罐、清貓砂（要走到貓砂盆，髒了會有便便）、摸摸；心情公式 catMood。4 天沒吃 → 跑去愛心媽媽那裡，餵一罐帶回。訓練 7 個動作（坐下2、握手3、轉圈3、翻滾4、跳高4、招財貓招手5、後空翻7，後空翻要先會 3 個），每個動作每天一次、一天最多 3 次、要吃飽且心情 40+。學會的可以表演。改名。
- 存檔碼後面加：罐頭數、貓（花色、seed、名字、各動作進度）。其他人目前看不到你的貓（還沒同步）。

## 2026-11-09 00:40 — 貓咪換成主委的 11 隻模型＋動作、挖寶、躲雨、生病、肉泥（未部署）
- 主委給 11 個 GLB：網格/UV/骨架相同（頂點順序不同但 (pos,uv) 一樣），只差貼圖 → public/cat.glb（139538b5 那隻，去掉貼圖，gltfpack -cc -noq -kn -kv，-kv 一定要，不然 UV 會被刪）＋ public/catcoat/cat-0..10.webp（512，共 250KB，用到才載）。花色名：三花、灰白、白貓、銀虎斑、紅虎斑、玳瑁、橘虎斑、橘白、賓士、豹紋、暹羅。原本的 shader 花色拿掉。
- 動作全用程式轉骨頭（tools/cat/catrig.js 原型）：身體在模型裡斜 35°（CAT_FWD），外層轉正、頭轉回來。骨頭：Spine_0、Head_1(頭)、0_Left/Right_Limb_0-1(前腳)、bone_15-16(左後)、bone_18-19(右後)、bone_21-22(尾)。動作：idle、sit、walk、run、loaf(趴睡)、side(側躺，上面的腳往下靠：fla/bla 側擺)、dig(前腳挖)、flip(後空翻)。坐著時頭會轉向你。
- 你的貓會挖寶：吃飽且心情 50+ 時，每天最多 2 次，跑去旁邊用前腳挖，帶回 平安幣 50/100/500/1000 或 扭蛋幣 1/5/10（機率 40/24/7/2/18/7/2%）。
- 下雨（WX.r>.45）流浪貓和在家的貓沿 planPath 躲進大殿。
- 生病：每天擲一次，4%（心情<50 時 12%），頭上 🤒、趴著；面板「帶去看獸醫」500～1000 平安幣，住院 1～3 天（期間不在廟裡），回來時提示。
- 訓練一次要一條肉泥（bag.items.treat，愛心媽媽 5 平安幣一條），一天 3 次。存檔碼加肉泥數。背包罐頭/肉泥用主委給的道具圖（catitem-can/treat.webp）。
- 注意：我自己的 catSpot 曾和跳舞貓的 catSpot 同名（後面蓋掉前面），已改名 catPlace。
- 主委工具 → 測試工具「🐈 貓咪測試」：選花色直接領養（換掉現在的）、給 10 罐頭＋10 肉泥、馬上挖寶、讓牠生病、住院馬上回來、全部動作學會、今天次數重來、跑去愛心媽媽、不養了、換一批好感 90 的流浪貓、下雨/放晴（只有自己畫面）。

## 2026-11-09 01:10 — 貓咪換主委的新模型（未部署）
- 新模型（tripo，120 萬點、沒有 UV、沒有骨架、臉是平滑的）→ tools/cat/transfer.py：gltfpack -si 0.006 減到 6.3k 點；用 ICP 對齊舊模型（頭部再單獨對一次），每個點找舊模型最近的三角形拿 UV 和骨架權重（跨 UV 島的三角形拆開各自取，避免接縫糊掉）；舊模型的眼睛/鼻子/嘴/鬍鬚小島不取（會變碎片）。writeglb.py 用舊骨架＋反綁定矩陣寫出 → public/cat.glb（345KB）、cat-lite.glb（-si 0.5，249KB）。11 張花色貼圖、全部動作照用。
- 臉改成 shader 畫（catFaceMat / CAT_FACE_GLSL，模型座標，跟著頭動）：圓眼＋反光、粉紅鼻、ω 嘴、左右各 3 條鬍鬚；CAT_FACES 每種花色的眼睛/鼻子/鬍鬚顏色（白貓異色瞳、賓士白鬍鬚、暹羅深色鼻）。
- 又踩到同名函式：catFace 已經是跳舞貓的，改成 catFaceMat。新增函式前先 grep。

## 2026-11-09 09:30 — 睡覺閉眼、玖玖聲音範圍、手機記憶體回收（未部署）
- 貓睡覺閉眼：CAT_FACE_GLSL 加 uSleep（0 張眼、1 閉眼畫兩條 ‿），catTick 依狀態漸變（睡覺 1、生病 .55、表演/挖東西 0）。material.userData.u 存 shader uniforms。
- 街頭藝人玖玖：聲音只在身邊約 10 格廟埕磁磚（一格 .56 m → 約 5.6 m）內聽得到，2 m 內最大聲。
- 閃退（11/9 早上主委貼的 150 筆）：人數上限上線後，仍有 iPhone 在 geo 4500–6400、tex 700–900 被系統關掉；遊玩分鐘數不長。模擬 iPhone 走遍全區：只有世界本身就累積到 geo ~3000 / tex ~400，走過的地方永遠不還。
  → gpuTrim()（貓咪模組前）：只在手機，每 12 秒把離鏡頭 50 m 以外的形狀與只有它們用的圖片的顯示卡副本釋放（資料留著，走回去自動再上傳）。不碰骨架人物、sprite、影片、反射用的 render target；共用 buffer 只要有一個近就不放。r128 的 Texture 沒有 userData，用 GPUT.off(WeakSet) 記。
- 貓坐著/走路看起來斜：CAT_AX 原本用模型原始 35° 斜的軸，但 rest 的父骨世界旋轉（getWorldQuaternion 會往上更新到 yaw）已經包含拉正，所以軸要用拉正後的 x/z。改成 L=(1,0,0)、F=(0,0,1)，正面看坐姿、走路都對稱了（~/cats11/front.py、side.py）。
- 後空翻／翻滾結束會快速轉回去：表演結束時 rx/rz 還留著一整圈（-2π、1.42+2π），之後的動作慢慢 lerp 回 0 就像倒轉一圈。現在結束時把整圈去掉，catRigPose 混合 rx/rz/ry 時也走最短方向。
- 貓咪面板按鈕「表演」改名「動一動」（含測試工具提示與面板標題）。
- 掛網挖寶：3 分鐘沒點畫面/按鍵（CAT.inT）就算掛網，掛網時每小時挖一次（從最後一次操作或上次掛網挖寶算起，p.ak），不佔每天玩的時候那 2 次。仍要今天有餵、心情 ≥50。
- 流浪貓認定主人：被你餵過就 s.own=1（認定你），之後有別人（其他玩家、走動的假玩家；跪拜和掛網的不算）靠近 2.2 m 就跑開。每多一隻認定你的，就多一隻流浪貓，最多 5 隻（want=min(5,3+認定數)）。認定後連續兩天沒摸/餵（d-s.lv>2）就忘記你、好感歸零。流浪貓還是每個玩家各自一組（各自的畫面），沒有跨玩家同步。
- 鐵口直斷下雨：攤子收起來，老師傅走進正殿左側門邊（ftRainSpot）站著，一樣點他就能算命（hit 和 station 跟著移）；天晴走回攤位坐下。openStation 下雨時只擋 cats，不再擋 fortune。
- （更正）主委的意思是「裝飾/道具有什麼特效」不要寫；遊戲規則要寫。貓咪規則說明已全部恢復，愛心媽媽的說明再補上認定主人、最多 5 隻、兩天忘記、挖寶一天兩次、掛網每小時一次。
- 打雷音效只留低沉轟鳴：拿掉近雷的高頻「啪」聲，滾動雷聲的低通從 1400/600 Hz 降到 320/220 Hz → 70 Hz（不再有沙沙聲），音量稍補。
- 反光調整：草皮下雨不再反光（只稍微變暗）；禪院地板鏡面 op .62→.36；禪院外溪水 envMapIntensity 1.5→.7、metalness .85→.55、roughness .04→.1。
- 主委：認定主人、最多 5 隻、兩天忘記、挖寶次數這些不寫進說明（愛心媽媽與流浪貓的 note 都拿掉）；第一次餵的提示改「牠有點喜歡你」。玩的時候挖寶改成一天一次（p.dg.n>=1），掛網每小時一次不變。
- 遊戲天：catGDay()=floor(秒/TOD_LEN)，遊戲一天 24 分鐘（和白天黑夜同一個）。只有「住院 1～3 天」（p.vet.g=1，舊存檔照現實天）和「玩的時候挖寶一天一次」（p.dg.g）用遊戲天；吃飯、貓砂、摸摸、訓練、跑走、忘記主人都還是現實一天。

## 2026-11-09 18:30 — 閃退紀錄第二批（150 筆，04:21–18:08，全部是還沒部署 gpuTrim 的線上版）
- kill 78（多數 iPhone 15/16 系列，geo 3000–6700，玩 5–15 分鐘）、ctx 62（多數 iPhone 12–14 尺寸 1170/1179，28 筆在剛開遊戲幾秒內，而且同一台會一分鐘一次連續重來：ctx → 重新整理 → 又 ctx）、err 10。
- ctx 改法：webglcontextlost 不再馬上重新整理。preventDefault 後等手機還畫面（three.js 會自己重新上傳）；在背景時一直等，回到前景 9 秒還沒恢復才照舊重新整理＋省電模式。恢復後重畫一次性的反射（WX/ZEN/INN cube、LAKE）。恢復時回報 k="ctxok"（msg「恢復 x 秒・在背景時中斷」），worker 收 ctxok，閃退紀錄顯示「畫面中斷後恢復」。模擬器用 WEBGL_lose_context 測過：沒有重新整理，畫面正常。
- err 修：土地公尋寶結束時正在走過去 → arrivedCheck 找不到 stations.treasure（加判斷）；Android 某些鍵盤 keydown 沒有 e.key → toLowerCase 錯（加判斷）。其餘是 IG 內建瀏覽器自己的錯、音效裝置啟動失敗、網路，不用管。
- 禪院地板反射改柔霧版：13 點兩圈模糊（不再有低解析度馬賽克感）、靠地板邊緣 2.2 m 內淡出、離視點 4→14 m 漸淡到 35%，op .42。手機版截圖確認（~/mz-sim/shots/zen_new1/2.png）。
- 禪院地板改近黑漆木 #1b1411（roughness .62，倒影色改中性、op .34）；蒲團改亮一點的藍/紫/綠（#56689a/#7c5a80/#4d7c66），方墊 #6a2a1c。
- 名字/對話氣泡：之前改成 2D 圖層後沒有距離限制，整張地圖的名字都畫成小糊字。現在只畫 16 m 內（最後 3 m 淡出，個別可用 userData.far 放寬），太小（< 9 px）不畫；textSprite / bubbleSprite 畫布改 2 倍解析度（LBL_RES），近看也清楚。
- 坐墊顏色改回原本（主委）。愛心媽媽移到招財貓扭蛋機北側 (9.7,37.7)，貓窩/貓砂 (7.6,38.4)；原位置 (15.2,28.6) 跟夜市攤位 (x 15.5, z 24.6 起每 3.1 m) 重疊。南側不行：跳舞貓在 (9.6,30.6)。
- 名字說明（主委確認）：要的是「畫質調降時字不要跟著糊」——這就是 2D 名字圖層在做的事（不跟 3D 解析度走），保留；只是加了 16 m 距離。

## 2026-11-10 — 報紙日期與贊助
- 主委反映：昨天打的贊助今天報紙沒有，反而在「昨天的報紙」。原因：報紙標頭印的是「內容那天」（11/10 看到的報紙寫 11/9），加上「登上今天的報紙」是補進當天正在看的那份；主委的直覺是今天登記、明天見報。截圖是單機測試版（第 1 期＝paperDemo），測試版的報紙一律用 SPT.now。
- 改：報紙標頭改印出刊日（內容日 +1，星期也跟著）；贊助面板「📅 登上明天的報紙」放第一個，「🧧 今天的報紙馬上補登」第二；面板多一區「上一份報紙（已經換新了）」＝前天的 nw（pday），每位有「搬到今天的報紙」（worker act:"move"，搬到 yday 後重新出刊，不動榮譽榜）。/sponsor GET/POST 多回 prev。
- 主委說他按的是「登上明天的報紙」。線上那條路是對的（今天的真報紙就是 nw:昨天，會有）。截圖其實是單機測試版（第 1 期、天后宮主委包辦所有新聞），測試版以前完全不管日期：「明天」那欄永遠不會上報。現在測試版每筆記下登記日期（spTDay），隔天自動移到「今天」那欄、再隔天下架，跟線上一樣。報紙測試的按鈕「昨天的報紙」改名「今天的報紙」、「預覽今天的報紙」改「預覽明天的報紙」。
- 贊助登報加勾選「只登報紙，不加進榮譽功德榜（金額已經加過了）」：client 送 noHonor:true，worker 跳過 honor 累加；測試版同樣不呼叫 honorLocal。
- 主委：贊助登報裡「還留著昨天的」，按「登上明天的報紙」沒反應。推測：那筆是過了半夜才登，所以在「明天的報紙」清單；按登報時新增欄是空的 → 只跳「請先填名字」提示。改：明天清單每筆加「改登今天的報紙」（worker act:"move", from:"next"：nw:today → nw:yday 後重新出刊，不動榮譽榜；測試版同樣搬）；空白時提示改成「先填名字和金額；清單上的用旁邊的按鈕改登或刪除」；toast z-index 6→9 確保在面板上面。
- 一鍵參拜中斷後再按：已完成的爐（插好香、平安符過過爐 flow().fu、媽祖供品已擺）直接跳過，提示「從第 n 爐 ○○ 繼續」；供品已收（flow().cleared）就不再回供桌。flow().fu 在燒金紙重置時一起清掉。模擬器確認從第 4 爐財神爺接著走（模擬器的時間跑很快，120 秒逾時在模擬器裡會先到，真機沒問題）。
- 主委：補登今天後清單留著，想再登明天只能刪掉重打。加「今天大家看的報紙」每筆的「也登明天的報紙」（worker act:"copy"：nw:yday 那筆複製到 nw:today，不動榮譽榜；測試版同樣）；面板上方加一句說明清單的用途。

## 2026-11-10 15:00 — 手機貼圖記憶體瘦身（未部署、未給主委看）＋換帳號
- 主委：閃退沒改善、更快閃退，「根本沒找到問題」。11/10 資料：kill 76（≈前一天 78），但 kill 時 geo 中間值 4482→2362、玩的分鐘 8.4→3.6，23 次剛載入就 kill；ctx 重整 62→1，ctxok 70。
- 模擬 iPhone 量貼圖：scene 內 378 MB。重複上傳：清水模 cv.clone() ×57（40 MB）、texRep 磚 ×28（38 MB，unifyBricks 之後全部 repeat=1）、inn-art clone ×18（98 MB）；臉 512×256 ×108、頭髮 512×512 ×數十。
- 改：cvsLo（手機半尺寸）用在 faceTexture、hairMap；texRep 快取（TEXREP）；innWood 快取（innWood.c，避開 TDZ）；清水模 UV 帶重複、共用 skinMat；unifyBricks 共用 unifyBricks.t；inn 掛畫共用 artMat、UV 選區塊。→ 163 MB；GPU 程序 800→540 MB。磚牆截圖正常；臉、掛畫、清水模還沒截圖。
- START-HERE.md 全面改寫成 11/10 版本（換帳號）。
- 主委擔心糊：cvsLo 關閉（CVS_LO=false），臉／頭髮維持原尺寸；只保留畫面完全相同的「共用貼圖」部分。
- 11/10 night: joystick through doorways — when the way ahead is blocked the stick now tries up to ~70° left/right (stickSteer: picks the side that opens up ahead, then falls back to the old wall slide), and the collision padding round solid things is .15 m (was .2). Grid model of every gap in the temple (tools idea: dump walkable() at .25 m, push through each doorway from 5 offsets × 5 angles): success on passable doorways 82.5 % → 94.7 %. Not deployed.

## 11/11 凌晨：禪房旁商店街（測試版，未部署）
- 全部寫在 public/index.html 裡（`/*<<SHOPS*/ … /*SHOPS>>*/` 這段，加上 STYLEX 九套新衣服）。原始分段檔在 scratchpad（shops1–6.js + inject.sh），改完要重新注入。
- 位置：禪房北側草地。從禪房前石板路、沿禪房西牆走一條步道（世界 x 34.45–36.65）到廣場（x 25.5–57.5, z -13.95…-8.7）。三間店門口朝南：便利商店 x≈30.5、夾娃娃機 x≈38.6、服飾店 x≈47。路線：innArea 多一個 "p" 區，shopLeg() 經過 (35.55,-12.7) 轉角。
- 精力 bag.en（0–100）：背包按鈕旁顯示 ⚡。打工一班 25。恢復：套房床 0.5/秒、通鋪 0.32、溫泉 0.24、禪堂靜坐 0.18；零食 +10～+40。
- 便利商店：點門口選「購物／打工」。購物＝櫃台畫面，店員隨機長相，泡泡字＋嘰嘰聲。打工 100 秒：客人拿貨→排隊→收銀（找零），貨架會變空，倉庫推車拿箱子補貨。薪水（11/11 改為十倍）：每位 30（12 秒內 +20）、補貨（剩一半以下）+10、找錯 −10、全勤零失誤 +80。
- 夾娃娃機：一次 15 幣，搖桿 20 秒＋下爪，右上側面小畫面。獎品：招財貓娃娃（+30 幣）、扭蛋殼（+2 扭蛋幣）、禮物盒（沒有的頭飾，抽完改 +60 幣）、紅茶、泡麵。機台是暫代模型，等主委給真模型。
- 服飾店：試衣間 3D 轉台，9 套（STYLES 18–26）：宮廷漢服 880、夏日浴衣 650、海軍水手服 600、星空魔法袍 780、醒獅舞衣 720、西部牛仔 640、太空人裝 980、紳士燕尾服 820、偶像打歌服 900。固定配色。主委全部擁有。換裝裡未購買顯示 🔒。
- 存檔碼：貓之後加 1 bit 旗標 + 衣服 16 bit + 精力 7 bit + 6 種零食各 6 bit（舊碼讀成沒有）。

## 11/11 傍晚：禪房外變馬路、商店移到同一條街、夾娃娃機改版、店面立體化（測試版，未部署）
- 禪房前（廟牆 x22.75 到禪房 x37）改成馬路：柏油 x24.6–31.4、雙黃線、白邊線、斑馬線在大門↔禪房門口（z=INN.G）、停止線、菱形預告標線；兩側人行道（磚）＋路緣石＋導盲磚。舊踏石路、路邊 5 棵櫻花移除，路燈移到人行道邊。
- 商店改在禪房北邊、門面跟禪房正面齊（x=37 朝西）：便利商店 z -14.7…-4.3、夾娃娃 -3.7…1.3、服飾店 2…11.2。商店用一個轉了 90° 的群組（local→world: (45.6+z, 21−x)）。可走範圍：innWalkableL 外面 x 23.9–36.88、z −51…12.4；R 區延到 z<13；那一塊不長樹。
- 店面立體：牆 30cm 厚、圖片內縮到牆後，前面有真的窗框（金屬條）和玻璃反光；超商圖 public/shop/cvs-front.webp，服飾店 cloth-front.webp。服飾店雨棚改成從牆上往外斜下＋波浪邊，條紋 50cm 寬。展示人偶拿掉（圖裡已有）。
- 夾娃娃：主委給的模型 public/claw.glb（+ claw-lite.glb，gltfpack -si .5），三台並排；正面是模型的 +z。玩法：▲▼◀▶ 按住移動（不用搖桿），下爪時先鎖定爪子下方最高的那個獎品、爪子停在它一半高度；成功率 grip×(0.5+0.5×對準)×0.85–1，比之前容易；搬運時滑落機率降低；取物口加大。
- 11/11 18:10：衣服改價 8000–15000（水手 8000、牛仔 8500、浴衣 9000、醒獅 10000、魔法 11000、燕尾 12000、漢服 13500、偶像 14000、太空人 15000）。打工每天最多 5 班（bag.wk/wkDay），夾娃娃每天最多夾中 5 次（bag.clw/clwDay，滿了不能投幣）。便利商店可買扭蛋幣 1000 幣一枚。存檔碼平安幣超過 65535 的部分存在商店擴充段（24 bit），舊碼不受影響。超商換新圖（海報、招財貓版）。
- 11/11 19:40：商店改兩層樓台式街屋（二丁掛磁磚、鋁窗＋鐵窗、冷氣室外機、女兒牆、服飾店頂樓水塔）、每間掛直式招牌（晚上會亮），三間牆貼牆（夾娃娃亭 w5.9、服飾店 w9.6）。
- 過禪房卡一下：原因是第一次看到禪房和商店街時，才把大量圖片、形狀、著色器送進顯示晶片。現在在載入時（建好街道、圖片/娃娃機模型載完時）用 1×1 像素從高空畫一次整區（warmUp），走過去就不會卡。代價：一開始就多佔一些顯示記憶體（模擬器幾何數 1.1k→2.9k）。
- 11/11 20:30：二樓晚上只亮窗戶（emissiveMap 只有窗），拿掉鐵窗，直式招牌統一在左側（面對店），店面圖片改退後 1.2m（騎樓式：地磚、天花板崁燈、兩側牆），不再加前面的金屬框。
- 11/11 20:45：店面改成「兩層」：玻璃層（窗框、門框、海報、貼紙；玻璃部分挖空）在牆面，室內層（同一張圖、框和海報塗掉）退後 1.6m，放大 k 倍讓人行道上看起來對齊；中間有地板、天花板、側牆。圖片：public/shop/{cvs,cloth,claw}-{glass,room}.webp（由主委的圖用 scratchpad/split.py 切出來）。
- 夾娃娃店改用主委給的門面圖，店裡三台模型拿掉（claw.glb 刪除；遊玩畫面仍用程式畫的機台），霓虹星星、圓環、兔子、機台燈條加閃爍 LED 光點。
- 三間店加長兩倍（各兩個店面開間）：超商 local cx 25.3 w 20.8、娃娃 cx 9 w 11.8、服飾 cx −6.5 w 19.2；街道、人行道、可走範圍延到 z 38.4，R 區 z<39，不長樹範圍也延長；路燈多兩支。
- 11/11 20:55：「加長兩倍」是指深度：寬度改回原本（超商 10.4、娃娃 5.9、服飾 9.6，街道回到 z 12.6），每間深度 4.2→8.4m（不長樹範圍 x 延到 47）。店內閃爍＝室內圖跟牆面、側牆跟柱子同一平面（z-fighting），已錯開。店內地板改成圖裡地板的顏色和樣式（超商、娃娃店亮面大磁磚，服飾店木地板）。
- 11/11 21:15：玻璃和室內圖中間的空間打亮（地板、側牆自發光，天花板有燈板）；室內圖放大倍率變小（DP 1.2、以 8m 外對齊）所以左右不再被切掉；夾娃娃店的閃爍光點拿掉，改成從圖裡最亮的細長霓虹/燈條做的發光層（shop/claw-neon.webp），慢慢呼吸。斑馬線往南（z<G−1.6）暫停通行：紅白水馬＋「前方施工 暫停通行」牌，樓梯口留空。
- 11/11 21:30：招牌換成主委的圖：直式 shop/{cvs,claw,cloth}-vsign.webp、橫式 claw-sign / cloth-sign.webp。店名跟著圖改：M超商、夾鬼夾怪、衣漾服飾（選單標題、站名）。服飾店一律顯示價格，主委那裡標「主委免費」。
- 11/11 21:40：夾娃娃機遊戲換成主委給的音樂 public/clawsong.mp3（音樂軌 claw，進夾娃娃畫面時淡入、離開淡回廟裡音樂；走近店門口會先預載）。
- 11/11 21:50：精力：每天回到 100；打工一班 33、每天最多 3 班；每天最多恢復 66（休息＋吃東西合計，bag.enRec/enDay）。恢復速度：套房 1.1/秒、一次最多 66；通鋪 .55/秒、一次 33；溫泉 .15/秒；禪堂 .1/秒。零食（立即）改價：餅乾 15/+5、紅茶 20/+6、麵包 30/+10、啤酒 35/+10、泡麵 45/+15、提神飲料 99/+33。
- 夜市預設每天 17:00 開、00:00 收（伺服器 Lobby.schedSeed 第一次被呼叫時加進定時活動並依現在時間開/關；測試頁存在這支手機），主委可在「定時活動」改或刪。
- 夜市攤位（地瓜球、香腸、烤肉、珍奶、射氣球）拿過飾品後，每攤每天過關給 1 枚扭蛋幣（bag.gd["nm_"+攤]）。撈金魚、彈珠台不算。彈珠台換滿 1000 幣後，每 2000 顆換 1 枚扭蛋幣。
- worker.js 有改（schedSeed）：部署時一起上。
- 11/11 22:30：夾娃娃一次 50 幣；扭蛋殼改給 1 枚扭蛋幣。

## 11/11 23:00 — 留人系統第一批：今日功課（測試版，未部署）
主委說人數一直掉、留不住人，要我自己規劃並製作。全部是底部面板的 HTML，不畫 3D、不跑每幀，手機零負擔。程式在 index.html 的 `/*<<DAILY*/ … /*DAILY>>*/`（`DQ`，在商店區塊後面；`var DQ=null` 宣告在 `var SHOPX` 旁）。
- **「📅 今日」按鈕**（一鍵參拜旁，有東西可領會亮紅點；每天進來 9 秒後沒在忙會自己打開一次）。
- **每日簽到**：七天一輪 100/150/200/100＋提神飲料/300/400/500＋扭蛋幣；漏一天不會退回第一天；連續來每天多 20 幣（最多 +200）。`bag.sg={n,st,last}`。
- **每日功課**：每天三件（參拜類／生活類／停留類各一件，依日期固定，大家一樣），每件 100～150 幣；三件都領了開寶箱（200 幣＋扭蛋幣 1）；另有夜市加碼一件。進度從 `statInc` 的鉤子（`DQ.stat`）和幾個直接呼叫（`DQ.ev("lot"|"jiao"|"bai"|"chat"|"cat")`）來。`bag.dq={d,p,c}`，台灣時間 00:00 換日。
- **回鍋禮**：離開 3 天以上回來，300＋每天 100（最多 7 天）幣＋扭蛋幣 1＋提神飲料 2。靠載入時把舊的 `bag.day` 存成 `bag.pday` 判斷，所以**部署當天回來的老玩家就領得到**。
- **功德簿**：13 項長期目標，每階領一次（100～5000 幣，第 3 階起加扭蛋幣）。累計值在 `bag.lt`，已領階數在 `bag.ach`。
- **香火位階**：累計簽到 3/7/14/30/60/100/200/365 天＝善信/信眾/虔信/居士/護持/護法/大護法/長老，顯示在名字前面（別人也看得到：presence 多一欄 `tl`；可在功德簿關掉）。
- 取回碼多一段（簽到、今天領過的、功德簿），舊碼照讀。每日統計多了 `dqSign`、`dqChest`、`dqBack`、`b_dayBtn`，主委可以看每天幾人簽到。
- 主委在面板最下面有測試鈕：跳到明天、跳過 4 天、今天功課全部做完（只改這次開啟的日期，重新整理就還原）。
- 模擬器測過：簽到、三件功課、寶箱、夜市加碼、功德簿、位階升級與名字、取回碼來回、回鍋禮，沒有錯誤。**沒在真手機上測；兩個真人互相看位階也還沒測（單機測試版只有自己）。**
- 還沒做的規劃（第二批以後）：每週活動（週末雙倍、限定頭飾）、好友／一起拜拜加成、每日排行、推播提醒（PWA）。

## 11/11 23:40 — 初一十五與節慶（測試版，未部署）
- 在今日功課的 `DQ` 區塊裡。農曆用瀏覽器內建的 `Intl`（`en-u-ca-chinese`，台北時區），不用維護對照表；讀不到農曆的瀏覽器就當作沒有節日。
- **初一、十五**與 13 個節日（春節、天公生、元宵、土地公生、觀音誕、媽祖誕辰、端午、關聖帝君誕、七夕、中元、中秋、重陽、除夕；閏月不算節日）：當天簽到、每日功課、寶箱的平安幣**加倍**；完成一次參拜可領**節日紅包**（初一十五 300 幣＋扭蛋幣 1；節日 888＋2；媽祖誕辰 2323＋3）。`bag.dq.c` 第 6 個 bit。
- 當天「📅 今日」按鈕變成「🏮 十五」這樣；進遊戲會提示；面板上方顯示今天農曆幾號、下一個初一十五和下一個節日還有幾天。
- **節慶煙火**（主委在今日功課面板最下面打開）：把 30 天內的初一十五和節日晚上 8 點煙火排進「定時活動」（id `fs`+日數，伺服器一次最多 30 項、31 天內，所以主委每次進遊戲 25 秒後自動補排；`mz.festFw`）。沒有改 worker。
- 主委測試鈕：把今天當十五／當媽祖誕辰／還原。
- 模擬器測過：農曆日期（11/11＝十月初三、11/23＝十五、2027/2/6＝除夕）、加倍、紅包、排煙火，沒有錯誤。**iPhone Safari 的農曆沒實機驗證**。報紙頭條、節日夜市加開、限定頭飾還沒做。
- 主委的想法：個人房間（主委問了要提供什麼：GLB 每件 2000 面內／平面圖片 512～1024）、遶境（路太短，先擱著）、種花（每人看自己的花圃）。

## 11/12 02:50 — 我的房間（裝潢小屋系統，測試版，未部署）
- 程式在 index.html 的 `/*<<ROOM*/ … /*ROOM>>*/`（`ROOMX`，接在 DAILY 後面；`var ROOMX=null` 宣告在 `var DQ` 旁）。借用商店的畫面層（`SHOPX.enter/leave`，shops6 最後多匯出這兩個），自己一個小場景，在房間裡時不畫廟。
- **入口**：禪房櫃台阿姨的選單「🏠 我的房間」，還有「📅 今日」面板裡的按鈕。
- **地板 10 種、壁紙 10 種**：全部用程式畫（512 畫布，會重複），各有「主色／配色」兩個顏色，24 色色盤，換色免費。每種前 2 個免費，其他 1500～2500 幣。
- **地毯 17 張**：主委給的圖，切好去背放在 `public/room/rug01～17.webp`（進房間、選到才載）。可拖動、轉 90 度、三種大小。1500～6000 幣。
- **家具 12 種**（單人床、雙人床、書桌、椅子、沙發、茶几、衣櫃、書櫃、床頭櫃、立燈、盆栽、電視櫃）：**現在是方塊拼的替身**，等主委給模型再換（`FURN` 每一項的 `mk` 換成模型即可，系統不用動）。買一件算一件（同種最多 7 件），可擺出、拖動（吸附 5 公分）、轉 90 度、收起來；房間最多擺 24 件。新玩家送一張單人床和一盆盆栽。
- 沒買的地板／壁紙／地毯可以先試鋪，離開就換回。主委全部免費。點地板角色會走過去；左右拖可以轉視角。
- 存在 `bag.room`；取回碼多一段（舊碼照讀）。統計多 `roomOpen`、`roomBuy`。
- 模擬器測過：換地板壁紙顏色、買、試鋪不存、地毯、家具買擺轉收、取回碼來回，沒有錯誤。**沒在真手機上測（拖動手感要實機看）。**
- 還沒做：別人來參觀、家具互動（坐沙發、躺床）、家具不能重疊的判定、牆上掛的東西（海報、時鐘）、主委的家具模型。
- 主委給家具模型的方式：一個 GLB 裡放很多件可以，我來切；每件之間留空隙、多零件的先合併或放同一群組、照真實比例。

## 11/12 08:50 — 家具模型整理（232 件，還沒接進遊戲）
- 主委給了 29 個 Tripo GLB（每個約 58 MB、190 萬面、一個檔 8 件家具）。切成 **232 件**，放在 `public/room/f/`：`<類別><編號>.glb`、同名 `.webp` 縮圖（128px 去背）、`catalog.json`（類別、長寬高比例、面數、檔案大小）。
- 類別：床 16、椅子 24、桌子 24、櫃子 24、家電 16、克難家具 8、盆栽 16、擺飾 48、窗簾 24、壁掛 24、掛畫 8。
- 做法（`tools/models/furn/proc.py`）：3D 相連塊分件 → 減面到每件 3000 面（盆栽 5000、窗簾 3500、掛畫 1200）→ 硬邊保留 → xatlas 重新展 UV → 從原模型把顏色烘到每件自己的 512 貼圖（擺飾 256）→ gltfpack 壓縮（meshopt＋量化，WebP 貼圖）。只留顏色貼圖，法線／金屬貼圖丟掉。
- 結果：原始 1.7 GB → 18 MB，平均一件 77 KB。落地家具原點在底部正中；窗簾、壁掛、掛畫原點在背面正中。尺寸還是原檔比例（一張圖寬約 1），接進遊戲時要依類別給真實大小。
- **還沒做**：接進「我的房間」（名字、價錢、真實尺寸、牆上掛的東西要新的擺放方式）。
- **要主委決定**：掛畫 pic01/04/05/06 是電影海報和名人肖像，cabinet04 是龍貓造型，幾件擺飾和 chair03 上有動物森友會的葉子標誌，公開上線有侵權風險。

## 11/12 10:20 — 家具接進「我的房間」（測試版，未部署）
- 12 件方塊替身換成主委的 **232 件模型**。資料在 ROOM 區塊的 `FD` 字串（`id|名字|寬|高|深|價錢|取得方式|旗標|檯面高度`），由 scratch 的 `gen_furn.py` 產生。**只能往後加**：玩家擁有的家具是用清單位置存的。
- 名字、價錢、真實尺寸都是我訂的（椅子高 0.9、床長 2.0、櫃子高 1.9、窗簾寬 1.7…），主委說價錢先這樣。
- **不全用買的**：買 138 件；夾娃娃機禮物盒 32 件（六成機率出家具，其餘出頭飾）；每日功課寶箱 40 件（每天一件）；節日紅包 8 件（造型床）；簽到第 7 天 9 件（掛畫和幾件特別的桌椅）；回鍋禮也送一件。`ROOMX.grant(src)` 先給還沒有的。
- **掛牆**：窗簾、壁掛、掛畫、冷氣掛在牆上，可在牆上拖動、拖到另一面牆。存成 `[種類, 沿牆位置, 高度, 哪面牆]`。
- **小東西會站上桌面**：擺飾、盆栽、小家電拖到桌子、矮櫃、洗衣機上會自己放上去（桌子移走它不會跟著走）。
- 家具分頁有類別切換（我有的＋11 類）和縮圖。同一種最多 3 件、房間最多擺 24 件。點家具本體就能選（用模型判定）。
- 模型進房間擺出來才載、離開就釋放。新玩家送原木單人床、原木方桌、原木椅、繡球花。舊的測試資料（`bag.room.v!==2`）家具會重設。
- **先藏起來的 5 件**（`x` 旗標）：pic01/04/05/06、cabinet04，等主委決定。有動森葉子標誌的幾件沒藏。
- 模擬器測過：載模型、買、擺、掛牆、站桌面、取回碼（255 字）、四種贈送，沒有錯誤。**真手機沒測**。
- 還沒做：別人來參觀、坐／躺互動、家具不重疊判定、桌子移動時上面的東西跟著走。
- 家具縮圖改成每類一張拼圖（`public/room/f/thumb-<類別>.webp`，8 欄、每格 96px），不再一件一張。測試版因為 artifact 一版最多 511 個檔、也不收 .glb，所以測試版把每類的模型包成一個 `pack-<類別>.wasm`（建置時把 `if(window.MZ_FPACK)` 換成 `if(1)`）；正式版仍是一件一個 .glb。重新發佈測試版時記得照這個做（指令在 11/12 的對話裡：先 build_test，再 sed，再產生 pack）。

## 11/12 10:50 — 房間：隨機擺放、進門、窗景、陽光、地板光澤、清單滑動（測試版，未部署）
- **清單不能滑的原因**：整頁的 `touchmove` 會擋掉所有橫向滑動（只放行 input/textarea）。現在也放行 `.rm-list`、`.rm-pal`、`.rm-chips`。以後做橫向滑動的清單要記得加進這個名單（搜尋 `closest("input,textarea`）。
- **隨機擺放**（家具分頁的「🎲 隨機擺放」）：`shuffleRoom()` 把擁有的家具重新擺一次——大件靠牆（高的只放後半）、桌子放中間、椅子靠桌邊面向桌子、小東西上桌面或櫃頂、掛飾找空牆、窗簾掛窗戶；不重疊、門口留空。上一個擺法存在 `bag.room.prev`，可按「回到上一個擺法」。
- **進門**：門改成有鉸鏈的門板，進房間時門打開、角色從門口走到房間中間、門關上，鏡頭從門口拉遠（`tIn` 計時，約 3 秒）。
- **窗景與陽光**：窗外是畫出來的風景（天空、山、廟頂、樹），依台灣時間分白天／黃昏／夜晚；窗光在地上投出四格光斑，加兩片淡淡的光束；多一盞從窗戶方向來的光。全是幾個平面和一張小畫布，沒有即時陰影。
- **地板光澤**：地板用環境反射＋凹凸（拿花紋當凹凸圖），每種地板亮度不同（大理石最亮、榻榻米不亮）。
- 模擬器測過沒有錯誤。**清單滑動是觸控才有的問題，模擬器驗不到，要主委在手機上確認。**
- 11/12 11:00：房間地板光澤改成跟著花紋走（`relief()`：同一個花紋用白色再畫一次找出縫，縫不反光且略低，磚／木板才反光；紅＝高度、綠＝粗糙度），整體調暗（環境反射 .22、窗光與光斑減半）。

## 11/12 15:00 — 天后小鎮地基（測試版，未部署）
主委要整個「天后小鎮」，選了開放地圖（走過去不切換畫面）。這一步只做地基：位置、街道、能走、切塊載入、每個地方先用方塊蓋出來。
- 程式在 index.html 的 `/*<<TOWN*/ … /*TOWN>>*/`（`TOWNX`，接在 ROOM 後面）。**各區塊的原始檔現在存在 `tools/src/`**（shops1-6.js、daily1.js、room1.js、town1.js、inject.sh、injectd.sh、gen_furn.py）：改完用那兩個 inject 腳本塞回 index.html（腳本裡的路徑是當時的暫存資料夾，換機器要改 `S=`）。
- **位置**：禪房斑馬線往南那段路的水馬撤掉（程式留著、`if(0)` 關掉），路走到底 z=−52 接小鎮主街（x 24.6–31.4，往 −z）。**主街以西、z −50…−84 是 42 公尺的媽祖大神像（x 0, z −65），不能蓋東西**，所以老街只往東。
  - z −52…−73 鎮口：牌樓、公告欄（開今日功課）、公車站（回廟埕／禪房門口）
  - z −73…−81 老街（x 33–88）：北側 家具行、花店、釣具行、早餐店、飲料店、書店；南側六間裝飾用店面
  - z −90…−100 小吃廣場（主街東側）：四個攤子、桌椅
  - z −105…−111 住宅巷（x −8…66）：十六戶，主街西側北排第一戶是「我的家」（進我的房間）
  - z −117…−131 河堤公園：西邊涼亭，東邊六塊社區花圃；主街盡頭是釣魚碼頭；河對岸是「天后車站（興建中）」，還走不到
- **切塊**：`CH` 十個區（gate、oldE1、oldE2、mid、plaza、laneW、laneE、pier、parkW、parkE），每區有中心和半徑。離區邊 75 公尺內才蓋、超過 105 公尺就拆掉（幾何和招牌貼圖都釋放）；每 0.4 秒檢查一次、一次只蓋一區。蓋好後同一種漆的東西合併成一個大網格（`bake`），整個小鎮在場時約 130～230 次繪製。**之後主委的模型來了，只要改各區的 `build`。**
- **接進原本系統的地方**（都以 z<−50.5 判斷是小鎮）：`walkable()` 最前面、`zoneOf()` 回傳 "T"、`ZRECT.T`、`planPath0()` 交給 `TOWNX.route`（鎮內直線或一公尺格子 A*；進出廟經過路口 (28,−50)）、`openStation()` 先問 `TOWNX.station`、主迴圈呼叫 `TOWNX.tick`、禪房外可走範圍多了往南的馬路、櫻花樹不種在小鎮範圍。
- **深入小鎮時**（z<−58）廟的合併大網格若整個在霧外就不畫（`fogCull`），回來再開。
- 互動點（`tw:` 開頭）：公告欄、公車站、我的家、家具行（導回房間的家具分頁）能用；花店、釣具行、花圃、釣魚碼頭、其他住戶、早餐店、飲料店、書店目前只跳「準備中」。
- 模擬器測過：走進去、各區載入、路徑（鎮內、鎮↔廟）、沒有錯誤。**真手機沒測；記憶體和順暢度要主委實機看。**
- 下一步（主委選的）：種花、釣魚、參觀別人的家。現有的 M超商／夾娃娃／服飾店留在禪房旁原地。

## 11/12 16:00 — 溪谷步道＋望海沙灘（測試版，未部署）
主委：「做一個溪流跟海岸，畫風都是療癒風格的」，位置選「小鎮另外開新區」。
- 原始檔 `tools/src/nature1.js`，內嵌在 `tools/src/town1.js` 的 `/*<<NATURE*/…/*NATURE>>*/` 之間（改 nature1.js 後要重新塞進 town1.js，再把 town1.js 塞回 index.html 的 TOWN 區塊）。兩個新區塊 `brook`、`coast` 接在 `CH` 後面，跟其他區一樣靠近才蓋、走遠就拆。
- **位置**：老街東端（x 88）往東。溪谷 x 86.5–135、z −52…−104；沙灘 x 135–約 158、z −62…−127，海在 x>160。`ZR` 東邊界改到 182；`TW.walk` 在 x>86 交給 `NT.walk`。
- **溪谷**：小溪從北邊崖壁的瀑布（110,−54）往南再轉東流進海（`BROOK` 曲線，越下游越寬）。步道 `TRAIL` 沿西岸上到瀑布觀景處；`TRAIL2` 過拱形小木橋（x 101–107, z −76.4）、穿過花草地到沙灘。圓石、繡球花、蘆葦、荷葉、圓圓的粉色／綠色樹、石燈籠（晚上亮）、木長椅、螢火蟲（只有晚上出現）。
- **海岸**：淺綠到藍的海、來回的浪花和泡沫線、陽傘和躺椅、沙堡、貝殼海星、漂流木、北邊岬角的燈塔（晚上亮）和觀景木棧台、三隻海鷗、溪口的木板步道。
- **做法**：地形是頂點上色的網格（溪床往下挖、可走的地方是平的、周圍是小丘）；水是四個小 shader（溪、瀑布、水潭漣漪、海），共用 `NT.U`（時間、夜晚）。廟的大草地（300 m 平面，y −0.02）在這一塊會蓋住溪床，所以 `lawnHole()` 讓它在 x>86.5、−140<z<−50 不畫。全部程式畫，沒有新增圖檔或模型。
- **聲音**：靠近溪／瀑布有流水聲，靠近海有一陣一陣的浪聲（用下雨那個雜訊 buffer 加濾波，`sound()`）；聲音我沒辦法在模擬器聽，要主委實機確認。
- 還沒做的：角色不會跟著地形高低（可走的地方都是平的）；不能下水、不能坐長椅和躺椅；撿貝殼、溪邊釣魚等互動都還沒有。
- 模擬手機測過：走得到、路徑（老街→沙灘）、白天黑夜截圖、無錯誤；全鎮在場約 214 次繪製。**真手機沒測。**
- 測試頁重新發佈的做法（這次照做了）：`build_test.py` → 把 `public/` 所有非 .glb 檔複製過去（.m4a 改名 .mp4）→ `make_model_js.py` → index.html `sed 's/\.m4a/.mp4/g; s/if(window\.MZ_FPACK)/if(1)/'` → 每類家具包成 `room/f/pack-<類別>.wasm`（4 位元組長度＋JSON 索引 {id:[位移,長度]}＋各 glb 接在一起）。

## 11/12 17:40 — 三間店單獨上線的準備（還沒部署）
主委問：「能單獨先上架夾娃娃機、超商跟服裝店嗎」。
- 做法：開分支 `shops-only` 指在 d4ee59c（11/11 22:30「夾娃娃一次 50 幣」），不另外改程式。那版的商店程式跟 audio-fix 現在幾乎一樣（只差：施工水馬、夾到禮物盒可能給家具、借用商店畫面給房間——都是後來的功能）。
- 這版一起上的（主委都選保留）：11/10 貼圖共用（臉頭髮不縮）、搖桿過門、禪房前馬路＋往南施工水馬、精力系統、夜市每天 17:00–24:00 自動開收（worker schedSeed）、夜市攤位給扭蛋幣、彈珠台換扭蛋幣。
- 不會上的：每日簽到／任務、初一十五節慶、我的房間、家具、天后小鎮、溪谷沙灘。
- 單獨測試頁：https://claude.ai/artifact/FwCukqPNabndCtwNJAVJZV（模擬手機載入無錯誤，商店街白天截圖正常）。
- 主委說「部署」時：`git fetch origin main && git merge-base --is-ancestor origin/main shops-only && git push origin shops-only:main`（worker.js 有改，會一起上）。之後 main 仍是 audio-fix 的祖先，全部上線時照舊推 audio-fix:main。

## 11/12 18:40 — 夾娃娃變順、超商換成主委的六樣商品（shops-only 和 audio-fix 都有，未部署）
主委：「夾娃娃為什麼慢慢卡卡的　商店裡商品改放這些」（附六張圖：柳橙汁、汽水、礦泉水、糖果、餅乾、洋芋片）。
- **卡的原因**（模擬手機量的）：夾娃娃畫面的主畫面一格約 230 ms，幾乎都花在像素上：每個材質都在算廟裡的環境反射（scene.environment），加上四片會打光的透明玻璃。主程式邏輯只佔約 3%。手機慢到每秒不到 14 格時，遊戲的時間步會被上限卡住（dt ≤ .07），爪子就變成慢動作。
- **改**：夾娃娃場景不用環境反射（燈光加強補亮度：半球光 .75→1.0、平行光 .6→.8，地板顏色調深一點）；玻璃和取物口壓克力改成不打光的半透明；側面小畫面的位置只量一次（以前每格都量）。結果一格 230→84 ms（約快 2.7 倍）。爪子速度也加快：移動 .22→.3、下降 .42→.6、上升 .33→.45、送回 .26→.38（m/秒）。前後截圖：機台外觀幾乎一樣，金屬滑軌和爪子顏色稍微淺一點。
- **商品**：主委的圖去背、裁切後存成 public/shop/sn-*.webp（256×256）。原本的 6 個代號不變（存檔碼才讀得到舊數量）：drink 草莓汽水 35 幣 +10、energy 柳橙汁 99 幣 +33、beer 礦泉水 20 幣 +6、cookie 奶油餅乾 15 幣 +5、noodle 洋芋片 45 幣 +15、bread 水果糖 30 幣 +10（價格級距沿用原本六種，只是重新分配給新商品）。舊存檔裡的紅茶會變成汽水、泡麵變洋芋片，以此類推。
- 貨架上的商品改成主委的圖片（面向超商固定鏡頭的立牌，sRGB、不受色調映射影響），放在層板最前緣才不會被上一層擋住。冰箱前面原本是實心的（以前飲料其實看不到），改成前面空的，透過玻璃看得到。冰箱上方海報改成「冰涼一夏／鮮榨果汁／清涼解渴」。夾娃娃機的罐子改成汽水配色、杯麵改成洋芋片包（獎品名稱跟著改）。
- tools/src/shops1–6.js 已從 index.html 的 SHOPS 區塊重新切出來（之前那幾個檔案落後 index.html：施工水馬那段）。**以 index.html 為準。**
- 兩個測試頁都重新發佈：三間店測試頁（FwCukqPNabndCtwNJAVJZV）和完整測試頁。

## 11/12 20:20 — 小地圖、精力、夾娃娃扭蛋球、紅包扭蛋幣、貓咪跟上樓與救援、別人看得到你的貓（shops-only 和 audio-fix 都有，未部署）
主委 11/12 晚上一連串要求，全部做了：
- **超商**：曝光 1.05→.7（太亮）；櫃台 .98→.69 m 高，看得到店員；商品圖改成會跟著曝光變暗（之前不受色調映射）。選單和購物畫面的說明拿掉。
- **精力**：打工每天最多 5 班（100＋恢復 66 剛好 5 班）；睡床／通鋪暫時不回精力（REGEN 0）；溫泉每現實 1 分鐘 +1；禪堂靜坐沒改（每秒 .1，主委還沒回要不要一起改）。
- **左上角**：殿別／人數按鈕藏起來（CSS `.top .hall-btn{display:none}`），改放在「設定」最上面「伺服器與人數」，點了開原本的換殿畫面。原位置放 **小地圖**（92px，以自己為中心）＋**精力條**。點小地圖開大地圖：分神明／參拜／遊戲／商店，點地點或下面按鈕就 goStation() 走過去。地圖底圖＝walkable() 每 .5 m 取樣一次（載入 4 秒後，分批做）。小鎮、溪谷、沙灘還沒開放，不畫（MM_TOWN=false，開放時改 true）。大地圖右上有「🆘 貓咪救援」。程式在 SHOPS 區塊最後的 `const MMAP`。
- **夾娃娃**：機台裡全部是扭蛋球。金色（25%）＝扭蛋幣 +1；其他顏色：55% 100 幣、12% 500 幣、3% 1000 幣、30% 隨機禮物（完整版有家具／沒有的頭飾／零食）。
- **彈珠台**：每 2000 顆換 1 枚扭蛋幣，每天最多 3 枚（bag.nm.pTok）。
- **財神爺紅包**：一次撒 10 包（worker n=10）；每包 10% 機率是 1–3 枚扭蛋幣（60/30/10%），由 worker 決定（hb.tok），/hbclaim 回 tok。worker.js 有改，部署時一起上。
- **土地公尋寶**：畫面上方訊息（toast）和倒數橫幅重疊 → 橫幅出現時訊息往下移（body.th-on）。
- **名字顯示距離**：LBL_FAR 16→30 m（相機距離）。
- **貓咪跟隨**：改成沿著玩家走過的腳印（trail）走，高度用 groundAt()（跟人一樣的樓梯判斷），所以會跟著上禪房樓梯、進套房。走不動 4 秒或差太遠就直接出現在身邊（catBeside）。模擬器測過：跟著從一樓爬到二樓（高度 0→5.5）。
- **貓咪救援**：貓咪面板和大地圖都有「🆘 貓咪救援」。兩個路人從附近走過來、把貓抬在中間，放到你身邊後離開（CAT.resc）。
- **別人的貓**：presence 多一個 `pc`（跟著你的貓的毛色 +1，沒有＝0）。別人那邊每位有貓的玩家身後會有同毛色的貓跟著（RCAT，最多 8 隻，「畫面上的人物：全部關掉」時不畫）。
- 測試頁兩個都重新發佈。真手機都還沒測。

## 11/12 20:50 — 馬路退到石欄杆外、精力回復調整；三間店版部署
- 主委：「側殿旁邊欄杆內都要是瓷磚，馬路不會超過欄杆，重新畫馬路」。廟東側的石欄杆在 x 25.6，舊馬路從 x 24.6 開始（欄杆站在柏油上，欄杆內是人行道磚）。改：ROAD x 26.2–32、廟側人行道只剩欄杆外 25.75–26.2 一條＋路緣石、對面人行道 32–37；欄杆內（22.75–25.75）鋪廟埕的磚（yardTex）。路燈（禪房群組座標 25.75→26.35）跟著移。可走範圍：街上要 x>25.9（欄杆只有斑馬線那個缺口能進出）；從廟走到禪房／商店的路線先走到 x 26.4 再轉彎（planPath0 的 innRoute 起點 24.3→26.4），不會穿過欄杆。完整版小鎮主街（x 22.8–33.2）和舊路的接頭寬度不一樣，之後要對齊。
- 精力：溫泉每分鐘 +2、禪堂靜坐每分鐘 +1、睡覺不回、零食不變。
- 主委說「改好就部屬」→ 推 shops-only 到 main。

## 11/12 21:20 — 假人去後殿拜拜（未部署）
- 主委：「假人為什麼沒有走到後殿去拜拜」。查：參拜指引的假人其實會照順序走到後殿／側殿（路線正常、沒有走不到），但一趟 16 站要好幾分鐘，加上只有 3 成假人是參拜角色，所以平均 22 個假人裡只有 1.2 個在後面（快轉模擬 800 秒量的）。
- 改：參拜角色有一半直接從觀音那站開始（後殿、側殿的神明→虎爺→金爐）；新進場的參拜假人可以從整條路線任何一站開始；掛網的假人 35% 站在後殿或側殿（rearSpot）。→ 平均 3.3 個在後面。
- 名字顯示距離：假人（lodUpdate 的 n.label）和真人（LBL_FAR）都是 100 m（主委 11/12 22:34；從相機量）。

## 11/12 22:10 — 六款新頭飾（未部署）
主委給一個 glb（六頂排成 3×2）。`tools/hats3/mk.py`：先 gltfpack -si 0.025（200 萬面→5 萬）、依連通塊中心切成六頂、貼圖 1024（lite 512）→ gltfpack -cc -kn → `public/hats3.glb`、`hats3-lite.glb`；圖示 `public/hat3-icons.webp`（一排 6 格）。
- HAT3（存檔代碼順序接在最後）：h_claw 夾娃娃夾子、h_astro 太空人頭盔、h_geisha 藝妓髮飾、h_ramen 拉麵碗帽、h_crane 仙鶴頭冠、h_cake 草莓蛋糕帽。HAT3_FIT 是初步位置，主委可用「頭飾定位」微調。ACC_IDS 現在 58 個（存檔代碼上限 78）。
- 取得：夾子只從夾娃娃機（隨機禮物時 40% 先給夾子，沒拿過才會）；其他五款加進扭蛋機（HAT_FIT_CHAIR 補空項目）。太空人頭盔主委沒說怎麼拿，先放扭蛋機。
- 特效：夾子＝人浮在半空約 0.3 m，以頭頂為支點像鐘擺，起步、停下、轉彎會晃（clawFloat，用 parts 的旋轉／位移；坐下、動作、躺床時不套用）。太空人頭盔＋太空人裝＝走路一步一大跳（月球漫步）、移動速度 ×1.5（Avatar.update 的 speed）。藝妓＋夏日浴衣＝身後三圈紅色發光圈（keep rings，HFX.need 判斷衣服）。拉麵＝大團白煙＋「～」。仙鶴＝身後紅色夕陽光環（back）。蛋糕＝四顆發光草莓繞著頭（FXT "berry"，orbit glow）。
- 模擬器截圖看過六頂的位置和特效。真手機沒測。
- 下雨：靜思禪院的落葉地和草地不再變濕反光（wxWetInit 跳過 x<-22.6 整塊在禪院裡的地面）。
- 11/12 22:15 追加：夾子掛著時腳不走路（clawFloat 把 legs 固定、只跟著擺動微晃）；仙鶴改成整片紅色夕陽圓盤＋外圈細放射線（keep sun，SUNRAY_TEX 線從圓盤邊緣才開始）；藝妓不論衣服都有櫻花瓣繞頭轉＋飄落，紅色光圈仍要配浴衣（HFX.needKeep 只管 keep）。
- 別人移動一段一段：走路時 presence 每 0.8 秒才送一次（10/31 為了省 Cloudflare 額度從 0.14 秒改的），送的是 0.5 m 前的目標點，別人那邊走 0.5 m 就停下等。改：用搖桿或鍵盤走時，送「沿著前進方向約 3 m 前」的點（presenceGoal，會避開走不過去的地方），別人那邊就一路連續走；停下時送真正位置。送的次數沒有增加。
- 11/12 22:30：夾子掛著時手也不擺（只跟著晃一點點，拿香時不動手）。主委用頭飾定位調好的值寫進程式預設（HAT_FIT_CHAIR：h_astro、h_geisha、h_ramen、h_cake）。主委無限平安幣與扭蛋幣：me.sp 時每 0.4 秒補回 999999 幣、200 枚扭蛋幣（SHOPS 區塊最後）。

## 11/12 22:36 — 部署
- main = 3d2725f（shops-only）：六款新頭飾、假人去後殿、名字 100 m、禪院下雨不反光、走路同步變順、夾子手腳不動、主委無限錢與扭蛋幣、仙鶴夕陽、藝妓櫻花。audio-fix 用 merge -s ours 記下（內容早已移植）。

## 11/12 23:50 — 我的房間變溫馨、窗外真的風景、歌仔戲音量（房間只在 audio-fix；音量兩邊都有，未部署）
- 房間：背景改暖色深棕（原本冷色紫黑）；左牆一盞暖色壁燈（PointLight #ffb46b，白天 .35／黃昏 .75／晚上 1.15，加燈罩、光暈、地上一圈暖光）；牆腳、地板沿牆、後面兩個牆角加淡淡的陰影漸層（假 AO），房間有層次；半球光改暖色、晚上調暗讓壁燈當主角。
- 窗外：不再用畫的圖。roomView() 做一個小 3D 風景（天空漸層、太陽／月亮、星星、三層遠山、山下的廟、門前斜坡、小路、樹、花），自己一個 scene；房間畫完後，窗玻璃那塊先寫 stencil，再用一台「站在窗邊往外看」的相機把風景畫進窗框的範圍（只畫在 stencil 內，視角跟著房間旋轉稍微轉）。白天／黃昏／晚上換顏色（roomViewTint，顏色要 convertSRGBToLinear）。測試用：ROOMX.tint(0|1|2) 切時段、ROOMX.dbg() 拿場景。
- 歌仔戲・布袋戲：音量面板多一條「歌仔戲・布袋戲」（VOL.o，預設 50%），歌聲和配樂都只跟這條走（原本跟音效、音樂）。

## 11/12 23:59 — 小鎮在測試版打開、主街對齊、兩首新音樂（音樂兩邊都有；小鎮只在 audio-fix；未部署）
- 小地圖畫出小鎮、溪谷、沙灘（audio-fix 的 MM_TOWN=true；shops-only 沒有小鎮）。
- 小鎮主街的柏油跟 11/12 移到欄杆外的舊路對齊：street() 多兩個參數 a0/a1（柏油範圍），主街三段用 ROAD_A0=26.2、ROAD_A1=32，中線 29.1 和舊路連起來；兩邊人行道寬度不同（西 3.4 m、東 1.2 m）。
- 音樂：主委給兩首 m4a → `public/outsong.mp3`（欄杆外的世界：禪房那邊、商店街、小鎮；禪院除外）、`public/roomsong.mp3`（我的房間，Shopping Day）。128 kbps；比 music.mp3 大聲約 3.5 dB，所以 TRK_TOP 是 .25／.26。切換在 want=… 那行（out：|x|>25.6 或 z<-50.6 或 z 超過前面欄杆）。
- 11/13 00:05 修正：新音樂沒聲音——MIX 表沒有 out／room（變成 NaN），已補上；靠近欄杆時預先載入 out（trkPrime，手機才放得出來）。
- 11/13 00:10 夾娃娃：對準（爪子離扭蛋中心不到半顆）就一定夾起來，之後上升／移動時還是可能掉；判定改用爪頭實際位置（會擺盪），不是滑軌位置。
- 11/13 00:20 夾娃娃：爪子停在扭蛋中間的高度（stopY＝底＋一半高＋.15），夾起來的球掛在爪子裡，不是頂在爪子上面。SX.clawDbg() 測試用。
- 主委工具「重置今日」：除了原本的（神明遊戲、夜市、算命、收驚、紅線、插香…），再把每天限定的都歸零：打工班數、夾娃娃夾中次數、精力補滿＋今天恢復量歸零、貓咪挖寶次數、每日任務、簽到（保留連續天數）。

## 11/13 01:30 — 我的房間能「住」了；磁磚全廟統一；欄杆外音樂（未部署）
- 音樂：在禪房那側（欄杆外、但 z 已經比後殿還後面）有時放後殿的歌——後殿的判斷排在欄杆外前面。改成先判斷欄杆外（isOut），欄杆外永遠是外面的歌（禪院仍是禪院的歌）。兩個分支都改。
- 磁磚（主委：「整個廟裡外部的磁磚統一，要對紋，不要拼接感」）：廟埕、後埕、側殿旁、殿內地板原本每塊各自從自己的角落開始排磚，接縫處會錯開。floorUV 改成：每塊平放的地板用「它在世界中的位置 ÷ 磚的週期」當貼圖座標（廟埕磚 4.4 m 一個週期＝55 cm 磚，殿內 4 m），貼圖不再各自 repeat（floorsPlain 換成 texRep(…,1,1)）→ 全廟同一張格線，從一塊走到另一塊磚縫是連續的。側殿旁欄杆內那條（商店那次加的）也用同一格線、同樣的光澤和凹凸（之前是另一種材質、磚比較大）。兩個分支都改。模擬器俯視截圖看過接縫。
- 我的房間（只在 audio-fix）：
  - 面板多一個「生活」分頁（進房間預設）：點家具就用它。床＝走到床邊、躺上去、閉眼（臉換成閉目眼）、蓋被子、頭上飄 💤、房間燈光稍暗、鏡頭拉近；按「起床」或點別的地方會掀被起來。椅子＝走到椅子前坐下（腳會輕輕晃）。衣櫃＝走過去、閃光，面板換成「衣櫃」（款式只列有的、衣服顏色、配色、頭飾、配件、髮型），每換一次人轉一圈。燈（布罩檯燈、提燈、月兔燈、和紙燈籠、塑膠袋燈、蠟燭、水晶壁燈、紙燈籠壁燈、閃電霓虹燈）＝點一下開／關，真的會照亮（場景裡預留 3 盞點光源，切換不會卡）；左牆的壁燈也能點（或用按鈕）開關。其他擺飾點了會跳一下、冒小圖案（音樂盒冒音符＋小旋律、咕咕鐘叫、時鐘顯示時間、招財貓冒金幣…）。
  - 被子：照床架顏色（從床模型的床頭板、沒有床頭板就從側邊取貼圖顏色，調成柔和的同色系），用射線量床墊高度、哪頭是床頭、床墊寬度、有沒有床尾板；再用射線量躺著的人身體上緣，被子貼著身體（胸、手、腿、腳尖的起伏）再抹平一點，兩側垂下床緣、沒有床尾板就床尾也垂下，上緣有一條反折的淺色布邊。會呼吸起伏，蓋上去／掀開有拉被子的動畫。
  - 走路會繞過家具（10 cm 格子找路），走不到會說「有東西擋住」。
  - 家具分頁選到一件時：「角度」滑桿 -45°～45°（地上的是轉、壁掛是傾斜，按「擺正」歸零）；擺飾・盆栽・壁掛・掛畫有「大小」50%～250%；窗簾有「寬度」60%～160%。
  - 不能重疊：地上兩件的範圍和高度交疊就不行（小東西放在桌面上可以），同一面牆上的兩件掛飾不能疊，掛飾也不能跟貼牆的家具同高度疊在一起（窗簾只算 12 cm 厚，床可以放在窗簾下）。拖動時撞到會只沿一個方向滑、或停住並閃紅；轉 90 度、調大小、調角度撞到會退回。新擺出的家具會自己找空位。已經存檔的舊擺法如果本來就疊在一起不會自動改，移動時才會擋。
  - 存檔：每件家具多 t[4] 大小、t[5] 角度、t[6] 燈開著；取回碼在房間資料最後多一段（舊的碼讀起來就是沒有，不受影響）。燈的開關沒放進取回碼。
  - 模擬器測過：睡覺（被子顏色取到橘色木床、腳尖不穿出）、坐椅子（面向正確）、衣櫃（轉身面向鏡頭）、檯燈開燈、重疊規則。真手機沒測。測試用：ROOMX.use(n)、ROOMX.act()、ROOMX.blk(t)。

## 11/13 02:15–03:30 — 天后小鎮大擴建（主委睡前交代：「不用問我，直接做到額度用完」）（只在 audio-fix／完整版測試頁，未部署）
- 規劃文件「天后宮大地圖與玩法總規劃」補完：大地圖（每區位置與狀態）、種植、收集與圖鑑、鎮民好感度與活動、經濟數值、施工順序。
- 房子組件（town1.js 的 kbld）：用種子挑零件拼房子：粉彩牆或紅磚、騎樓（柱子＋機車停在裡面）、陽台欄杆＋盆栽＋晾衣、鐵窗、冷氣、花台、圓窗、水塔、頂樓加蓋、斜屋頂／四坡頂／瓦屋頂＋屋脊、煙囪、店面玻璃、條紋遮陽棚、橫招牌＋直立招牌；1–4 層樓高度不同。窗戶晚上會亮（兩種材質，一半亮一半暗）。
- 小鎮重新排（TOWNB：每條街一排一排算出來，大家都一樣）：老街兩側店和住家錯落、中間空一段變噴水池小廣場（土地公小廟）；老街電線桿＋電線、橫跨街道的紅燈籠串、自動販賣機。主街西側兩段建築；新的「西側巷弄」（理髮廳、美容院、燈籠、土地公廟）；住宅巷每棟不同（我的家位置不變）。店面分散：家具行、雜貨店（老街北）、釣具行、中藥行、早餐店、照相館（老街南）、書店、飲料店、花店（主街西）。小地圖多「小鎮」分類（鄰居家、準備中的店不列）。
- 南岸（過河的木拱橋 x 61.5）：森林（松樹、圓樹、蘑菇、倒木、燈籠、螢火蟲），三座泉池（34,-157）（100,-158.5）和女神泉（104,-183）；天后山（中心 66,-212、高 34 m、半徑 42 m），螺旋步道（約 1/10 坡度，欄杆、三張休息長椅），山頂露營區（營火會閃、點光源、兩頂帳篷、木頭椅、野餐桌、燈籠、望遠鏡、招牌）。groundAt 在 z<-143.6 走 TOWNX.ground（山的高度）。
- 望海沙灘：海邊咖啡（木屋、遮陽棚、三張陽傘桌）、四張躺椅＋陽傘。
- 釣魚（life1.js，新模組 LIFE）：站在任何有水的地方（大河、溪谷、泉池、女神泉、海）旁邊，會出現「🎣 釣魚」。拋竿 → 魚影靠近 → 輕咬 1–3 下（這時拉會嚇跑）→「咕咚」0.75–0.95 秒內拉 → 拉力條（按住收線、放開放線，白線留在綠色區讓進度滿；拉太緊 0.6 秒斷線、太鬆 2.2 秒脫鉤）。33 種魚（淡水 18：大河、溪谷、泉池、女神泉；海水 15），稀有度 4 級，有的只在某時段（遊戲裡的清晨／白天／黃昏／夜晚）、下雨、或流星夜出現。魚先用程式畫（每種顏色、花紋、形狀不同），之後主委給模型填 FISHGLB 就好。釣竿在釣具行（竹釣竿 300、好釣竿 1800：綠區寬、稀有魚多）；魚在釣具行／雜貨店賣（價錢依大小）。背包最多 40 條。
- 圖鑑（魚）：淡水／海水分頁，沒釣過的是黑影，點進去看出沒地點、時段、條件、最大尺寸、數量。背包裡有「圖鑑」。
- 湖之女神：女神泉丟 100 幣（一天一次）→ 女神從泉裡升起（程式做的：長袍、光環、光暈）問金的、銀的還是普通的；說「普通的」拿回 100＋500 幣＋1 扭蛋幣，說謊就沒了。
- 營火：烤棉花糖（一天 3 次，金黃色時拿起來精力 +5）。海邊咖啡：椰子汁 60（+15）、芒果冰 90（+25）、冰咖啡 45（+10）。躺椅：點了躺著聽海浪（只有文字）。
- 10 位鎮民：阿土伯（駝背、拐杖、白髮鬍子，噴水池）、林阿姨（胖、圍裙，雜貨店前）、小胖（矮胖小孩，小吃廣場）、阿翔（高瘦登山客，山頂）、美玲（高挑、旗袍，海邊咖啡）、老王（壯、斗笠、鬍子，碼頭）、阿嬤（矮小，住宅巷）、阿凱（高壯，老街東）、小雨（小女孩，公園）、博士（高瘦、眼鏡、白袍，森林泉池）。在家附近散步，走近出現「💬 跟○○說話」。好感：每天聊天 +1、每天送一次禮物 +3（喜歡的 +5），好感 10／30／60 回贈（300 幣／扭蛋幣＋家具／1000 幣＋2 扭蛋幣＋家具）；30 以上可以「打聽消息」（稀有魚條件、流星時間地點、女神泉、花圃、美容院）。玩家 55 m 內才產生身體，離開 75 m 就收掉。
- 理髮廳：10 款精緻髮型（男：韓系逗號瀏海、紳士油頭、狼尾、蓬鬆捲毛、武士丸子頭；女：公主捲、空氣瀏海鮑伯、緞帶雙丸子、蝴蝶結高馬尾、花冠編髮），1600–3000 幣，可先「試試看」。美容院：眼睛 10、鼻子 10（新的臉部欄位 look[13]）、嘴巴 10，600–1500 幣。買過的在一般「換裝」也能選，沒買的有 🔒。存檔代碼最後多一段（頭髮第 6 位元、鼻子），舊代碼讀起來沒有。LOOK_RANGE 的嘴巴改成 MOUTHS.length，多一格鼻子。
- 小吃廣場：擠冰淇淋（出口左右移動，按下去擠一圈，對準才疊得上去，7 層完美）、中藥對對碰（16 張翻牌，60 秒）。一次 30 幣，每天前 10 次（合計）有獎勵（最多 90 幣、表現好精力 +3）。
- 流星：大約三個遊戲晚上一次（遊戲日編號算出來，每個人看到的時間地點都一樣），從天上劃下來落在 10 個地點之一，留下發光碎片和光柱到天亮。走近按「🌠 撿起流星碎片」：伺服器 /meteor 記第一個人（新增在 worker.js 的 Lobby；測試頁用 mock）；第一個：流星石＋3 扭蛋幣＋1000 幣；其他人：星砂＋200 幣。流星夜女神泉和海裡會出現兩種傳說魚。NPC 會預告時間地點。測試：LIFE.meteorTest()。
- 我的花圃：河濱公園的花圃入口（原本六塊花圃換成拱門）進去是自己的場景（跟我的房間一樣）。12 塊田；種子在花店（向日葵、鬱金香、番茄、草莓、高麗菜、玫瑰、南瓜，20–120 分鐘），長三階段、每階段要澆一次水才會長（忘了不會死）；收成可賣花店／雜貨店，或送 NPC。
- 視角卡進屋頂：小鎮裡相機原本沒有碰撞（還會套到廟後面的判斷，常被拉到很近）。現在 camOK 在小鎮走 TOWNX.camOK：不進任何房子的盒子（含屋頂高度）、不進山和溪谷的坡。廟裡面的屋頂沒有改（不確定主委卡在哪裡）。
- 模擬器都跑過：釣魚整個流程、圖鑑、背包、NPC 外型和對話、理髮廳（頭髮）、美容院（眼睛鼻子）、兩個小遊戲、流星、花圃、森林／山／泉／女神泉／咖啡廳畫面。真手機都沒測；效能（森林＋山的地形、10 個 NPC）沒在手機量過。

## 11/13 07:45 — 小鎮生活也進存檔（主委：「為什麼會不見 為什麼不能存」）
- 原因：之前只是還沒把新東西寫進存檔代碼（取回碼＝伺服器存的那份），不是不能存。
- 現在代碼最後多一段 LIFE.pack：釣竿、買過的髮型和五官、魚圖鑑（每種釣過幾條、最大尺寸）、背包裡的魚（每種幾條；尺寸回來時用該種的中間值）、10 位鎮民的好感和回贈紀錄、花圃（種子、收成、12 塊田各種什麼、長到哪、有沒有澆水）、流星石和星砂。舊代碼讀起來就是沒有這段。
- 長度：房間擺滿 24 件家具時整個代碼 467 字，伺服器上限 900，還有空間。
- 順序規則：FISH、NPCS、SEEDS 之後只能往最後面加，不能插中間或刪，不然舊代碼會讀錯。
- 順手修：鎮民回贈禮物的紀錄用錯位元（10/30/60 直接當位元會重疊，30 那份永遠不會給），改成 1/2/4。
- 模擬器測過：存進去再讀出來，全部一致。

## 11/13 11:40 — 主委的十隻魚模型＋釣魚改成看浮標（未部署，只在完整版）
- 主委給一個 glb（十隻魚排成 2 欄 × 5 列，194 萬面）。`tools/fish/mk.py`：先 gltfpack -si 0.03（→ 5.8 萬面，每隻 3–8 千）、依連通塊切成十隻、每隻置中並縮成長度 1（頭朝 −x）、貼圖 768 → gltfpack -cc -kn -noq → `public/fish.glb`（1.1 MB；不量化，因為遊戲裡的扭動是在魚自己的座標彎的）。圖示 `public/fish/<id>.webp` 和黑影 `<id>-d.webp`（從原始模型側面畫出來）。
- 十隻對應：左欄上到下 鱸魚 bass、鯉魚 carp、吳郭魚 tilapia、鯰魚 catfish、龍魚 arowana；右欄 虹鱒 trout、金魚 goldfish、孔雀魚 guppy、溪哥 zacco、錦鯉 koi。其中鱸魚、龍魚、虹鱒、金魚是新加的魚種（加在 FISH 最後；共 37 種）；原本的「大肚魚」改名孔雀魚。其餘 27 種還是程式畫的。
- 釣起來：魚從水裡跳出來到玩家身旁、頭朝上掛著扭動（頂點著色器：一道波從頭傳到尾、越靠尾巴越大），鏡頭轉到正面看人和魚，約 2.7 秒後出卡片。魚的長度照釣到的公分數。
- 釣魚玩法（主委：「切換浮標，讓玩家決定拉竿時間」）：拿掉拉力條。現在是直立的浮標（紅頭白身）：魚影靠近 → 浮標小小點幾下（這時拉會嚇跑；少見以上的魚偶爾會有比較深的假動作）→ 整支沉下去 → 在時間內按「拉竿！」就釣到（常見 0.95 秒、少見 0.8、稀有 0.62、傳說 0.5；好釣竿 +0.18 秒）。釣魚時鏡頭移到側上方，浮標看得清楚。
- 存檔代碼的小鎮段改版本 2（先寫有幾種魚），版本 1（33 種）也讀得到。
- 測試頁：fish-model.js、fish/*.webp 要跟著發布。

## 11/13 13:10 — 人物合併（效能）、釣魚拉扯回來＋12 支釣竿＋20 種餌＋成功音樂（未部署）
- 效能第一步（兩個分支都有）：廟裡每格約 660 次繪製，其中約 4 成是人（每個人平均 75 片：每一撮頭髮、每顆扣子各一片）。`avMerge`：`_setLook` 結束後把每個人的 hair-*、hat-*、outfit-* 群組裡「同一個材質」的小片就地合成一片（位置、法線、貼圖座標照搬，鏡像的片翻轉三角形方向）。每個人 75 → 52 片；廟裡同一個位置 660 → 545 次（−18%）。不合併的：逐點上色的頭髮（雙色髮）、配件 gear（有會動的肩上寵物、項鍊）、手腳。合出來的幾何在下次換裝時釋放（`this._mg`）。測試開關 `window.NO_AVMERGE=1`。同一頁先不合併拍一張、再合併拍一張比對：外觀一樣（差異只有腳下影子和鏡頭 1 像素的晃動）。
- 還沒做：靜態建築再合併（237 片、129 種材質，最多再省約 100 次）、看不到的殿內不畫。遠處不會換成簡化模型（主委不要）。
- 釣魚（主委：「拉扯小遊戲為什麼不見了；越稀有越難拉；可以換釣竿、釣餌」）：流程現在是 浮標（自己決定拉竿時機）→ 拉中了進入拉扯（按住收線、放開放線，白線留在綠色區讓進度條滿）。越稀有：綠色區越窄（常見 34%、少見 27%、稀有 20%、傳說 16%）、魚衝得越兇、進度越慢、掉得越快。拉竿時機抓得準（0.25 秒內）進度條起跳 25%（否則 12%）。
- 釣竿 12 支（RODS）：溪釣 5（竹製手竿 300、玻纖溪流竿 1500、碳纖長竿 4000、路亞竿 9000、和竿 22000）＋隱藏「女神的金釣竿」（女神泉誠實回答滿 3 次送）；海釣 5（岸拋入門竿 500、磯釣竿 2500、遠投竿 6000、船釣竿 14000、石鯛竿 30000）＋隱藏「星辰釣竿」（有 1 顆流星石或 8 份星砂時，釣具行的「？？？」會出現「打造」）。能力：ctl（綠色區加寬 0～15%、容許拉過頭）、pow（收線 ×1～1.75）、luck（稀有以上機率 ×1～2.6）、win（浮標沉下去可拉的時間 +0～0.25 秒）。溪釣竿用在大河／溪谷／泉池，海釣竿用在海邊；沒有對應的竿不能釣。可在釣具行換使用中的竿。店裡用星星顯示 操控／力量／魚運。
- 釣餌 20 種（BAITS，一包 10 份 40～280 幣，魚咬一次用一份）：溪 10（練餌、蚯蚓、紅蟲、地瓜玉米餌、溪蝦肉、川蟲、毛鉤、雞肝、活餌小魚、路亞假餌）、海 10（南極蝦、青蟲、活蝦、誘餌粉、魷魚條、魚肉塊、木蝦、小螃蟹、活餌鯖魚、鐵板）。每種餌有愛吃它的魚（依真實釣法：鯉魚吃地瓜玉米、鯰魚吃雞肝、鱒魚吃川蟲毛鉤、透抽咬木蝦、鬼頭刀追活餌和鐵板…）：那些魚出現機率 ×4；用餌時魚來得快（等待 ×0.6）；餌對了：可拉時間 +0.1 秒、綠色區 +2%、進度 ×1.15。釣魚畫面左下可以換餌。圖鑑釣過的魚會寫「愛吃」。
- 釣到的音樂：約 2 秒的小號角（上行、三個亮音、長和弦；稀有以上多兩個高音）。用 tone() 合成，沒有音檔。
- 存檔代碼小鎮段版本 3：多釣竿（12 位元）、使用中的竿、女神誠實次數、20 種餌數量、使用中的餌。舊的 rod 1／2 會換成新的竿。
- 注意：主委規則「物品效果不寫在描述裡」——釣竿用星星、餌寫的是「什麼魚愛吃」的釣魚知識，沒有寫倍率數字。若主委覺得這也算寫效果，再拿掉。


## 11/13 15:10 介面改淺色・有光澤（測試頁，未部署）
- 主委：「介面改成淺色系 做有光澤的感覺」。做法：不動原本的樣式，在第一個 <style> 最後加一段覆蓋樣式（標記 /*<<THEME*/ … /*THEME>>*/），原始檔 tools/src/theme1.css，注入用 `python3 tools/src/theme_inj.py public/index.html`。要還原只要把標記中間清空。
- 內容：面板、圓鈕、標籤改珍珠白＋金邊＋上緣高光；主要按鈕維持漆紅、加玻璃高光；面板裡的字改深咖啡；直接壓在 3D 畫面上的字（名字、按鈕下的小字）維持淺色加深色描邊。
- 故意保留深色的：煙火編輯、載入頁、小地圖、禮物卡、收銀機、列車過場（在 theme1.css 最後一段用區域變數保留舊的米色字）。
- 模擬器看過：主畫面、背包（含物品說明）、釣具行、圖鑑、鎮民對話、換造型、我的房間（生活／家具）、釣魚中。沒看過：設定、聊天、公告、求籤、抽籤結果、店鋪經營畫面、花園、提示條（toast）、真機。這些可能還有零星深底或字看不清的地方，主委看到請截圖。
- 同一批補記：頭髮合併後戴頭飾的問題（4c72049）——合併時把「戴帽要藏的髮片」和「要留的髮片」分開合，並記在 userData.hatHide；360 個角色 × 6 種頭飾和沒合併的版本比對，差異 0。


## 11/13 18:40 — 部署：只修「靜坐、泡溫泉不回精力」（main = hotfix-en，從 3d2725f 只加這一筆）
- 原因（模擬器重現）：恢復量是用「每格畫面的時間」算的，而每格最多只算 0.07 秒。手機畫面慢（廟裡每秒不到 14 格）時，坐一分鐘只算到幾秒，幾乎不回。改成用真實時間（performance.now，單次最多補 5 秒）。規則沒變：靜坐每分鐘 +1、溫泉每分鐘 +2、每天最多回 66。
- 另外：已滿 100 或今天已回滿 66 時坐下，以前完全沒訊息，現在會說明。
- 模擬器：靜坐 30 秒 +0.49、溫泉 30 秒 +1.00、到上限 +0 並出現說明。真機未驗證。
- 已合併回 shops-only 和 audio-fix（之後部署仍可直接推）。其他東西（淺色介面、小鎮等）都沒有上線。


## 11/13 20:45 — 閃退後自動省電（hotfix-en，未部署；部署時把 hotfix-en 推到 main 即可，只比線上多這一筆）
- 主委貼的閃退紀錄（18:23–20:13，150 筆）：kill 65（iPhone／iPad 61），位置分散（走動 35、面板 11、剛開 10），同場真人中位數 23；ctxok 79 都自己恢復。剛開就 kill 的 10 筆 rem=0、tex≈60，代表載入本身就把手機撐爆，而原本只會減人物、不會降畫質 → 一直重來直到 Safari 顯示「重複發生問題」。
- KQ（mz.kq）：只在手機。上次在畫面上被關（mz.alive 沒 bye、不是 ctx）且「玩不到 1.5 分」或「10 分鐘內第二次」→ lv+1（1＝省電 Q.low，2＝低配 Q.lite＋省電）。玩家手動選「高」時 lv2 不強制低配。三天沒再被關 lv−1。手動換畫質或卡片按「維持原本」→ lv0，6 小時內不再自動升。卡片取代人物減量卡（兩件事一起說）。
- 模擬器（iPhone UA）：剛開被關→lv1 省電＋卡片；再被關→lv2 低配（抗鋸齒關、解析度 0.6）；維持原本→回到 auto；三天後 lv1→0。沒有錯誤。真機未驗證。


## 11/14 00:50 — 介面改回黑透，只有物品欄、圖鑑是白色（測試頁，未部署）
- 主委：「介面改回黑透色 只有物品欄 圖鑑改白色」。theme1.css 全部改寫成只作用在 #sheet.lt；openSheet() 在 kind 為 bag／lfDex／lfDexOne 時加上 class "lt"。其他面板、按鈕、提示條全部回到原本的深色。


## 11/14 01:50 — 禪房合併（hotfix-en，未部署；部署時把 hotfix-en 推到 main）
- 主委：從廟去禪房會卡。量到：側門外／馬路上一次要畫 800～1100 件，禪房的牆、屋頂、地板是最大宗（cut-away 用到的 ~600 片沒被 innMerge 合併；面群組 groups>1 的 BoxGeometry 也被排除了，其實單一材質不影響）。
- 做法：innCutMerge 把 INN.cut 的牆／屋頂／清水模皮（513 片→22 件）和地板（116→2）依材質合併。沒有 cut-away 時畫合併版（原件 visible=false＋userData.mergedOff）；走進樓上房間（cutMode "2"）時換回原件。地板原件隱藏但照樣可以點（raycast 不看 visible，跟側殿的隱藏地板一樣）。測試開關 INN.mgTest(true) 顯示原件。NO_INNMERGE=1 整段關掉。
- 驗證（模擬器，同一個畫面、同一台相機切換比對）：13 個位置差 0～3 個像素；畫的數量：馬路 625→366、商店街 932→550、禪房北側 498→319、門口 386→270、大廳 339→225；樓上兩間房 cut-away 正常。真機未驗證。
- 「從外面不畫禪房裡面」試過：一樓的東西從窗戶和門看得到（像素比對有差），樓上看不到的只有 3 件，不值得做，沒有放進去。


## 11/14 02:40 — 元氣早餐店：疊漢堡（只在 audio-fix／完整版，測試頁，未部署）
- 主委給的圖：14 種漢堡料、元氣早餐店背景、驚訝的小鳥／飛碟／媽祖／千里眼／順風耳。tools/burger/cut.py 切成 public/burger/*.webp（料 240 寬、角色 300 寬，驚嘆號跟角色在同一張）。
- 程式在 tools/src/burger1.js，也貼進 life1.js（L.more4 的 "tw:bfast"）；town1.js 兩處 "tw:soon:早餐店" 改成 "tw:bfast"。
- 規則照擠冰淇淋：一次 30 幣，料在上面左右晃，點一下落下；偏離下層超過 36%（47px/130px）滑掉→結束；差 5px 內算「完美」並對齊。晃動速度 1.6→3.8 rad/s（越高越快），晃動中心每層隨機偏一點。最下層、最上層是麵包（收工或滑掉時自動蓋上）。
- 獎勵（主委定的 50／100 層＋我補的中間層，可以改）：10 層 100、20 層 250、30 層 450、40 層 700、50 層 1000＋1 扭蛋幣、100 層 2000＋2 扭蛋幣；10 層以下每層 8 幣。每天前 10 次有獎勵；50、100 層大獎每天各一次。1000 層隱藏獎勵：星砂 10 顆（d.dust，跟流星的星砂同一種），一輩子一次，說明裡不寫。
- 畫面（世界高度 px，一層約 14px）：店 0–420、雲和小鳥 470–800、太空與飛碟 840、銀河和行星 960–1100、天堂 1180 起，媽祖等三位在 1300–1370（約 90 層），漢堡靠近時會跳。開遊戲時 window.MZ_NO3D=1，主畫面暫停 3D 繪圖省電。
- 存檔碼：LIFE 版本 4，多存最高紀錄（10 bit）和 1000 層獎勵（1 bit）；舊碼照讀。round-trip 驗證過。
- 模擬器：自動玩 8 層、跳到 20／30／60／85 層截圖、滑掉結算都正常。真機手感、難度沒驗證。


## 11/14 03:20 — 雜貨店→元氣早餐店、招牌不閃、鎮民真的身材（完整版測試頁，未部署）
- 老街北排 x46 原本的「雜貨店」改成「元氣早餐店」(tw:bfast，疊漢堡)；南排 x64 原本的「早餐店」改成「雜貨店」(tw:grocer，收魚和收成)，兩個功能都還在。
- 招牌閃：模擬器的 3 種檢查（相機微移比對、同平面三角形搜尋、街景）都沒抓到看得見的閃爍，只找到牆裡看不到的重疊。可能是手機深度精度比較差。保險做法：ksign 招牌離牆／門多 2.5 公分並加 polygonOffset；在小鎮裡（相機 z<−50.5）相機 near 0.15→0.4，深度精度約 2.7 倍。真機未驗證，主委若還看到閃，請截圖告訴我是哪一間。
- 鎮民身材：不再用 root.scale 整個拉。bodyShape(av,sh)：腿長（身體跟著抬高 lift 群組）、軀幹寬／厚／高、手臂長、粗細、頭的大小各自調；鞋子、手、扣子這種小東西只移位置不變形。10 位各自的 sh 在 NPCS 裡。林阿姨的圍裙從一塊板子改成包在身前的弧形。L.npcLine(x,z,old) 是測試用的排隊。


## 11/14 05:00 — 第一批：拜筊籤香可收、路口、禪房卡住、美容院合併（測試頁，未部署）
- 拜／筊／籤／香：右邊多一顆 ▾ 收起，收起後畫面下方中間只剩「🙏 參拜」可以叫回來；記在 localStorage mz.actFold。兩個分支都有。
- 小鎮馬路：路面是一塊塊平面（柏油、人行道）＋黃色中線小方塊，烘焙時同材質會合併成一塊，所以效能幾乎沒差；問題是「主街的人行道直接橫過側街路口、中線穿過路口」。現在 XSTREETS 記側街位置，主街在路口那段的人行道換成柏油、中線在路口不畫。
- 禪房卡住：量到小鎮的區塊在你走到禪房附近（75 m 內）時才蓋、才第一次編譯它們的著色程式（禪房附近會多 21 個），手機上這一段很可能就是卡住的那幾秒。改成載入時（whenEssential，保險 8 秒）就先蓋 gate／oldE1／oldE2／mid 四個區塊，讓暖機在載入畫面時編譯。另加「卡住紀錄」：畫面停超過 2 秒會送一筆 kind="slow" 到閃退紀錄（含位置、新貼圖數、新著色程式數），一個人最多 6 筆、每分鐘最多 1 筆。兩個分支都有卡住紀錄。真機效果未驗證。
- 理髮廳和美容院合併成「💇 美容院」（髮型、五官兩個分頁，設計師：「您好，請問有預約、有指定設計師嗎？」）。原本理髮廳那棟改成「文具店」（準備中）。
- 小鎮區塊載入時間記在 TOWNX.loadLog（模擬器每塊 10–60 ms）。


## 11/14 06:00 — 第二批：小鎮街景（完整版測試頁，未部署）
- 外牆磁磚：5 張灰階磁磚圖（二丁掛、馬賽克、10 cm 方磚、直條磚、油漆）＋每棟一個顏色（TILE_C），牆用 KW() 建，貼圖座標以公尺計，所以磁磚每面大小一樣、同磁磚同色的房子共用一個材質（烘焙照樣合併）。舊的磚線拿掉。
- 屋頂：隨機只出平頂、平頂＋大鐵皮加蓋（tin：藍／綠／橘／白／灰的鐵皮，波浪紋）；斜屋頂只給 1～2 樓的老磚房（tile）或指定的（我的家 gable）。原本隨機的 hip／gable 拿掉。
- 招牌：橫招在一樓接二樓的牆面上（騎樓：二樓下緣 FH+.42；非騎樓：雨棚上方 3.3），比牆凸出 .14～.16；直招離牆 .72。店面的二樓不放陽台、冷氣、花台；有直招的店整棟不放陽台。
- 電線桿、燈籠柱、路燈：BND 算出每排房子之間的空隙，gapNear() 挑最近、沒被用過的空隙（同一區重蓋時答案一樣，GAPM）。電線桿移到北側路緣 −74.3，燈籠線兩端都在空隙上，老街南側與巷子的路燈也是。
- 模擬器：老街、巷子改前改後截圖，沒有錯誤。真機未看。


## 11/14 07:00 — 第三批：店家老闆開場（完整版測試頁，未部署）
- tools/src/keepers1.js（也貼進 life1.js）：KEEP 每家店的人（外觀、身材、聲音 KV、動作 mode、台詞）。KS 是站在店門口的老闆（38 m 內才生出來、70 m 外收掉），店門前有一個小櫃台。點店：LIFE.keeper(k,open) 先演一段（台詞一句接一句，泡泡＋babble 聲音，男女老少音高不同，「？」尾音上揚、「！」比較大聲），再打開店的面板或遊戲；3 分鐘內再點只說一句短的；演到一半再點就直接開店。
- 動作：釣具行阿財伯哼歌晃頭玩竿（同時開窗）；家具行美雲姐打瞌睡 zzZ→驚醒跳一下→「我沒有在睡喔」；早餐店阿龍和秀琴吵架（8 組隨機），兩人面對面比手畫腳，最後一起喊「你！要不要來幫忙！？」；中藥行陳伯瞇眼張望；書店文雄被書卡住舉手；冰淇淋奶奶招手；一粥七天阿秀姨慌張張望（叫玩家名字）；花店雅琪老師優雅；飲料店小安、阿哲一起跳著喊；美容院 Kevin 擺 pose。
- 店名重新對應：中藥行 tw:herb（小吃廣場的中藥攤拿掉）、書店 tw:book、飲料店 tw:drink、照相館 tw:photo、南排 x64 改成「一粥七天」tw:congee、雜貨店搬到主街西側 tw:grocer。還沒做好的遊戲先顯示「準備中」（SOON）。
- 招牌規格統一：橫招 5.4×0.72 m、直招 0.62×2.5 m（有二樓的店都有直招，一層樓的飲料店沒有）。TOWNX.signs 列出每家的尺寸。主委給圖後：放 public/signs/<id>-h.webp、<id>-v.webp，在 town1.js 的 SIGN_IMG 加一行就會換上。


## 11/14 08:30 — 第四批：店家遊戲＋每日排名（完整版測試頁，未部署；伺服器要部署才有真排名）
- tools/src/games1.js（也貼進 life1.js）。L.games[key] 讓 more4 直接開遊戲；SOON 只剩照相館。
- 排名：worker 新增 /rank（GET 今日前 20、POST 交分數，每人每天留最好的一次，最多 400 人）和 /rankclaim（問昨天的名次，一人一次）。遊戲：burger、ice、drink、congee、herb、book、flower。mock.js 也有。
- 🧋 飲料店：20 種台灣飲料（DRK），一班 3 杯，按住出料放開停，每層倒到線上（誤差 1.5%／4%／8% 分三級），可能中途加冰水位 +7%，滿出來就結束那杯。每天前 5 班有薪水（分數×1.2）。
- 🥣 一粥七天：看 10 秒→點回來，3 桌（3／5／7 樣小菜，第 2、3 桌加飲料和湯，鹹粥要記芹菜）。三桌全對送 3 碗鹹粥（d.cg）；吃了今天幸運 +10（最多 50，d.lk），釣魚稀有魚權重 ×(1+幸運/50)。每天前 5 次有獎。
- 🌿 中藥行：主委的 14 種藥材圖（public/herbs/*.webp，tools/burger/cut_herbs.py），20 樣、45 秒、錯 3 次內、對 17 樣以上成功。成功：大還丹（d.dhtI，背包吃→d.dht +1，精力上限 enMax()=100+dht，最多 200）；吃滿 100 顆後改給錢或藥材包（d.pk）。index.html 所有 100 的精力上限改成 enMax()（存檔碼裡的精力還是 7 bit、最多存 100，因為每天會補滿）。
- 📚 書店：6×6 推積木（bkMake 隨機擺、bkSolve 用 BFS 確認最少 7 步以上），紅色「老闆」從右邊出去。分數＝100＋最少步數×5－多走的步×4－秒數/4。獎品：元氣百科（精力+20）、疾走之書（永久走路 +1%，最多 15%，d.spd，lfSpeed()）、食譜（d.rcp）、夾錢的書。
- 💐 花店：隨機 3 種花材，拖進花瓶；評分＝主枝高度（花瓶 1.5–2 倍）、天地人 1：¾：½、不對稱、主花單數、2–3 色、重心、不擁擠、用完花材。60 分以上 1 扭蛋幣（每天前 3 次）、90 分以上「這盆花太美了」5 扭蛋幣（每天一次）。原本的買種子在「買種子」按鈕。
- 🍦 超巨大冰淇淋：3D（另一個小 WebGL 畫布，關掉就釋放），主委的冰淇淋機圖在上面，手指按住出冰、左右滑轉杯子；轉速比太慢堆歪（重心偏過頭會倒）、太快超過 0.35 秒會斷；每轉一圈算一圈。排名第二天打開時結算：前 5 名 2 扭蛋幣、6–10 名 500、其他 300。一次 30 幣。手感數值（rAt、v、門檻）沒有真機調過。
- 疊漢堡結算也上排名。
- 修正：GAME_DAY 原本用 d.gd，會蓋掉花圃資料（存檔時出錯），改 d.gday。


## 11/14 09:30 — 第五批：照相館「爺爺奶奶的相簿」（完整版測試頁，未部署；伺服器部署後才有共用的委託地點）
- tools/src/photo1.js（貼進 life1.js）。阿光（照相館老闆）第一次會講 6 句故事，送「爺爺的相機」：右下多一顆 📷（camBtn）。
- 相機：取景框、快門（閃光＋喀嚓）、相簿、離開；主委多一顆「📌 設為委託地點」。拍照＝renderer 畫一張縮成 360 寬 JPEG。站在委託地點 5 m 內、鏡頭方向差 40° 內就算拍回來：照片存在這台手機（localStorage mz.ph.<i>），送 100 幣，每 10 張多 1 扭蛋幣。
- 相簿：最多 50 格，還沒拍回來的顯示主委那張照片的「受潮版」（泛黃、模糊、水痕），點開看地點提示；拍回來的並排顯示。
- 主委設地點：在畫面中間偏下（螢幕 y −0.3 那條視線碰到地面的地方）放爺爺（紳士帽、眼鏡、西裝）和奶奶（旗袍）兩個人、藏起自己，拍下來，再填名字與地點提示存檔。主委也能刪地點。
- 伺服器：GET /photospots（地點清單）、GET /photospot?i=（那張照片）、POST /photospot（要主委密碼；新增／覆蓋／del 刪除；照片 ≤120KB）。mock 也有。
- 存檔碼小鎮段 v5：相機、50 格拍回來沒、大還丹已吃／未吃、疾走之書 %。


## 11/14 10:00 — 第六批：營業時間、鎮民散步、好感度八卦（完整版測試頁，未部署）
- tools/src/hours1.js（貼進 life1.js）。HOURS（台灣時間）：早餐 6–13、一粥七天 18–02、飲料 10–22、冰淇淋 11–21、中藥 9–20、書店 10–21、花店 9–19、美容院 10–20、照相館 10–19、釣具 5–20、家具 10–21。營業時間外點店只會顯示「不在店裡（營業時間…）」，店裡的人沿著店前的街散步（櫃台收起來）；主委不受限制。
- 好感度 d.ka[key]：每天第一次進店 +1（最多 100）。10／30／60 解鎖三段八卦（GOSSIP），進店時 45% 機率說一段（泡泡＋提示條）。第三段多是隱藏任務的開頭（還沒做任務本體）。

## 11/14 12:40 第 7 批（主委 12:11 的回饋）
- 店家：點門 → 切到「店內畫面」（貨架、櫃台、老闆站櫃台後，上方對話框打字＋說話聲），不再站在門外擺攤。`life1.js` ivBuild/ivOpen/ivLine/ivClose，index.html 加 `window.MZ_VIEW` 繪圖分支。
- 中藥行改「對對碰」翻牌（16 張 8 對、60 秒）：`herbPairs`。舊 herbSort 留著沒用到。
- 冰淇淋改成 softserve 玩法：尖餅乾杯在下、手指在下方圓盤轉動/移動杯子，冰從上面一直掉，堆歪會倒；不用冰淇淋機圖片。
- 釣竿：主委兩張圖切成 12 個圖示 `public/rods/r0-11.webp`（第二張=溪釣 0-5，第一張=海釣 6-11）；手上 3D 釣竿依圖做外型（`rodModel`/`ROD_LOOK`：握把、配色環、導線環、捲線器、和竿櫻花、石鯛竿石紋、星辰銀河、金竿翅膀寶石）。釣具行面板改白底（openSheet lt 加 lfTackle）。
- HUD：參拜指引／一鍵參拜／拜筊籤香只在廟裡（body.out-temple）；收起鈕修好（!important）；左右轉鈕拿掉；精力條變細。shops-only 分支同步。
- 未部署。worker 的 /rank、/photospot 仍待部署。

## 11/14 13:20 第 8 批
- 測試頁左上「🏮 去小鎮」（mock.js → window.MZ_GOTOWN，在 town1.js）；鎮口 z −50.5…−51.6 走不過去的縫補起來（WALK 主街改到 −50.3）。
- 店內：改用 body.inshop（原本 hideui 連 .sheet 都藏，所以進店後沒有購買/遊戲畫面）；店內不畫名字標籤（lblClear）；面板開著時藏「離開」；兩人店鏡頭退後。早餐店問「要不要幫忙」時兩人一起轉向玩家。
- NPC 說話聲 babble 音量 .13→.5、濾波 Q 6→3（原本幾乎聽不到）。手機上仍待主委確認。
- 陳伯 → 許伯（全部）。
- 禪房出來卡：在禪房裡登入/重整時，外面的東西都是隱藏狀態，warmUp 的 compile 只編可見物件，走出去一次編 ~60 個 shader。warmUp 現在暫時打開隱藏物件（燈光除外）一起編。
- 參拜按鈕只在廟裡：原本的獨立 <script> 拿不到 meAv，一直沒作用；搬進 town1.js。shops-only 分支的同一段也還是壞的（那邊沒小鎮）。

## 11/14 14:30 第 9 批（主委 13:28 的 13 項）
- **規則：每次改版都在「主委工具 → 🧪 測試模式」(life1.js `L.testPanel`) 加一段這次的測試按鈕。** 測試模式：TM.on 時店家不管營業時間、小遊戲沒每日上限；TM.hour 調店家時鐘；不存檔。主委平常也要遵守營業時間。
- NPC 鼻子：npcLook() 把 5 號（豬鼻）、8 號（兩點）換成 1 號。
- 一粥七天：玲姊＋君君兩位老闆；照分數給錢（分數×0.8，最高 360），三桌全對再送三碗鹹粥。阿秀姨→玲姊。店面一閃：櫥窗和門重疊 3 cm → 櫥窗改成到門前為止（寬 w−1.55）；店門口有一根燈籠柱插在店面中間 → gapNear 不再選在房子前面（inB）。
- 家具只在家具行買（ROOMX.furnShop，白底）；家裡「家具」分頁只能擺，沒買的顯示「到家具行買」。地板／壁紙／地毯還是在家裡試鋪後買。
- 主委打字不過濾（chatCheck → me.sp 直接過；別人的訊息用 chatCheck0）；主委的話在別人畫面也不過濾（av.sp）。主委許的願存到伺服器後，別人重新讀取時還是會過濾（伺服器沒有 sp 標記）。
- 撒紅包：hbFakes 每次 5–10 個假人跑來搶（只在本機畫面，不會向伺服器領）。測試模式有「撒紅包＋假人」。
- 許伯：agedFace() 畫皺紋、眼袋、法令紋、白眉，頭髮純白。
- 屋頂「奇怪木條」＝瓦屋頂的屋脊條方向跟屋頂相反，橫著插出來。已轉正。
- 冰淇淋：杯子跟著手指轉（順時針就順時針），以前冰落點是鏡像的；冰量 ×14（之前幾乎長不高）；冰柱一直往下流；杯身加紙套（有紅色記號看得出轉動）；深藍背景。
- 飲料店：3D 透明杯；水面兩個晃動模式＋漣漪；放開後還會再流 0.22 秒、等 0.9 秒才判定；冰塊落下會推高水位、浮在線附近；每杯限時（5＋層數×3.2 秒）。沒用外部物理引擎。
- 中藥：14 張圖重新去背（人參裡混的當歸片、當歸上的鬚、陳皮的碎片拿掉，邊緣收 1px）；開局前先把 8 種圖讀完並解碼，進中藥行就先讀 14 張。
- 按鈕不重疊：測試版標籤和「去小鎮」移到上方正中；背包下只留幣數（精力已在上方）；店內藏測試標籤。手機 390×844、電腦 1366×768 都截圖看過。

## 11/14 15:20 第 10 批
- 飲料店：開始倒加冰的那一層後，先提示「3 秒後加 N 顆冰塊」，杯上一圈閃爍藍線＝加冰後會到的水位（跟著目前水位移動），3 秒後才掉。測試模式「飲料：一定會加冰」。
- 屋頂：低樓層瓦屋頂機率再降（磚房 45%、其他 5%），約 1/8。中藥行本來就指定瓦屋頂。

## 11/14 15:40 第 11 批
- **NPC 沒聲音的真正原因**：說話聲 babble() 寫在商店街模組（SHOPX 的 IIFE）裡，小鎮店家（LIFE 模組）叫不到，錯誤被 try/catch 吃掉，所以一直沒聲音（前兩次調音量都沒用）。現在商店街模組掛 window.MZ_BABBLE，LIFE 用它。模擬器確認進店後有產生聲音。
- 一粥七天閃：遮雨棚紅白條原本左右互相重疊 1 cm、又跟前面那條橫條擠在一起 → 改成不重疊、白條稍微高一點、橫條往前。是否就是主委看到的閃，待手機確認。

## 11/14 16:20 第 12 批
- 冰淇淋照主委的錄影（softserve 那款）重做：噴嘴固定，冰是一條有紋路的粗冰條，彎下來落在甜筒上；手指在下方圓盤的位置＝甜筒的位置，畫圈就一圈圈疊上去；上半截偏離下半截會搖晃、傾斜，太歪就「失去平衡了」；鏡頭會跟著拉遠。甜筒口先有一球冰。冰條不能疊在剛擠出的自己身上（延遲 9 點才算支撐），停著不動會攤成一坨不會長高。模擬：每秒約 0.9 cm。
- 釣魚：誘餌粉→白蝦仁（同一格存檔位置）；沒有餌不能拋竿（自動選這種水域第一種有的餌），釣到一半用完會收竿；左下角「換竿・換餌」打開小面板，可換釣竿（立刻換手上模型）和釣餌，魚上鉤時不能換。
- 海釣竿換成主委 15:30 的新圖（r6–r11 圖示重切），3D 外型加捲線器（紡車式／鼓式，線的顏色照圖）。
- 測試模式加：新冰淇淋、釣餌全給、清空釣餌。

## 11/14 17:00 第 13 批（冰淇淋第三版）
- 冰條截面是真的六角星（three 的 TubeGeometry 每圈推成 6 角，慢慢扭轉），不是貼圖；正在擠的那段每格重畫（不再一段一段冒出來）；噴嘴下來的冰條也是星形，會流動。
- 一開始不再懸空：甜筒不動時不擠新冰（冰條直接落進甜筒口那球），開始移動才疊；同一點的重複點不加（會讓曲線壞掉看不見）。甜筒不動時頂多一個小突起，要一直畫圈才疊得高。
- 甜筒和第一球不會歪，只有上面的冰會晃、會倒；冰落點下面沒東西 → 懸空一下（最多 5 點）就整坨倒（「冰滴到地上，整坨倒了！」），懸空的部分不能撐住後面的冰。倒的時候只有冰掉下去，甜筒不動。

## 11/14 17:20 第 14 批
- 主委的 10 張店面圖（public/shopimg/<店>.webp，1600 寬）：小鎮一樓櫥窗貼這張圖（填滿、置中裁切，town1.js shopPic），進店後當背牆（ivBuild，蓋掉原本的假貨架）。對應：釣具行、早餐店、家具行（古董收藏那張，待主委確認）、雜貨店、美容院、花店、書店、照相館、飲料店、中藥行。一粥七天、文具店沒有圖。
- 20 個釣餌圖示（public/baits/b0–b19.webp，順序跟 BAITS 一樣）：釣具行清單、釣魚時的換餌面板。
- 一粥七天門口的木製餐車（congeeCart，照主委照片：木頭車身、玻璃櫃、鍋子、斜屋頂、「一粥七天」布簾、燈泡串、長椅），只在營業時間擺出來，點了一樣進店。遮雨棚改紫白條。
- 低面數風格第一步：自然物件改成切面（石頭帶青苔、樹冠多面體、六角樹幹）、溪谷和森林撒草叢與星形花；女神泉拿掉名牌，加上升起的亮粉和斜射光束。溪谷／海邊／小鎮的整體改造還沒完成。

## 11/14 18:40 第 15 批
- 店面櫥窗：一片平面＋shader 看進 1.1 m 深的小房間（背牆＝主委的圖，地板／天花板／側牆延伸圖的邊緣顏色，三盞崁燈，玻璃反光條），外加實體窗框（顏色取自圖上的框）。圖已先裁掉畫上的外框。town1.js shopPic。
- SHOP_PIC 改成 key→檔名；家具行不再用收藏圖；「文具店」改「收藏家小屋」(tw:soon:收藏家小屋，點了顯示準備中)。一粥七天加櫥窗（店內那張）。
- 主委的 12 扇門（public/doors/d0–d11）按 SHOP_DOOR 對應每家店。
- 招牌：主委的橫招（zip）、直招（10 張＋一粥七天橫直）放 public/signs/<id>-h|v.webp；每塊招牌後面加 8–10 cm 厚的底板（直招圖本身有支架，去背）。
- 拿掉所有指示牌、公告欄（含今日功課那塊與 tw:board 站點）。
- 中藥對對碰：木桌底、青花碗蓋著，藥材換主委新的去背圖（修掉黃紅毛邊、人參混到的碎片）。
- 流星碎片：金色發光五角星＋金色光點往上飄＋金色光柱。
- 海魚 +10（虱目魚、秋刀魚、烏魚、白鯧、赤鯮、紅魽、章魚、小丑魚、黑鮪魚、旗魚），接在 FISH 最後（存檔順序不變），已加進對應釣餌。圖示目前是程式畫的，沒有模型圖。

## 11/14 19:05 第 16 批
- 一粥七天一直閃的真正原因：街上自動產生的一棟房子（x 64.0–72.9）跟一粥七天（x 64–71）蓋在同一個位置，兩面牆在同一個平面上互相搶（雨遮、二樓磁磚都在跳）。TOWNB 現在會刪掉跟有名字的店重疊的自動房子（另外也多了 TW.B 方便查）。
- 櫥窗裡的側牆、天花板、地板改成整片同色（SHOP_ROOM，從每張圖挑出牆色和地板色，例如釣具行藍色），不再拉長圖的邊；進店畫面的牆和地板也換成同色。

## 11/14 19:10 第 17 批
- 冰淇淋：前幾層（約 3 cm 內）黏著甜筒不晃；冰落點下面沒東西 → 第 2 點就判失敗「冰沒接到，掉到地上了！」；光線變柔（半球光加強＋環境光、主光變弱、冰加一點自發光）。
- 直招沒出來：直招是單面平面，從另一側看不到 → 加一片背面，兩面都看得到。

## 11/14 19:50 第 18 批
- 直招：拿掉背後底板（從一側看是黑板子）；一粥七天橫招放大到最高 1.45 m。
- 每個遊戲加音效（life1.js GSN：倒飲料咕嚕、擠冰淇淋、掀碗、配錯、上菜、推書、剪花、漢堡落下）。
- 海邊：出海口的木棧改成橫跨溪流的小拱橋（MOUTHB 改窄）；拿掉沙灘上那片木板平台；躺椅靠背方向修正、枕頭移到頭那邊；躺椅變成座位（TW.lounge，kind "lounge" 半躺），點了直接躺上去，起身鈕起來。
- 走到海邊霧會散開（near 160／far 420），離開恢復；海面加陽光反光（太陽方向的亮帶＋閃光點），海上空加太陽。
- 草地↔沙灘、老街出口↔溪谷 的顏色漸層。
- 車站旁的河：大草皮蓋在水面上方 10 cm，近看就穿出來 → 草皮在河的範圍挖空，加河床。
- 晚上路燈：燈泡隨夜晚變亮、光暈、地上暖色光圈。
- 花圃改成溫室（白框玻璃屋、裡面三排菜），花圃畫面裡也有溫室骨架和玻璃牆。BLOCK 加溫室範圍。
- 區塊載入加 try（TW.loadErr 記錯誤）。
- 測試模式加：海邊、溫室、河邊、晚上／白天。
- 還沒做：走不過去的地方加欄杆／樹叢、中藥行木桌圖（等主委說是哪張）。

## 11/14 20:10 第 19 批
- 招牌：signPic 改成有厚度的盒子（橫招 14 cm、直招 16 cm，側邊用招牌邊色），直招兩面都貼同一張圖；拿掉 ksign 裡直招的背板（造成兩邊不一樣長）。盒子要 polygonOffset=false。
- 魚模型：主委 7 張魚表（tripo glb，~200 萬面／張，每隻魚是一塊獨立網格）→ tools/fish/mk2.py 拆成 36 隻新魚，存 public/fish2.glb（2.5 MB，6 張 640 貼圖，法線 int8、UV uint16，KHR_mesh_quantization）＋ public/fish/<id>.webp、<id>-d.webp 圖示。
  - 沒有 gltfpack（沒網路），用 numpy 減面：每隻魚切 32 格，同一格同一塊 UV 島的點合併；位置／法線按格子共用，接縫不會裂。每隻約 800–4800 面。
  - 用 1e324bca、c6a3ce1c、be06afbf、9eb00065、fda1cdd3、33c41eb9；c2169c8e 是重複的（翻車魚、鯊魚、皇帶魚）沒用。蘇眉（1e32 第 8 隻）不在魚表沒用。be06 的錦鯉、鱸魚、紅龍、虹鱒，fda1 的吳郭魚、鯉魚、孔雀魚、溪哥、鯰魚、像泥鰍那隻 → 已經有了沒用。
  - 9eb0 的錦鯉當「泉之錦鯉」、金色龍魚當「金鱗仙魚」——待主委確認。龍王鯛還沒有模型。
  - life1.js：FMODEL 加 36 種；fishLoad 同時載 fish、fish2；wagMat 改成每個材質一份（以前全部共用第一隻的貼圖）；L.hold 等到那隻魚的模型到了再拿，換魚時拿掉上一隻。
  - 測試模式加「下一隻新魚模型」「圖鑑全部點亮」。
  - 測試頁檔案上限 512 個（已用 479）→ 新魚圖示打包成一個 fish-pack.js（window.FISH_PACK，fishIcon 本來就會先看它），發布前在測試頁 index.html 的 </head> 前加 `<script src="fish-pack.js" async>`；fish2-model.js 用 make_model_js 的方式產生。正式站直接讀 public/fish/*.webp 和 fish2.glb，不用這兩個。

## 11/14 21:10 第 20 批
- 得意屋家具：主委的櫥窗（shopimg/furn.webp，裁到框內）和招牌（signs/furn-h、furn-v，從去背圖裁）；SHOP_PIC/FRAME/ROOM 加 furn。
- 沒開的店：招牌不發光、變暗，櫥窗變暗（shopPic 加 lit uniform；TW.SL 登記每家店的櫥窗與招牌，TW.tick 每秒用 LIFE.openNow 檢查——用 performance.now 計時，因為小鎮很重時 dt 被夾住）。LIFE.openNow 不看測試模式「全開」，只看時鐘（測試模式可撥時鐘）。
- 心語花店改成「花束打工」（bqGame，取代舊插花）：工讀生照客人訂單包花束。38 種花材、6 種包裝紙（後層畫在花後面、下半段再畫在花前面蓋住花莖）、5 種緞帶；後／中／前排；從花架往上拉進花束、或點一下直接放；拉出花束就拿掉；限時 100 秒。評分 100：指定花材 35、顏色 25、數量與禁止 20、包裝 10、時間 10；缺指定花材最多兩星。打工費 ★★★500／★★300／★200（直接加平安幣，畫面沒有任何價格）。12 種訂單（BQO）。圖：public/flw/（tools/flower/cut.py 從主委的花材圖切）。雅琪老師→雅琪店長。⚠️ 主委規格沒寫每天上限，所以沒設上限。
- 溫室：三間、不透明（霧面白膜），第二、三間門上交叉木條，點了說準備中（SOON tw:gh2/gh3）。花圃畫面拿掉溫室骨架、小屋、樹、圍籬，只剩草地＋12 塊田；田面是主委的土壤圖，作物是主委的生長圖（public/garden/<作物>-<0..3>.webp，tools/garden/cut.py 去背），用 Sprite 立著。西瓜、哈密瓜、白蘿蔔、康乃馨、牡丹的圖也切好了，但存檔碼裡田的種子只有 3 bit（最多 7 種），要加新作物得改存檔格式，先沒加。
- 中藥對對碰背景：主委的古老木桌圖（herbs/table.webp）。
- 測試頁檔案上限 512：新圖打包成 img-pack.js（window.IMG_PACK），程式用 MZIMG()／IMG_PACK 先找包裡的，正式站直接讀檔。
- 測試模式「11/14 晚上 4」：花束打工、得意屋家具、時鐘撥 3 點／恢復、三間溫室、花圃全作物階段、小鎮讀取狀態（主委說小鎮少一塊、中藥行那條不見，模擬器裡看得到，還沒重現）。

## 11/14 21:40 第 21 批：一粥七天・深夜出餐大挑戰
- 取代舊的「記菜單」（congeeGame → czGame）。照主委規格：120 秒、三桌（1/2/3 號桌）、點桌看單、從 7 類 44 道料理點進托盤（最多 8 份，同一道顯示 ×n，點托盤上的拿掉一份）、清空托盤、送餐；每桌托盤各自保留。完全正確才算；錯了「送錯餐啦！」扣 10 秒、失誤 +1、訂單保留。完成後 1.2 秒補新單。難度：0–3 張 2 道各 1 份（常見料理 CZ_EASY）；4–7 張 2–3 道、可能 ×2，加湯品／小菜／炸物；8 張以上 3–4 道、全部料理。
- 結算：8+ ★★★ 鹹粥 ×3、5–7 ★★ ×2、3–4 ★ ×1，結算當下直接放進背包一次（重開結算視窗不會再給）；不給平安幣。排行改成「張」。
- 鹹粥（既有的 d.cg 道具）：吃一碗精力 +min(100, 上限−目前)，滿了不吃、說「精力已經是滿的了」；不受每天 66 恢復上限限制（主委規格沒寫）。說明不寫效果。存檔碼 LIFE 版本 6 加鹹粥數量（8 bit），讀舊碼相容。
- 修了一個舊錯：life1 裡呼叫 enMax() 但它在商店模組裡，叫不到（大還丹說明、吃大還丹、energy()）→ SHOPX 匯出 SX.enMax，life1 自己包一個 enMax。
- 料理圖：public/congee/d00–d43.webp（主委 44 張，裁邊縮到 180）。分類是我照名稱分的，CZD 陣列。注意：炸紅燒肉（肥）（瘦）同一張圖、鹹蜆仔和蒜泥鮮蚵同一張圖（主委素材說明也提到），只能看名字分。
- ⚠️ 規格要求伺服器驗證獎勵；目前遊戲的背包、精力都在前端存檔＋存檔碼，沒有伺服器發獎流程，所以是前端發放（每局只發一次）。
- 測試模式「11/14 晚上 5」：直接開始、直接結算 8 張、精力設 40。

## 11/14 23:00 第 22 批
- 中藥對對碰：碗整體往下（margin-top 20vh）、上方計時列加深色底；音效：開始、翻碗、配對成功（good+serve）、配錯（miss）、蓋回去（thud）、最後 10 秒滴答、贏／輸。
- 一粥七天料理圖重新去背（tools/congee_cut.py）：歐氏距離侵蝕 12px 找出主菜（旁邊菜的細邊會消失）→ 擴回 12.5px，再去掉盤外零碎、開運算去掉盤緣殘渣。
- 花束打工改版：店裡背景（主委的花店圖裁出工作台那張，flw/shop-bg.webp）；一開始就有淡淡的包裝紙＋虛線圈標出花要放的地方，放到圈外會被退回；改成三步驟 ① 挑花 → ② 包裝紙 → ③ 緞帶（可上一步）；花可以「↔ 翻轉」（點一下選花，沒選就翻最後一枝），「↩ 拿掉」也是對選中的那枝；包裝紙遮罩：紙口以下只畫在紙的範圍內（FC/MC 兩張離屏 canvas，destination-in），花莖不會跑出紙外。
- 釣魚時不能移動：fishTick 設 window.MZ_HOLD（釣魚中＝true），走路（搖桿／鍵盤）和點地走路（walkTo）都看它；開始釣時把目標拉回原地。

## 11/14 23:20 第 23 批
- 西側巷弄（美容院、收藏家小屋那條）：燈籠柱原本每 5.5 m 一根，剛好站在兩家店門口 → 改用 gapNear 放在房子之間的空隙。
- 美容院：Kevin 講完話、開髮型／五官面板時，離開店內畫面，鏡頭轉到自己的臉（同「頭飾定位」的 customizing＋pvMode face），試試看馬上看得到；關面板恢復。salonOpen 裡的 salonView()；closeSheet 對 lfSalon 結束 customizing。

## 11/14 23:59 第 24 批
- 擠冰淇淋搬進新店「美琪冰店」（oS 列，釣具行與中藥行之間，a=43 w=6.4），用主委的櫥窗（shopimg/ice）、橫招（signs/ice-h）、直招（signs/ice-v）；門用 4 號。原本廣場上的冰淇淋攤（STALLS 第一個）和 tw:ice 站點拿掉，冰淇淋奶奶改站店門口（拿掉 spot）。
- 新選項 awnUp：雨棚往上（美琪 .42），橫招、直招跟著往上。
- 60風飲料店改 2 樓，才有直招（只有 2 樓以上的店有直招）。
- 花圃：地面換成主委新的土壤圖（garden/ground.webp，平鋪），拿掉草叢；作物圖對準田的中間（Sprite center .5,.3）。

## 11/15 04:20 第 25 批：美容院大改＋造型定位
- 髮型：主委的灰模（tripo_convert_9bf3cad7，21 款：男 10、女 11）→ tools/hair/mk.py → public/hair2.glb（h00…h20，int16 位置，載入時 hair2Load 轉回 float；r128 的 getX 不會自動除 32767，要自己乘 .8/32767）。look[1] 25–45；用玩家選的髮色上色。舊的 10 款付費髮型（25–34）被取代。用 loadRaw0 直接載（排隊會被擋住）。
- 眼睛 48 款、嘴巴 64 款：主委的圖 → tools/face/cut.py → public/face/eyes.webp（8 欄，192×96）、mouths.webp（8 欄，144×96）；faceTexture 用 faceEyes／faceMouth 貼圖。前 15 款眼睛、前 12 款嘴巴免費（順序盡量對上舊款），其餘在美容院買。
- 鼻子改立體（buildNose，10 款），不再畫在臉上。
- 美容院四個分頁：髮型（含免費髮色）／眼睛／鼻子／嘴巴，列表有縮圖。擁有紀錄改用一般數字的位元（超過 32 個），存檔碼 LIFE 版本 7；舊碼的嘴巴擁有紀錄歸零（編號變了）。look[7]、look[9] 各多 1 bit；修了 lookCode 把 >31 的值夾成 31 的舊錯（髮型 ≥32 會壞）。
- 換造型分頁：臉／眼睛／鼻子／嘴巴／髮型／服裝；頭飾分頁拿掉（創角也沒有），玩家的 look[6] 歸 0（NPC 還是有頭飾）。
- 造型定位（主委工具，頭飾定位旁邊）：FIT2 —— 每款新髮型（hr25…hr45：大小、上下、前後、左右、前後傾）、眼睛 f_eyes（大小、間距、上下、傾斜角度）、鼻子 f_nose（大小、上下、前後）、嘴巴 f_mouth（大小、上下）。眼鼻口是所有款式共用一組。跟頭飾定位存同一個地方（/hatfit，測試頁存手機）。worker 的筆數上限 80→200（⚠️ 要部署 worker 才生效；沒部署前超過 80 筆會被截掉）。
- 測試頁：face/*.webp 進 img-pack.js；hair2-model.js 另外產生。
- 還沒做：新髮型戴帽子（扭蛋頭飾）時不會把頭頂壓扁；眉毛會壓在新眼睛上緣。

## 11/15 04:50 第 26 批（修正第 25 批）
- 主委：舊的眼睛嘴巴沒說要刪；新增的全部是美容院花錢買的。→ 舊的畫的眼睛（0–24，前 15 免費）和嘴巴（0–13，前 4 免費）原樣留著；主委的圖接在後面：眼睛 25–72（EYE_PIC=25）、嘴巴 14–77（MOUTH_PIC=14），全部要在美容院買。舊嘴巴擁有紀錄不再歸零。
- 擁有紀錄：每 30 個一個數字（h、e、e1、m、m1、m2…；ownKey／ownHas），存檔碼 v7 每樣一個 bit（OWN_N：h21、e58、m74、n10）。look[7]、look[9] 各多 2 bit。
- 髮型太粗：GRID 34→60（每款約 2 萬面），改成每款一個檔 public/hair2-00…20.glb（各約 240 KB），有人戴才抓那一款（hair2Load(n)）。public/hair2.glb 刪除。
- 測試頁：21 個 hair2-NN-model.js（GLB_HAIR2_NN），hair2-model.js 拿掉。

## 11/15 13:40 第 27 批：造型定位改成「每一款各自調」（這個帳號接手）
主委：髮型要能調左右／上下／前後厚度；新鼻子裝上時舊的要拔掉（不然兩個鼻子）；造型定位裡點「眼睛」下面要列出全部眼睛、每一款都能微調，鼻子嘴巴也是；以前點眼睛下面還是頭髮選項；頭髮另外一個項目。
- **造型定位面板**（`HANDLERS.faceFitOpen`）：上面四個種類 👁 眼睛／👃 鼻子／👄 嘴巴／💇 髮型（`FF_CAT`），下面列出那一類的每一款（眼睛、嘴巴是主委圖的有縮圖），點哪一款就戴到自己身上、拉桿只調那一款。最後選的那款各類別分開記（`HFIT.last_e` 等）。
- **每一款各自的設定**：id 是 `e<編號>`（0–72）、`m<編號>`（0–77）、`n<編號>`（1–10）、`hr<編號>`（25–45）。原本共用的 `f_eyes/f_nose/f_mouth` 還在、照樣套用（大小、間距相乘；位置、角度相加，`fit2C`），面板不再顯示。畫的舊眼睛／舊嘴巴也能調（faceTexture 裡用畫布 transform 包起來）。
- **髮型厚度**：`ex` 左右厚度、`ey` 上下厚度、`ez` 前後厚度（乘在大小 w 上）。伺服器本來就收 ex/ey/ez 這三個字母。
- **兩個鼻子**：主委的嘴巴圖裡 豬鼻(65)、狗狗嘴(66)、貓鬍鬚(67)、小丑鼻嘴(71) 自己畫了鼻子 → 戴這幾款嘴巴時不長立體鼻子（`MOUTH_NOSE`）。造型定位調鼻子時，若嘴巴是這幾款，預覽先換成一般嘴巴。
- **要不要設定碼**：正式站按「儲存給大家」直接存到伺服器（/hatfit），不用碼；測試頁只存在那支手機，才要按「📋 複製設定碼」貼給工程師寫進預設值。面板上兩種說明都寫了。
- worker：/hatfit 一次收的筆數 200→400（每款各自存以後筆數會變多）。⚠️ 要部署 worker 才生效。
- 模擬器測過：四個分頁、選款、拉桿（眼睛大小／間距、鼻子大小、髮型左右厚度）、輸出 `{"hr30":{"ex":1.5},"e30":{"w":1.5,"xs":1.4},"n3":{"w":2.2}}`、狗狗嘴不長鼻子，無錯誤。**真手機沒測。**
- 測試頁發佈工具：新增 `tools/test/publish_prep.py`（一次做完 build_test、模型轉 -model.js、家具 pack、fish-pack、img-pack，並列出要放進 artifact 的檔案清單 test-files.txt，418 個檔、163 MB，要分 4 次發佈）。img-pack 現在也包 paperph、ads、catcoat、doors；測試頁另外把 `Image().src` 導向 IMG_PACK。這個帳號的測試頁：https://claude.ai/artifact/AoijZsXok572bn8GTe32K6

## 11/15 13:30 第 28 批：拿掉鼻子造型
- 主委：「把造型的鼻子刪除，不要鼻子造型了」。
- 所有人（玩家、NPC）都不再長立體鼻子（`_setLook0` 不呼叫 buildNose）。look[13] 和存檔碼裡的鼻子欄位留著不動（舊碼照讀），只是不畫；美容院買過的鼻子紀錄也留著。
- 換造型拿掉「鼻子」分頁；美容院拿掉「👃 鼻子」分頁；造型定位拿掉鼻子種類；測試模式拿掉「美容院：立體鼻子」鈕；NPC 對話「眼睛、鼻子跟嘴巴」改成「眼睛跟嘴巴」。buildNose、NOSES、FIT2 的 n1–n10 還在程式裡（沒有用到），要恢復只要把 `_setLook0` 那行加回去。
- 主委問「進商店後 NPC 頭上黑黑的、像沒字的對話框」：模擬器裡 M超商、飲料店都沒重現（店內對話框是白的 DOM），已請主委截圖，還沒修。

## 第 29 批（11/15 15:00）髮型變平滑、狐狸面具不再光頭、帽子黑點、一粥七天大改
- **新髮型（hr25–45）變平滑**：載入時做 hair2Smooth()：先把每個三角形翻成跟原本法線同方向（之前有些面朝反了→深色斑塊），再 Taubin 平滑 10 輪（HAIR2_SMOOTH，平滑但不縮水），最後重算法線。疙瘩跟上色不均大多消失，剩少數小碎片。
- **戴頭飾（HAT_FIT，例如狐狸面具）變光頭**：setAcc 會把「頭頂突出的頭髮」藏起來，新髮型是整顆頭一整塊，所以整個被藏。buildHair2 設 userData.hatHide=0（mergeGroup 也看這個旗子）。
- **帽子上的黑點**：棒球帽/進香帽（hat 3、4）前面的 CircleGeometry 平面 logo 從多數角度看是黑的 → 改成順著帽子前面斜度的小凸起徽章（cap-logo2）。
- **一粥七天 NPC**：玲姊戴鴨舌帽（look[6]=4）、法令紋（agedFace 新選項 fold:1，只畫法令紋）、後面綁包頭（P.bun，帽子會蓋掉髮型自己的丸子，所以另外加一顆在帽子後面＋紅髮圈）。君君開店時站在外面攤車的後側角（junTick，在 npcTick 裡，TOWNX.cart 看得到才出現）；店裡只剩玲姊，台詞改成「我們能給你一點工資讓你打包鹹粥帶走！」。
- **一粥七天遊戲重做（czGame）**：一次一張單（單上寫桌號 1–10），放好菜按送餐 → 跳出 10 桌平面圖選桌。菜對＋桌對才算完成；錯了托盤保留可以改、連擊歸零、畫面晃一下。無時間限制，按「離開」結算。
  - 薪水：第 10 張馬上給 500 平安幣＋鹹粥 1 碗；之後每張 +20，每滿 10 張（20、30…）先發一次，遊戲不中斷；離開時補發沒發的：未滿 10 張 → 5–9 張 300、1–4 張 200；超過 10 張 → 每張沒發的 ×20。（czOwe / czPay）
  - 爽感：單完成的金幣星星爆開、連擊（3/5/10 連擊不同字樣＋音階往上）、快手提示、每行菜對了變綠打勾＋小閃光、發薪全畫面金色＋金幣雨＋音效、進度條「再 N 張發薪」。
  - 排名照舊用完成張數（rankPost("congee",done)）。
- **測試頁**：paperph/ads 不再打包進 img-pack（報紙用 <img src> 讀，route 抓不到 → 照片破圖），改成一般檔案（共 497+1 檔，上限 511）。
- 已知：sim 裡狐狸面具模型要排在載入佇列後面（LQ），所以截圖裡看不到面具，不是程式錯。

## 第 30 批（11/15 16:10）一粥七天手機修正
- 主委：手機上小菜分類列不能往右滑（點不到清涼飲料）、右上「離開」按了沒反應。
- 分類列：整個遊戲畫面 touch-action:none，分類列沒開橫向滑 → 加 touch-action:pan-x；直式手機改成分類按鈕自動換行，全部都看得到。
- 離開：遊戲面板往上蓋到「離開」按鈕（B.style.top 比其他遊戲高），手機點到的是面板 → 按鈕 z-index 拉高。模擬器用真的點按（pg.click，被蓋住會失敗）測過可以按。
- 結算等排名最多 3.5 秒，連不上也會開結算畫面。
- 主委補充「最多只能賺 3000」：解讀成**每天**最多 3000 平安幣（每局上限的話重開就能一直刷）。存在 bag.lf.czD（哪一天）/ czE（今天賺了多少），CZ_CAP=3000。鹹粥照給。開場會寫「今天還能賺 N」，領滿時發薪畫面跟結算會說「今天的工資已經領滿 3000 了」，遊戲照樣能玩、衝排名。模擬器測過（先設今天已賺 2900 → 第 10 張只給 100）。

## 第 31 批（11/15 19:40）刪眼睛、眼睛定位預設值、找問題工具
- 主委：「閃亮大眼、睫毛圓眼、貓眼這一批加入的眼睛都刪除」→ 眼睛 15–24（💄 閃亮大眼…驚喜圓眼，主委眼睛圖之前那 10 款畫的）不再出現：換造型（picRow／chipRow）、美容院（從 EYE_PIC 開始列）、造型定位（FF_CAT）都拿掉；sanitizeLook 和 faceTexture 把 15–24 換成 0（圓眼），所以戴著的人（含 NPC）變圓眼。EYES 陣列沒刪（索引不能動，存檔碼照讀）。`function EYE_DROP(e)` 用 function 宣告（sanitizeLook 在前面就會呼叫）。
- 主委貼了 HATFIT 眼睛定位碼（e25–e72）→ 寫成 FIT2 預設值（MOUTH_NOSE 上面那段 D）。伺服器／手機存的值照樣會蓋過去。
- 黑點（主委：不是帽子，沒帽子的 NPC 也有，點商店走過去的路上出現）：模擬器重現不了（釣具行走過去、對話框清單都正常）。截圖放大看是深棕色膠囊＋金邊，像對話框 bubbleSprite 的底色但沒有字，也可能是 3D 物件。加了測試模式最上面「🔎 點東西看它是什麼」：按了以後點畫面上的東西，列出那個位置的頁面元素、名字／對話框圖（LBL.last，sprite.userData.txt 記文字）、3D 物件（含上層名稱、顏色、座標）。
- 建築不見（主委截圖在 29,-97 一帶，一粥七天那邊也沒了）：模擬器和本機測試頁都看得到，載入沒有錯誤。「🔎 小鎮讀取狀態」移到測試模式最上面，並多顯示讀取紀錄、畫面物件數、記憶體、GL 有沒有掉、霧、省電。等主委按了截圖。

## 第 32 批（11/15 21:30）戴帽子時把穿出帽子的新髮型切掉
- 主委：帽子戴上後，帽子以上的頭髮要切掉隱形；帽子底部不是水平的，要切乾淨；高度讓主委在頭飾定位調。
- 做法（hatDirMap / hairCutOn / hairCutApply，在 Avatar.prototype.setAcc 前面）：帽子模型載入後，從頭的中心往每個方向量「最近的帽子在多遠」，記在 512×256 的經緯度小圖（一個 byte，0–1.2 頭單位）。新髮型（userData.h2）換成自己的材質複本，shader 裡算每個頭髮點的方向和距離，比帽子遠的（穿出帽子、在帽子上面）就不畫；在帽子裡面、寬帽簷下面的保留。不靠水平面，所以斜的帽簷、斗笠、鴨舌帽都照帽子形狀切。
- 頭飾定位多一條「頭髮切線」（HAT_FIT 的 hc，預設 0）：＋ 往內多切、− 少切；拉到最右（≥.59）＝不切（面具、皇冠這類用）。帽子模型晚到時 accHead.userData.onReady 會再算一次。
- 舊髮型照舊用「藏起頭頂突出的部分」。NPC 如果被合併（autoBake）不會切。
- worker /hatfit 收的欄位加 "hc"（⚠️ 要部署 worker，正式站才存得進伺服器；測試頁存手機）。
- 模擬器看過：巫師帽、斗笠、老虎帽、皇冠，各「不切」「切」「背面」。斗笠帽簷下的瀏海保留；老虎帽背面看得到帽子後面開口裡的頭皮（可以把切線往 − 調）；皇冠、狐狸面具建議設不切。

## 第 33 批（11/16 00:20）主委的頭飾＋髮型定位碼、貓腳印閃爍
- 主委貼了 HATFIT（43 頂帽子＋hr25–45 髮型＋e25–72 眼睛）→ 帽子併進 HAT_FIT_CHAIR（含每頂的 hc 頭髮切線：大多設 .6 不切；官帽 −.15、斗笠 −.125、巫師帽 −.085、太空帽 −.115、藝伎 −.11），髮型／眼睛併進 FIT2 預設值那段 D。
- 貓掌帽腳印在柏油上一直閃：腳印放在地面 +.012，跟小鎮柏油（.012）同高 → 改 +.034（高過人行道 .02 和黃色中線頂 .028）。
- 主委問小鎮柏油為什麼有黃線：那是 street() 畫的道路中線虛線（每 4 m 一段，路口不畫）。已問主委要不要拿掉，還沒動。

## 第 34 批（11/16 01:40）釣竿釣餌有感、美食廣場四攤、小鎮馬路同款、地圖補齊與圍牆
- 主委：徹查遊戲獎勵（做成 Docs「雲端天后宮・遊戲獎勵與精力總表」https://claude.ai/artifact/5Qa6uZMnYwd5xKt1sjtm4K）。
- 釣竿／釣餌：fishW/odds/rodFx/rodFxTxt。釣餌對應的魚機率 ×6（原 ×4）、那幾種魚上鉤等待 ×0.4（其他餌 ×0.7）；釣竿：綠色區 +ctl×2、收線 pow^1.8、魚掙扎 /(.5+pow×.5)、魚變大（kz）。釣具行每支竿寫實際加成（綠色區 +X%、收線快 X%、稀有魚 ×、釣到大隻 +X%、上鉤反應 +秒）；每種餌寫「引來：魚名（沒釣過＝？？？）」；釣魚時換竿換餌面板多「這裡現在可能釣到」前 6 種＋機率條，換餌立刻看到變化。
- 美食廣場（小吃廣場 plaza）四個攤位恢復，招牌都改「籌備中」。
- 小鎮馬路：TX.asphalt／pave 改用跟廟前馬路同一張柏油／人行磚（twAsphaltTex/twPaverTex，SHOPX 也露出 asphaltTex/paverTex）；主街（along z）中線改雙黃實線＋白邊線（路口斷開），側街（along x）也加雙黃線和白邊線。
- 地圖：WORLD_BOX={x0:-105,x1:155,z0:-262,z1:95}；整片底草（淺綠，跟山谷/山的草地同色，ShapeGeometry 挖掉河、山谷、海灘、森林、天后山的洞）、東邊沙灘延長、西北南三面白牆紅瓦＋柱子；sea() 拉長到整條東邊；flyClamp 改用 WORLD_BOX（原 ±140 飛到天后山、海邊會卡住）。山谷 valleyH 南北兩端坡下來、瀑布崖往北延到 −43.5 斜下去（原本 z −50 是一面切掉的半座山）。TW.loadAll() 一次載入全部（測試用）。
- 還沒做：地圖內「不能走的空地」用圍牆圍（walkable 是分區的，空地本來就不能走；這次只做了世界邊界牆）。

## 第 35 批（11/16 02:10）經濟調整（主委 11/16 01:19）
- 精力：每天恢復上限 EN_REC_MAX 66→100（等於吃東西、泡湯一天最多 200）。LIFE 新增 enPay(n)（主委 sp 不扣）、EN_SHOP=5：一粥七天、飲料店、早餐店、花店、中藥行、書店、冰店開始一次 −5。
- 漢堡：每天最多 2000（D.e 累計）。
- 一粥七天：CZ_CAP 2000；第 10 張發薪時另外送 2 道店裡的菜（隨機，CZD 除鹹粥），進 LF().gi（"cz:dNN"），可以送 NPC；結算也寫出來。
- 送禮物品通用：GI()/giAdd/GINFO/giInfo/giIc（之後昆蟲 bug:、挖到的 dig: 都放這）。NPC 送禮清單會列出 gi；lfNpcGive 的 id 可以含冒號。
- 花店：FW() 每天 3 班、每班 3 束（lfFlwNext 接下一張）、★70/★★120/★★★170，每天最多 1500；第 4 班擋住。
- 照相館：每張 200＋扭蛋幣 1。
- 釣魚：每次拋竿 −2 精力；每天 30 條（fishDay/fishLeft，sp 不限）；售價 priceK：淡水 ×1.5、海 ×0.7、女神泉 ×1（平均一條約 160～180，30 條約 5000）。
- 種植：澆水一格 −10 精力；種子／售價改（向日葵 60→450 20 分、鬱金香 80→600、番茄 70→190×3、草莓 100→280×3、高麗菜 150→1000 60 分、玫瑰 200→1400 90 分、南瓜 300→2000 120 分）。
- 冰淇淋排行本來就是每天一榜（worker rank 用 TW() 日期），沒改。

## 第 36 批（11/16 02:40）NPC 個性、店員下班、好感打折、家具取得
- NPC_P：10 位鎮民＋各店員（id k_<店>_<i>，例 k_tackle_0）喜歡／討厭的標籤和反應台詞。禮物標籤 giftTags：魚 id＋"fish"＋"rare"、作物 id＋"flowers"/"veg"（草莓 "sweet"）、gi 物品 id＋cat（dish/bug/fossil/junk/old…）。喜歡 +5、普通 +3、討厭 −2（例：小胖收到魚「喔……好喔……這……是……魚嗎……我……不是貓……」、雅琪店長喜歡昆蟲）。L.onGift 留給之後任務用。
- 店員下班：keeperNpcs() 由 KEEP 自動產生，店沒開（!L.isOpen）時在店門口（TW.stOf＝站點）附近走動；點了是聊天／送禮（npcSheet），不是商店。開店就收起來。
- 進店（L.keeper）每天 +1 好感（kpVisit）。好感打折 shopDisc/dPrice：10 −5%、30 −10%、60 −15%、100 −20%；套用在釣具行竿和餌、花店種子、家具行（fPrice）。
- 美雲姐（k_furn_0）好感 30：房間「家具」分頁可以直接「📞 跟美雲姐訂一件」（只限買得到的家具）。
- 家具來源（FD 第 7 欄）：b 91 件（40%）；其他 q 功課寶箱 40、c 夾娃娃 32、n 鎮民好感 14（GIFTS 10/30/60 改給 n）、w 第一次釣到稀有魚 14、d 挖寶 13（第 60 項做）、g 簽到 9、f 節日紅包 8、m 星空 6（流星 30% 機率、或找博士用 8 顆星砂換：lfDust）。SRCN/SRCS 加上說明。

## 第 37 批（11/16 凌晨，主委睡前清單）昆蟲、挖裂縫、女神泉任務、天后新村、廚房、背包分類、NPC 委託、UI
- 昆蟲（aeef98d）：BUGS 20 種（id,名,emoji,色,稀有 1–4,區域,時段,會飛,價,台詞），BUG_AREA 區域框，NETS 三種網（威利賣 300 / 2 稀有 / 1 傳說+2 稀有；20/30/40 次），NET_RATE 命中率；稀有 r≥3 第一次揮空會飛走、第二次就消失。抓到進 GI "bug:<id>"，卡片 .bug-card 動畫。博士「🔬 賣昆蟲・化石」收購。L.tick7=bugTick。
- 挖裂縫：L.tick8=digTick。小鎮可走的地方每 1.5–2.5 分鐘冒一條發光裂縫（最多 3 條，鎮口以北不冒）。鏟子 SHOVEL()=LF().sh {u}：威利 400 幣 15 次（shovelShop / HANDLERS.digBuy）。挖一次 3 精力、一天最多 DIG_DAY=15 次（LF().dgD/dgN）。DIGS 30 種（垃圾 7、老東西 8、化石 6、送禮小物 5、特別 4：平安幣 50–300、扭蛋幣、家具 ROOMX.grant("d")、頭飾 gachaLeft() 隨機一頂，沒有就給 2 枚扭蛋幣），平均一次約 127 幣。進 GI "dig:<id>"；化石・老東西博士收、垃圾威利回收（digSellRows / HANDLERS.digSell）。動作：鏟子掛在手上戳三下＋身體彈跳＋土塊粒子＋震動，東西轉著彈出來，再出卡片。圖先用 emoji。
- 女神泉任務：LF().gq {s,d}。goddess() 在 s<4 而且沒有金竿（rods&32）時開 godQuest()：第 1 天一條魚、第 2 天一隻蟲或花草（tag flowers）、第 3 天流星石或 3 星砂、第 4 天交出和竿（rods bit 16）→ 女神升起、得到「女神竿」（RODS[5] 改名，原「女神的金釣竿」）。一天一步（sp 不限）。之前「誠實三次送金竿」拿掉了。泉水沒開時 g 水域不能釣（godOpen）。
- 星空竿（RODS[11] 改名，原星辰釣竿）：要阿財伯（k_tackle_0）好感 100＋流星石 3 顆（lfForge）。釣具行的「？？？」那一列依好感講三段提示。
- 天后新村（TOWN）：VIL / LOT_SZ / LOTS（40 間，4 條巷子 z −160/−185/−210/−235，大道 x −26…−20，入口接住宅巷西端，紅色牌樓在 z −140）。LOTS 進 TOWNB（row "vil<巷><n|s>"，key "tw:lot:<i>"），站點、門、名稱「天后新村 N 號」自動有。ZR 西界改 −100（尋路格子變大），WALK 加了巷子；TW.walk 在 x<−17 只認 WALK；inVil 讓 ground/camOK 不走南山的高度。CH 加 vilA1/vilA2/vil0–3；villageLane 畫草地、路、燈、樹、每戶門口的牌子（TW.lotSign，LIFE.lotTxt 決定字：售＋價格／我的房子／我的家，TW.lotRefresh 換字）。
- 房子（LIFE）：LF().hm {own:[], cur}（-1＝住宅巷的小家）。L.lot(i) 買／進去／搬家；價格 dPrice("tw:furn")（美雲好感打折）。小 S 6×5、中 M 7.5×6、大 L 9×7：ROOMX.size(w,d)（ROOM 的 RW/RD 改 let，換尺寸就重建，家具 clampIt 拉回房內）。住宅巷的 tw:home 進去固定 6×5。金色「我的家」標記 HMK 浮在現住的房子上，在鎮上越遠畫越大（L.tick9）。
- 廚房：房間右上「🍳 廚房」（ROOMX.cookBtn → kitchen()）。COOK 10 道（書店的 RECIPES 名稱），食材 ING 16 種在威利（L.seasonShop，調味料一瓶 5 次，LF().ing），藥材包 d.pk、番茄 crop、鹹粥要一條魚。煮一次 5 精力，翻炒指針小遊戲三下：普通／好吃／絕品（絕品多一份）。成品 GI "ck:<i>"，吃了走 SHOPX.enAdd（算進每天恢復上限 100），也能送人。房間裡開 sheet：body.sheet-top 讓 sheet 疊在房間上（離開房間拿掉）。
- 背包：分頁改成 綜合／道具／頭飾／飾品／任務物品（BAG_CAT 依 id 分；bagEntries0 是原本的產生器）。LIFE 背包加：GI 物品（lf:gi_<id，冒號換 ~>）、食材、網子、鏟子、流星石、星砂；料理可直接「吃掉」。
- NPC 委託：NQ（10 位鎮民＋阿財伯＋花店，各 3 個，好感 15/40/70 開），NQ_REW 500+1 扭蛋 / 1200+家具 n / 3000+家具+3 扭蛋，好感 +8。nqItems(tag) 用 giftTags 找身上符合的魚、作物、GI。npcSheet 下方顯示（L.nqBox）。LF().nq。
- UI：說話／釣魚／抓蟲／挖裂縫的按鈕收進同一欄 #actStack（不再疊在一起）；禪院的判斷（音樂鈕、禪院鏡頭、zen 音樂）原本只看 x<−23.5，在新村會誤觸，改成還要 z>−50。拿掉玩家看到的「之後會…」預告句和 NPC 畫面底下的說明。
- 企劃文件：「雲端天后宮・11/16 夜間更新與企劃」https://claude.ai/artifact/QSMWSu9kfuUfH1Ke4mWVPH（經濟數字、委託表、美術清單、特殊任務提案、待確認）。

## 第 38 批（11/16 早上，主委 09:27）房子一戶一主＋參觀、挖寶圖 98 種、女神竿要古釣具、昆蟲圖鑑
- 天后新村改：只剩小屋（S，14,000 起，6×5）和兩層樓（M，30,000 起，7.5×6），30 間小屋＋10 間兩層樓，價格砍半，間距加大。
- 一戶一主（要部署 worker 才生效）：worker 新增 /houses（GET 清單：l, n, pub, mine）與 /house（GET ?l= 拿屋主公開的房間；POST op=buy/sell/set/room），放在 PROFILE_PATHS（用 mzu cookie 當 uid）；Lobby 存 "HS"（lot→{u,n,pub,at}）和 "HR:<lot>"（房間 JSON，≤24000 字）。一人只能一間；賣掉退一半錢。profile() 轉送時補上 url.search。已用 wrangler dev 在本機測過買、搶、一人一間、不公開、賣掉。
- 用戶端（LIFE）：HSV（伺服器清單，45 秒更新；單機測試頁沒有伺服器就照舊存在本機）。門牌：售＋價格／「XX的家」＋🔓 歡迎參觀／🔒 不公開／我的家。點自己家：進去、開放參觀切換、賣掉。點別人家：開放的話「進去參觀」（GET /house?l= 拿房間），顯示屋裡幾個人、主人在不在。
- 參觀與同房（不用改 worker，presence 原本就是整包轉發）：presencePayload 多了 hm（在第幾號房子裡，-1 不在）、hx/hz/hr（房間裡的位置），在房子裡時 u=0（小鎮上看不到你）。syncPeers 先把 hm≥0 的人收進 ROOM_PEERS。房間（ROOMX）：RM.lot＝現在這間的號碼；RM.open(vis) 參觀模式用屋主的房間（ST() 回傳 RM.visit.room，不碰自己的 bag.room；RM.pack/RM.grant/RM.restore 參觀時一律用自己的），面板只剩說明，不能改家具；peerTick 把同一間房子的人畫成 Avatar 放進房間場景，每 0.35 秒送一次 presence。屋主離開房間時把房間（RM.snap，不含 inv）POST 上去。已在本機 wrangler dev 開兩個瀏覽器測過：屋主在家、訪客進來，兩邊都看到對方。
- 挖寶：主委給的 7 張圖切成 98 件（public/dig/<id>.webp，256px），DIGS 改成 98 件＋4 種特別（錢、扭蛋幣、家具、頭飾）。新分類 gem（寶石礦石）、treasure（寶物）、tackle（古老的釣具：古銅魚鉤、玉魚墜、古木魚餌、魚紋玉扳指、魚紋銅印、魚圖古卷＋釣魚秘法）。權重：垃圾 14、送禮 5、其他 300/價格（0.3–4）、釣具 2.5、秘法 4；平均一次約 135 幣。博士收化石、古物、寶石、寶物；阿財伯收古釣具（每件 250，秘法不收）；威利收垃圾。鏟子改 30 次（還是 400 幣，一天最多挖 15 次）。
- 女神泉改成 5 步：魚 → 蟲或花草 → 流星石（或 3 星砂）→ 三件不一樣的古老釣具 → 《釣魚秘法》＋和竿 → 女神竿（GQ_STEP / GQ_TK / GQ_N）。
- 昆蟲圖鑑：圖鑑多一頁「昆蟲」（bugDex / lfBugOne），沒抓過的是黑影，點進去看稀有度、出沒地點、時段、價錢。
- 測試頁的檔案上限是 511 個：dig/ 的 98 張圖改放進 img-pack.js（publish_prep 的 PACK_DIRS 加了 "dig"），程式用 MZIMG() 拿圖。之後新的一批圖（昆蟲、料理、食材）也要這樣進 pack，不能一張一張放。

## 第 39 批（11/16 10:30）料理・食材・道具圖、古老釣具改任務道具、昆蟲 40 種
- 主委給的 4 張圖切成 35 件 → public/cook/：ck0–ck9（10 道料理，順序同 COOK）、in_<食材 id>（16 種食材和調味料）、stone、dust、pk_duck/pk_siwu/pk_lu/pk_beef、dht（大還丹）、rcp（食譜）、spd（疾走之書）。都走 MZIMG（publish_prep PACK_DIRS 加了 "cook"）。廚房、雜貨店食材格、背包、煮好的畫面都換成圖。捕蟲網和鏟子還是 emoji（沒圖）。
- 六種古老釣具改成任務道具：賣價 0（哪裡都不能賣），背包放在「任務物品」，說明寫明女神泉要湊三種＋《釣魚秘法》。阿財伯的收購欄拿掉。
- 昆蟲加 20 種（BUGS 共 40）：螞蟻、蝸牛、蚱蜢、黃蝶、水黽、豆娘、毛毛蟲（常見）；螳螂、青斑蝶、天牛、螽斯、熊蜂、招潮蟹（少見）；枯葉蝶、蘭花螳螂、金龜子、長吻白蠟蟬（稀有）；金蟬、天后鳳蝶、月光蛾（傳說）。圖鑑自動跟著多。
- （10:45）捕蟲網三種＋鏟子的圖：public/cook/net1–3.webp、shovel.webp；雜貨店和背包都換成圖（背包的網子會跟著你現在用的那種）。

## 第 40 批（11/16 中午）昆蟲圖＋動態、走路全開、手機記憶體、文字
- 昆蟲 40 張圖（主委給的已去背，只切割）：public/bugs/<id>.webp（publish_prep PACK_DIRS 加 "bugs"）。圖鑑、抓到的卡片、背包都用圖。
- 昆蟲在場景裡改成有光影的小卡片（MeshStandard＋一點自發光；不是 Sprite），六種動法（BUGK）：fly 蝴蝶蛾類摺翅拍動＋偶爾滑翔、hover 蜜蜂蜻蜓螢火蟲懸停小震動再衝到別處（螢火蟲晚上發光）、wall 甲蟲螞蟻等爬在住家牆面或樹幹上（TOWNX.TREES 記錄每棵 tree() 的位置；牆只用 kind==="house" 的正面），一陣一陣爬、轉向、停、有步態抖動、perch 白蠟蟬金蟬側面停在樹幹牆上、walk 蝸牛滑行／毛毛蟲一伸一縮／螃蟹橫著小跑／螽斯偶爾跳、flat 蚱蜢跳、海洋寶石蟹橫走、水黽滑。朝移動方向轉面（BUG_R＝頭朝右的圖）。進小鎮時先載入全部 40 張貼圖。
- 逃跑文字依種類（bugRunWord）：螃蟹「橫著跑走了」、蝸牛「縮進殼裡」、蚱蜢類「跳走了」、爬的「溜走了」、會飛的「飛走了」。
- 走路全面開放：TW.walk 在圍牆內都可以走，除了房子（TOWNB 算出的 BFOOT）、攤位、河（橋和碼頭照走）、溪、泉、海水線外、石頭和樹幹。溪谷（NT.walkOpen）、森林和山（SW.walkOpen）也都開放；溪谷的地形高度現在跟著 valleyH 走（TW.ground、groundAt）。
- 手機：一次載入的小鎮區塊變少（45／70 m），每次建好後檢查顯示記憶體，不夠就丟遠的區塊重建（TW.oom，測試模式「小鎮讀取狀態」看得到）。這是推測的原因，主委手機上還沒確認。
- 古老釣具和《釣魚秘法》的說明不再提女神泉（讓玩家自己探索）。

## 第 41 批（11/16 下午）路和店不見的真正原因、廟和小鎮分區、城外景色重做
- 路／店不見的真正原因（主委 12:57 截圖）：小鎮區塊 unload() 遇到「一個物件用好幾種材質（陣列）」的招牌時 `o.material.map.dispose` 會丟錯，這個錯讓 TW.tick 整個中斷，之後再也不會載入任何區塊（走開再走回來就只剩草地）。手機的收起距離比較短（70 m），所以特別常發生。unload 改成逐一處理材質、整段包 try；load 的 bake 也包 try。
- 分區（主委要求「出禪堂的門就讀小鎮、把廟裡先忘掉」）：模擬器量到廟＋商店街在顯示卡上約 330 MB 貼圖（夾娃娃機等 2048 寬的店圖、GLB 1024² 貼圖、壁畫）。現在走出禪房門往北過 z −58，畫面淡一下，把 z > −53 那一側所有東西隱藏並把幾何／貼圖從顯示卡釋放（JS 端留著，不用重下載）；回到 z > −55 再淡一下恢復。TOWNX.zone（off、n=[物件數, 幾何, 貼圖]）、zoneForget/zoneBack/zoneVeil；fogCull 在分區時不動作；colBuild 把 zoneOff 當成看得到；remerge 前會先 zoneBack（ZN.re 讓它回小鎮後不再淡一次）。要等 LQ.ready 才會分區，建築模式時不分區。測試模式「小鎮讀取狀態」多一行「分區」。
- 城外景色：地形用畫的草地／沙地細節貼圖（世界座標 UV）；溪谷、森林、山上撒會隨風擺的草叢＋四色小花（InstancedMesh，手機 0.55 倍，離你 20–30 m 就縮進地面，手機 16–24 m）；草花貼圖用 cutTex（透明處填平均色、DataTexture 自己翻轉），遠處不再變黑方塊。小石頭改成畫的鵝卵石平貼地面，大石頭用岩石紋理；舊的 tuft 拿掉。
- 海邊咖啡改地中海風：白牆、藍圓頂、藍框拱窗＋百葉、藍白磁磚吧台、九重葛、陶盆橄欖樹、串燈；桌椅藍白、陽傘（含躺椅那支和海邊那支）全改藍白；躺椅藍白交錯。
- 燈塔重做（lighthouse()）：石座、往上收窄的白塔身兩道藍環、小窗和藍門、迴廊欄杆、玻璃燈室、藍圓頂；黃昏到晚上有慢慢轉的光束（NT.tick 用 LIVE.coast.beam）。
- 廟前廣場遠處冒草皮：底層草地只鋪到 z −50 以北的小鎮那側，並加 polygonOffset。

## 第 42 批（11/16 14:30）讀取畫面、廟口外觀保留、地形斷層、挖到家具顯示圖
- 分區改用遊戲開始的讀取畫面（#zonePack，同 dlpack 樣式，dlRunner(host) 可指定位置），顯示 5 秒（每幀最多算 50 ms，手機忙的時候也看得滿 5 秒）。走出廟門（z < −52）就讀取，走回 z > −49.5 再讀取一次。zoneVeil 的 callback 用 try/finally，ZN.busy 不會卡住。
- 分區不再整座廟藏起來（主委：「還是要顯示廟那邊的東西，只留廟口基本外觀，人物模型不用讀取」）：只收起 z > −53、高度 6.5 m 以下、貼圖 ≥ 700² 的東西（神像、壁畫、燈牆、客棧畫、商店街櫥窗和店內圖）；牆、屋頂、廟門照常顯示。廟那邊的玩家和 NPC 在小鎮時不畫（botTick 每幀的 npcs/remotes 可見度迴圈加條件）。合併後隱藏的原始網格（mergedOff）一律釋放 GPU 幾何。
- 地形斷層：beachH 的兩端沙丘和陸側隆起在海灘邊緣降到 0（不再切一半的沙坡）；TW.ground 現在包含整個溪谷（到 z −43.5）和海灘（TW.beachH），走在沙丘和山坡上不會穿進模型。底層草地的洞內縮 0.7 m、沙帶延伸到 x 200 並與海灘重疊，沒有黑縫。底層草地與沙帶改成和溪谷／海灘同一種畫的貼圖與 Lambert 光（window.BASEG / BASESAND，在 NATURE 區設定）。
- 挖到家具：ROOMX.grant 記下 ROOMX.lastF；ROOMX.pic(f,cb) 從 room/f/thumb-<c>.webp 切出那一格；digReward → digPop 用那張圖（彈出和卡片都是）。

## 第 43 批（11/16 15:00）沙丘拿掉、草沙交界、雞蛋石頭、草色、邊界提示、禪房門口閃爍
- 海灘不再有兩端沙丘（beachH 只剩往海裡的斜坡），不會再穿進沙丘。
- 草地→沙灘：beachC 在西側 8 m 內從沙 → 沙丘草色 → 草地（LAWN_S，邊緣不規則），溪谷東緣改成同樣的 LAWN。南北兩條沙帶在 NATURE 區重建成和海灘同一套顏色與紋理（x 134.5 起，延伸到海下），整條東岸一致。
- 「像雞蛋」的東西：小石頭（pebble 貼片）全部不畫（rock() 尺寸 < 0.7 回傳 null），溪邊的淺色睡蓮葉也拿掉。
- 草叢改 MeshLambert（和地形一樣的光），草色調亮（hsl 96–112、亮度 52–68%）。
- 地圖邊界：在小鎮靠近西／南圍牆 3.2 m 內（或東邊非海灘段），人物說「那邊還沒開發，先別過去好了」並往回走（每 6 秒最多一次，TW.edgeT）。
- 禪房門口磚塊閃：廟外整片草地 outsideGround 從 y −0.02 降到 −0.1，和人行道磚拉開 13 cm（手機深度精度不夠會互相穿插）。

## 第 44 批（11/16 傍晚）地圖大改：海搬到廟前、東邊變河谷、紅磚牆、觀音噴泉搬後埕，加上一批地形修正
- **廟前（FRONT 常數，WORLD_BOX.z1=122）**：layout 裡的「廟前拱門」（litHall）當正門；白石欄杆整圈換成紅磚牆＋八卦窗（huachuang 模型），前牆在 z 53.5 接到拱門兩側（FRONT.gateX 8.1）。出門：人行道 z 57.2–58.4、馬路 58.4–62.8（黃線）、人行道到 63.8、白欄杆，欄杆中間缺口（|x|<2.3）有階梯下到沙灘（y −1.2，FRONT.h）。海灘＋海＋燈塔＋海邊咖啡＋躺椅＋陽傘＋沙堡＋貝殼＋海鷗＝原本東邊 coast/cafe 兩區的程式**原封不動**，用 FRONTG(C) 包一個轉 −90°、位移 (−90, −1.2, −60) 的群組蓋在廟前（舊座標 (x,z) → 新 (−z−90, x−60)）。sea() shader 改用自身座標算海岸線、世界座標算反光。FRONT.shore 就是轉過來的同一條海岸線。frontGround() 畫路、欄杆、海堤、階梯、路燈、沙灘地形。
- 走路：walkable 對 z>45.2 交給 frontWalk（繞過榮譽功德榜牆、前院、拱門、馬路、階梯、沙灘到水邊，FBLOCK 擋咖啡店／沙堡／燈塔石頭）；zoneOf 新增 "F"，planPath0 用 frontPath 走「功德榜牆側 → 拱門 → 階梯」。groundAt 對 z>63.8 用 FRONT.h。釣魚：廟前的海是 "o"（大海），fishTick 在沙灘也能出釣魚鈕。presence 座標上限放寬到整張地圖。
- **東邊**：拿掉海與沙帶，改成 east/east2 兩區河谷：eastH/eastC 地形（x 134.5–232），一條自然彎曲的河（eRC/eHW，兩端往東彎出地圖），小溪流進河，對岸丘陵森林；WORLD_BOX.x1=158；河是 "r"（大河）可以釣魚；走路擋水不擋岸。底層草地東緣改到 x 135.2。
- **觀音噴泉 → 後埕取代龍泉**：FT 搬到 RFT（龍泉水池），龍頭與水柱隱藏、不載 longquan 模型，觀音站在池中石座上；站位和點按區跟著搬。前院原本噴泉的位置變成可以走。
- 其他：河（車站前）兩岸自然、草皮全部同一材質（lawnMat：世界座標貼圖＋防重複）、女神泉不規則＋倒影＋周圍樹林、瀑布有真正的岩壁、坡度 > 0.62 不能走（TW.maxSlope）、拿掉圍牆改成邊界說話往回走（「先別過去不認識的地方吧！等等迷路了！」）、主委降落在當下位置。

## 第 45 批（11/16 晚上）廟裡全部鋪磚、廚房小遊戲、貓咪在家、山頂帳篷／望遠鏡／跳傘
- 廟裡草皮：outsideGround 在紅磚牆內（|x|<25.9、z −51…53.9）和正門前小廣場（|x|<14.2、z 53…57.4）直接不畫（lawnHole）；整個牆內鋪一層磚（yardTex，y −0.02，polygonOffset 讓其他地板蓋在上面），門外小廣場也鋪磚。
- 廚房小遊戲 cookGame(i)：全螢幕三關（切菜五刀／按住加火保持綠區 6 秒／翻炒三次），滿分 20，≥15 絕品、≥9 好吃，結果交給 ckDone（絕品多一份）。房間裡點電子鍋、氣炸鍋、冰箱、微波爐（appl02/03/12/16）就開廚房。
- 貓咪在家 homeCat（ROOMX）：有養貓（不在愛心媽媽／醫院、不是參觀別人家）就會出現在房間，地上走、跟著你、跳上床／桌／櫃／椅坐著或趴著，再跳下來。
- 山頂：tw:tent / tw:tent2（帳篷內部場景 tentOpen：睡袋、提燈、背包；「鑽進睡袋睡一覺」一天一次精力 +40）、tw:scope（望遠鏡：主委給的全景圖 view/telescope.webp，左右滑；遊戲時間 golden hour 之後「天色暗了，看不到東西」）、tw:chute（跳傘台：固定路線 32 秒從山頂飄到進小鎮的大路 (30,−110.5)，chuteTick 在 LIFE.tick 每幀設位置，MZ_HOLD 期間不能走）。

## 第 46 批（11/16 18:40）滑翔傘視角、主委白天黑夜、山頂看得到整個村莊
- 跳傘改滑翔傘：藍白弧形傘翼＋十條傘繩，路線 42 秒；飛行時用 window.MZ_VIEW 換成跟拍鏡頭（人物後上方 7.5 m、稍微左右擺），看得到人物、傘和整片風景；落地後還原。飛行中不顯示抓蟲按鈕。
- 主委工具「白天黑夜」：自動 → 白天 → 黃昏 → 夜晚（設 window.MZ_TOD，只在這台裝置）。
- 山頂（離山頂中心 16 m 內）和滑翔途中 TOWNX.high：載入半徑放大到 300 m、一次載三區，霧拉到 420 m、鏡頭 far 520，整個村莊和廟都看得到。

## 第 47 批（11/16 19:40）碼頭木板、瀑布改池塘、沙灘鏡頭、按鈕不重疊
- 老王掉水裡：TW.ground 在河的範圍一律回傳河床高度，碼頭和森林步道橋上的人就沉下去了；碼頭（x 26–30、z −130.4…−137.8）回傳 0.06、步道橋回傳拱高。
- 碼頭改成一片片木板（14 片、有縫）、底下兩根橫樑、兩側欄杆；點地用的透明平面保留。
- 瀑布整區刪掉（valleyH 不再有岩壁、不畫瀑布、不放岩石），溪改從山谷裡一個不規則小池塘（BHEAD，springPool）流出來，池塘不能走進去。
- 沙灘視角很窄：camOK 的廟埕規則只到 z 50，沙灘上鏡頭找不到能站的位置就貼到人身上。z > 45.2 改用新規則（高於地面 0.35、避開紅磚牆與正門）。
- 「點我：…」(nearChip) 也放進動作按鈕那一欄，和「跟…說話」等按鈕上下排，不再疊在一起。

## 第 48 批（11/16 21:20）帳篷/滑翔傘/樹的模型、釣魚大改、瀑布搬到天后山腳、河流到底、NPC 到處走與拜拜、音樂分區
- 模型：public/tent.glb（主委 chibi_tent）、glider.glb（chibi_paraglider_seat）、cedar.glb、palm.glb（主委 ac_cedar_spring / ac_palm，用 gltf-transform 減面＋貼圖縮到 256：針葉 1.5k 面、椰子 3.3k 面）。
  - 山頂兩頂帳篷換成模型（第二頂染藍），門朝營火。loadShared 共用；district unload 會略過 userData.shared 的網格（不釋放共用幾何）。
  - 滑翔傘：模型掛在人物位置（GLIDE_S 1.15、座墊高 .24），meAv.custPose=glidePose（腿前伸、雙手上舉握煞車）。到山頂就預先下載 glider。
  - 樹：pine() 不再自己畫錐體，改記到 C.cedar；palmAt() 記到 C.palm；load() 之後 treesFlush(C) 每種樹每個材質一個 InstancedMesh，每棵高度、胖瘦、轉向不同（椰子有傾斜）。針葉材質加自發光 .34，背光面不再全黑。
  - 椰子樹：front 區沙灘 34 棵（FRONT.palms，避開咖啡/躺椅/正門階梯），樹幹加進 FBLOCK 不能穿過。
- 精力：主委 enPay 一律不扣（設計如此）；主委工具新增「⚡ 精力不扣／照扣」（window.MZ_ENTEST，存 localStorage mzEnTest）。
- 釣魚（LIFE）：
  - 按住 🎣 釣魚蓄力（chargeStart/chargeTick/chargeEnd，1.4 秒滿），放開拋竿；距離 = 最近水邊 + 0.3 + 力道×7.5 m，沿同一條線找同一種水。
  - 等待：魚影旁 4–9 秒，空水 11–24 秒（對的餌 ×0.75）。
  - 魚點：水面切 6 m 格（spotKey），每格 2–4 條（spotCap 雜湊），釣到或嚇跑（咬了沒拉到、斷線、掙脫）扣一條，6 分鐘回一條；格子空了會等 14–18 秒後說「這裡好像沒有魚了」。存在 LF().spots。
  - 魚影 FSH：小鎮/廟前水裡最多 7 個魚形影子（fishShapeGeo）慢慢游、遇岸轉彎，只出現在還有魚的格子；拋竿落點 2.8 m 內有魚影 → 那條游過來咬（fshTake）。浮標下的魚影也改成魚形。
  - 釣上來特效 catchFx：水花粒子、三圈水波、魚身邊星光（顏色看稀有度）、白光閃一下、「釣到了！／大豐收！」＋魚名星等、彩帶落下、震動。
  - 測試用 LIFE.dbg2（startFish、F、FSH、LF、spotLeft、chargeStart/End、fx）。
- 音樂分區 musicTick：禪堂歌只在 zenIn()（禪院本身），後殿歌只在 z<RY0 且在牆內；牆外、廟前沙灘（z>FRONT.wallZ）、小鎮（TOWNX.on）都是小鎮歌。禪堂音樂按鈕也只在禪院內出現。
- 望遠鏡：圖放在鏡頭圓圈裡（高 145%），上下左右都能拖。
- 原本瀑布山谷（x 86.5–134.5、z −120…−52）變成走不進去的密林：brook 區重建（330 棵樹、苔石、草），NT.walkOpen 在那一塊一律 false。
- 瀑布＋小溪搬到天后山東邊山腳（主委「移到有滑翔翼的山下，重建那邊地形」）：WF=(138.2,−190)，eastH 加 wfKnoll 岩肩（6.5 m、東面陡壁）、BHEAD 池塘、BROOK 往東流進大河；waterfallAt() 瀑布＋水花圈；MOUTHB 木板橋；岩壁不能爬（坡度）；east2 區負責畫。
- 河流到底：riverH 不再在 x −17 / 73 收尾，往西流出地圖（x −150），往東接上大河（eRC）。天后新村大道在 x −26.3…−19.7 跨河是橋（石欄杆），村門移到 z −145.2。新區 riverW、riverE。
- 鏡面水：mirrorMat()/mirrorPlane()（沒有花紋，只有天空反射＋深水色，越斜看越亮）；鎮河、東邊大河都換成鏡面；泉水去掉環紋和花邊。
- NPC（鎮民）：每 8–28 秒決定一次：在家附近走、走到 26 m 內別處（planPath 找路），10% 去廟裡拜拜（4 分鐘最多一次）。走到廟口（tvGate，算出來是 (28,−52)）就消失，n.tv 記著；你在廟裡時（tvTick）他會從廟口走進來、跪在空的拜墊上拜三下再走回去。你在廟裡時每 22–42 秒也可能有一位鎮民來拜。

## 第 49 批（11/16 22:10）霧裡的燈籠方塊、巨像也起霧、功德牆中間開門
- 起霧時燈籠旁的白色方塊：加法混色（AdditiveBlending）的光暈貼圖，四角是黑色（加上去等於沒有），但霧會把黑色角落染成霧色，加上去就變成一塊方塊。T.SpriteMaterial／MeshBasicMaterial／PointsMaterial 的包裝現在對加法材質加上 ADD_FOG define，fog_fragment 改成「加法材質在霧裡直接變淡」，其他材質照舊混霧色。
- 媽祖巨像原本用 MeshBasicMaterial({fog:false})，永遠清楚；改成會吃霧。
- 榮譽功德榜牆中間開一個 3.6 m 寬的門洞（上面紅色門楣、兩側金色門柱），frontWalk 在 z 45.2–47.2 允許 |x|<1.45 通過；planPath0 廟埕↔廟前如果走門洞比繞牆尾短就走門洞；clampSpot 拿掉舊的觀音噴泉前限制。

## 第 50 批（11/16 23:30，主委 22:35）馬路同款、新社區轉角、流星與小地圖、天后山旁的高山瀑布、女神泉搬家、海邊路燈、新樹幹模型
- ⚠️ 注意：tools/src/*.js 已經跟 public/index.html 對不上（另一個帳號直接改 index.html），**請直接改 public/index.html**，不要用舊的 inject 腳本覆蓋。
- 小鎮馬路（street()）照禪堂外的路：中線雙黃、白邊線改成「貼地的漆」（rline，polygonOffset −4，以前用細盒子被柏油蓋掉看不到）、人行道邊加花崗岩路緣（kerb），支路口斷開。選項 o.end0/end1：路的盡頭補一段人行道。
  - 新村轉角：大道（x −26…−20）北端 z −105 是盡頭（end1），西側人行道不再被切開；XSTREETS 的 [-26,-8,…] 改 [-20,-8,…]（只有東側開口接支路）。大道南端、四條巷子西端、老街東端、東巷東端都補了盡頭人行道。
  - 廟前海邊那條路也換成同款（雙黃線、白邊線、路緣）；路燈從海側移到靠廟這側（F.road0−.6）。
- 新的山＋瀑布：WM（x124,z−218，橢圓 12.5×21，60 m 高、平頂），北面是峭壁（WFACE −200.4），瀑布從約 27 m 高往北落進潭（WF=(124,−197.4)），小溪往東接回原本路線進大河；整座山不能走（walkable：wfMount>1 一律 false＋坡度）。舊的岩肩 wfKnoll 拿掉。
  - 遠景：farMtTick() 在小鎮區建一份只有山和瀑布的輕量模型（east2 沒載入時顯示），從小鎮、河邊、天后山都看得到。
- 女神泉搬到森林西南角最深處（22.6,−171），走自己的小徑 GPATH（從第一個泉水岔出去）；FPATH 拿掉原本通往舊女神泉那段；pathD() 同時算兩條路。站點 tw:goddess 跟著搬。
- 流星降落點 MSPOT 換新地圖（廟前沙灘、瀑布潭邊、女神泉小徑、燈塔附近、天后新村、新村南巷…，每個點都測過可以走到）。
- 小地圖：範圍改成整張地圖（WORLD_BOX），水（海、河、泉）畫藍色。
- 新樹幹（主委 lowpoly_tree_1024.glb，612 頂點、自帶樹皮顏色）：直接寫進程式（LPT，int16 壓縮 base64）。LPT.build(list) → 樹幹一個 InstancedMesh、樹葉十字卡片一個 InstancedMesh（葉子貼圖＋每張卡片自己的顏色、會隨風擺，做法同廟外櫻花樹），葉子長在七個枝端和三個分岔。
  - 廟外櫻花樹：樹幹換成這個模型，花卡片集中在枝端。
  - 小鎮 tree()、森林 softTree() 全部改成這種樹（C.lpt，treesFlush 時一起畫）；針葉樹（cedar）和椰子樹（palm）是主委的模型，沒動。
- 「接手紀錄」上傳到 claude.ai 專案：這個工作階段沒有能寫專案檔案的工具，沒上傳（HANDOFF.md 已推到 GitHub）。

## 第 51 批（11/17 凌晨，主委 00:24–01:27）樹冠、馬路標線根治、新村搬到廟後、女神谷、瀑布峽谷、水面、石柱燈、3D 洗碗、定位工具…
- 樹（LPT）：每棵樹自己的高度（±30%）、微傾斜、樹冠是 LPT.crown()：4–8 團隨機大小的葉團（枝端＋頂上＋偶爾側邊低一團），卡片在團內偏外層，不再只有 11 個枝端。樹幹一律等比例縮放（不再橫向放大，櫻花樹不會變粗短）。小鎮/森林預設每棵 52 張卡（低配 ×0.55、卡片大 1.25 倍）。綠葉調暗一點，新增 deep（深綠）給森林。
  - 櫻花：k=r/2.5（等比例），花卡 50+44k²（遠的 14+11k²），卡片小（主委「花太大了」），花瓣貼圖更細更多。
  - 許願樹的花維持原樣（主委 07:15 更正）；反過來，外面櫻花的花瓣貼圖 blossomTex 改成許願樹那種五瓣小花（粉紅、深粉花心），卡片淡粉色調、最大 1.25 m（花和許願樹一樣大）。
  - 杉木 pine() → 改成 LPT 深綠樹；椰子樹 palmAt() 不畫了（主委「刪除椰子樹跟杉木」）。treesFlush 會丟掉落在水裡或水邊 0.8 m 的樹。
- 馬路標線閃爍（主委說很久了）：漆從 4 mm 抬到 4 cm（rline y .04、禪堂外 flat(...,.04)），比所有鋪面都高，不會再跟柏油/人行道互相搶。小條路（柏油寬 < 4.5 m）只畫白邊線。
  - 人行道貼圖（paverTex/twPaverTex）改成素色方形石板（不再紅灰磚）。建築物下面：rowBuild 每棟往後、往兩側鋪 pave（y .01），原本幾塊草皮改成 pave。
  - 主街人行道左右對稱：ROAD_A0/A1 = 25.1/30.9（兩邊各 2.3 m），鎮口 z −56…−52 用 skewZ() 斜接到禪堂外的 26.2–32。gquad() 畫任意四邊形地面。
- 天后新村搬到廟後（x −97…−26、z −54…−114）：VIL.lanes=[−64,−84,−104]，三條巷子各兩排、一排最多 7 間、最多 2 間兩層樓。LOTS 的編號、大小、價格、顏色跟以前完全一樣（同順序同亂數），只有位置換了。大道 vilA1 從廟後 z −54 一路到河邊 −131 接舊石橋；村門移到大道北端。vilA2 和舊的 4 個 vil 區刪除。WALK/XSTREETS/inVil 跟著改。
- 女神谷（舊新村的位置，x −104…−12、z −258…−143.6）：GPATH 從大道石橋往西南彎進峽谷，gvOpen/gvH 是兩旁 11–20 m 的山、谷底越往裡越寬，盡頭是女神泉（NT.springs[2]=(−66,−221) 半徑 7），旁邊神木 GVTREE（LPT k=5.4、420 張葉卡、紅布條）。谷裡 240 棵深綠樹、苔石、石柱燈、光束。BASEG 挖洞、southH 加 gvH、TW.walk 加坡度限制。站點 tw:goddess 換位置。森林裡原本那條 GPATH 和舊女神泉都拿掉。
- 瀑布山改成圓潤大山（WM x130 z−235、20×33、42 m，smoothstep 山形），北面切一個 V 形峽谷（GX=127、峽谷頭 WFACE −228），瀑布在峽谷盡頭落下約 45 m；BROOK 從潭往北出峽谷再接原來往東的溪。陡的地方才是岩石，其他是綠坡。
- 釣魚碼頭 → 木橋過河（z −130.6…−144.1），主街柏油一路鋪到橋頭（不再有磁磚廣場）；對岸那棟建築刪除；tw:fish 站點拿掉；走路允許 x 26.3–29.7 過河。
- 水面 WSURF：mirrorMat（河、大河）和泉水 shader 裡加幾個移動的正弦波算法線 → 反射天空（越斜越多）＋太陽/月亮的亮點；不用第二台相機。
- 森林：樹 2.2–2.5 倍高（冠層蓋住小路）、forestShafts() 白天斜光束、pathLamps() 沿 FPATH 每 8.5 m 一座石柱燈（晚上地上有光圈）。路邊圓柱木頭刪除。
- 📍 座標定位（主委工具 → 測試工具、🧪 測試模式）：POSF，開著時點畫面不走路，顯示座標＋最近的東西（建築、站點、樹、流星點），「這是要移的東西」「移到這裡」「複製給 Claude」。
- 🫧 洗碗泡泡大戰（一粥七天，dwGame）：真 3D 碗（LatheGeometry，碗內 UV 在左半、碗外在右半，刷內側不會清到外側）、清潔遮罩 1024×512 與泡泡 512×256 兩個 render target（GPU 上畫圓形筆刷，不上傳貼圖）、CPU 48×48 格算覆蓋率（只算有髒污的格子；要拖動才算）。①刷碗內 86% → 「翻面」→ ②刷碗外 86% → ③上下拖曳翻轉傾斜（碗也會自己慢慢轉）讓水柱沖泡泡（沖掉 60% 後其餘自動流掉）→ 下一個碗。60 秒；5/10/15 個 = 1/2/3 碗鹹粥（d.cg）。精力 EN_SHOP。掉幀會降解析度，離開全部釋放。window.__DW 給測試用。
- 其他：假人不再戴舊頭飾，新髮型配新眼睛嘴巴、舊髮型配舊臉；家裡晚上的燈光改暖色（以前藍紫光把衣服和皮膚照藍）；棉被遇到一根細細凸起（香、旗子）會被壓平；流浪貓不進殿（下雨也待在廟埕）；克難系列刪掉報紙床、紙箱桌、塑膠籃置物架（hide "x"，編號保留）；離開房間從那間房子的門口出來；所有 NPC 下雨撐傘（AV_ALL）；太陽變小變亮、月亮變亮。
- 天后新村範圍內不再種廟外櫻花（free() 排除 x<−12、z −46…−120）。森林樹 1.75–1.95 倍、大樹葉卡數 ×k/1.2。
- 還沒處理：主委說「屋頂每次進來越來越低、洞越來越大」— 找不到會自己往下移的程式，要問是哪一個屋頂、有沒有在建築模式調過。

## 第 52 批（11/17 上午，主委 10:22–10:38）照主委畫的地圖重排南岸、河道挖深、水面 v2、石燈籠、神社、標線/路緣、彩虹…
- 主委畫的小地圖（黑＝山、藍＝水、紫＝路）：
  - 西山：WMA 圓山（−80,−211）、WMB 長稜（(−11,−256)→(−36,−212) 膠囊），westMtn()；不能爬（walk 擋）。溪流 SPATH 從南邊界 (9,−264) 往西北流進主河 (−66,−139)，河道挖 1.6 m、水面 RIVER_Y；streamMesh() 畫水；FOOTB 是側路跨溪的木橋（onFootB 時 ground=.1）。
  - 小路：WP1 從新村大道石橋往南、再沿天后山南麓往東一路到女神泉；WP2 跨溪、WP3/WP4 分兩岔進兩座山之間。全部石燈籠。westH() = 山 ×（離路 8 m 內壓平）＋小起伏，河道 carve。區塊 westN / westS。WWT 是那裡的樹（深綠為主）。
  - 女神泉搬到右上角山腳：瀑布山 WM (117,−243) 19×17、44 m，西面切峽谷（GZ −246、WFACE x=110），瀑布朝西落進女神泉（NT.springs[2]=BHEAD，(105.5,−246) 半徑 5）。waterfallAt 轉 −90°。泉水往北從天后山與瀑布山之間流出，接回原本往東的溪（BROOK 前段改、尾段沒動）。gH()= x>111.5 用 eastH，否則 southH（southH 也加了 wfMount、溪 carve）。
  - 神木 GTREE (93,−255.5)：LPT kind "gold"（金黃葉）、k 6.6、560 張卡、紅布條。主委的神社模型 shrine.glb 在 GSHRINE (101.5,−254.8) 面向泉水（loadRaw("shrine")）。區塊 gspring。
  - 森林：泉水 0→(29,−167)、1→(97,−164)；FPATH 從主街木橋進森林往東、FPATH2 往西北、FPATH3 接舊東橋。
  - 女神谷（舊）整個拿掉。
- 河流挖深：riverH 床 −1.9、水面 RIVER_Y=−.55（主河、東河、溪）；TW.water/TW.ground 跟著。新村大道石橋補上橋面（之前縮短大道時橋面不見，看起來沉到水裡）。
- 水面 v2：RIPTEX（256² 無縫波紋法線＋高度），WSURF 兩層不同大小、互轉、不同方向漂移地取樣，加細碎反光點；NT.U.uRip。
- 石燈籠 lantern(C,x,z,y)：六角座、圓柱、托台、四柱燈室、六角屋頂、寶珠，砂岩兩色。
- 小鎮主街：路不再彎（ROAD 26.2–32 直通），改把西側整排（建築、草地、路燈、巷口、公園）往東移 2.2 m，兩邊人行道都 1.2 m；牌樓柱與招牌置中 29.1。skewZ 不用了。
- 路緣（人行道白邊）忽隱忽現：高 9 cm、polygonOffset −6（比人行道 −2 更前）。禪堂外的路緣同樣。
- 櫻花變藍：卡片顏色亮度超過 1 → r128 的 Color.getHex 不夾值，紅色溢位變青色。現在夾到 1。
- 樹幹/樹葉深淺：LPT 每棵樹樹幹 instanceColor ±14%、葉子亮度 ±5%；櫻花樹幹也是。
- 新村拱門拿掉。雨傘傘柄加長到傘頂。跳傘時天空球跟著跳傘相機（MZ_VIEW）。彩虹 RB：下過雨後放晴、白天，太陽對面出現 4 分鐘。
- （12:57–13:00 追加）洗碗變簡單：海綿半徑 .6、沖水半徑 .6、往下溢流寬 .5；沖水時碗自己轉、自己上下翻（可拖曳幫忙），水龍頭在碗正上方。模擬玩家一分鐘可洗 3 個（模擬器滑動慢，真人會更快）。
- 瀑布破圖：瀑布山原本 44 m 高卻只有 19 m 寬，地面被拉成一根根尖片；又剛好跨在三個區塊的地形接縫上。現在 WM (124,−245) 22×20、34 m 圓頂，西側一道弧形峭壁圍著女神泉，瀑布處崖頂有缺口；整座山＋女神泉由 gspring 區塊單獨建地形（GB 範圍），旁邊區塊的地形在那裡下沉 .5 m（GBsink）。遠景假山 farMtTick 停用。女神泉加大到半徑 8（中心 101.5,−246），神木、神社、站點、小路終點往西移；瀑布前視線上不種樹。

## 第 53 批（11/17 下午）🗺️ 地圖編輯（主委：「增加一個讓我放樹佈置石頭移動石頭 造山 造河的功能 地表貼圖噴漆…」「建築不用 我只要地形這些」）
- 主委工具 → 🗺️ 地圖編輯（只有主委 me.sp）。程式在 TOWNX 尾端（MD / ED），用自己的相機（MZ_VIEW），拖曳平移、兩指或滾輪縮放、兩指左右轉向；畫面其他 UI 隱藏（body.mapedit）。
- 資料（MD）＝疊在程式地圖上的修改：
  - 高度：1 m 格點、16×16 一塊（MD.ch，Int16 公分）；terrain() 每個點加 mdH()，顏色再套 mdPC()（噴漆）；TW.ground 也加。刷的時候 mdPatch 直接改地形網格，停手 0.7 秒後 mdRebuild 重建附近區塊（樹石跟著新地面、清除的東西消失）。
  - 挖到水面（RIVER_Y）以下 → mdWaterBuild 鋪水面，TW.water／TW.walk 認得。
  - 噴漆：草地、深草、泥土、小路、沙地、石頭、苔蘚（MDPAL）。
  - 擺放物件 MD.objs：樹（綠/深綠/楓/櫻/金）、樹叢、石頭、苔石、花、蘆葦、石燈籠、長椅、路燈、神社；可移動（拖曳）、轉向、大小、高低、複製、刪除；會擋路（MDBLK）。
  - 清除 MD.er：圓形範圍內程式自己生的樹（treesFlush 過濾）、石頭/花/蘆葦/燈籠/長椅/路燈（mdWrap 包住 mossRock、starFlower、reeds、lantern、nbench、lamp、bench，生成後馬上拿掉，亂數順序不變）。
  - 選取程式原本的樹／石頭等：點它 → 在原處清除一個小圓、放一個可編輯的同類物件。
  - 復原 30 步（整份快照）。
- 存檔：💾 固定 → POST /mapedit（主委密碼，伺服器驗證格式，最多約 1.8 MB，存 Lobby DO storage "mapedit"，通知所有 hall → 客戶端 {t:"mapedit"} 重新抓）；單機版存 localStorage "mz.mapedit"。📋 配置碼 → "MZMAP:"+JSON，可寫進 MD.baked（伺服器沒資料時用）。**worker.js 有改，部署後伺服器存檔才會生效。**
- 不包含：建築、街道、廟區平地（那些不是 terrain() 地形，筆刷刷不動）。

## 11/17 16:10 玩家回報「精力沒有恢復」（正式站 = main fe7af9c，11/13）
- 原因 1（主要，財神爺「今天已經玩過」也是同一個）：每天一次的東西用的「今天」是頁面打開那一刻的 UTC 日期（const today），台灣要到早上 8 點才算新的一天，而且頁面開著不重新整理就永遠不會補。修：enToday() 每次都算台灣日期，並每分鐘檢查一次。audio-fix 已改；正式站修正在分支 hotfix-energy（c38f83d，只改這一處，從 main 開出來），主委說部署才推：`git push origin hotfix-energy:main`。
- 原因 2（設計，待主委決定）：11/12 改成「睡覺不給精力」（REGEN bed:0, futon:0），但禪房通鋪 50、套房 100 照收錢，提示也還寫「精力恢復中」—— 玩家付了錢睡覺卻沒回精力。
- 修法擴大：全域 today 改成 let、台灣日期、每 30 秒更新（精力、財神爺 fcDay、月老 rxDay、每日平安幣 bag.day、卡住 stuck 都跟著對）。hotfix-energy 最新 commit 見 git log。
- 11/17 16:08 已部署 hotfix-energy → main（44b5038），Workers Builds success。正式網址這個環境連不到，沒能用 curl 抓頁面確認。audio-fix 不含 main 的這兩個 hotfix commit，但同樣的修改已在 audio-fix，下次部署 audio-fix:main 前要先 merge origin/main（不是祖先關係）。

## 第 54 批（11/17 晚）💧 水面 v3、瀑布、地圖編輯補強、彩虹、洗碗
- 「一片黑／高低差裂縫」：地圖編輯「挖河」鋪的水是 1.5 m 方塊放在 1 m 格上，互相重疊（重疊處變兩倍深），雨天幾乎黑。現在 mdWaterBuild = 一張無縫 1 m 網格＋外圍一圈，每個角算水深。
- 水面 v3（TOWNX 內，wmat 後面）：一個共用 ShaderMaterial（waterMat），所有河、溪、泉、池、挖的水都用它。每個頂點帶 aW=(流向x, 流向z, 水深)；水深在區塊 build 完由 wFix(C) 用該區地形（ter.hf+mdH）算一次。深→深藍綠、淺→透明淺色、岸邊淡色水紋、到岸自己淡出（不用深度貼圖）。兩層 RIPTEX 法線、Fresnel 假天空、柔和陽光高光；8 格漣漪池 TW.ripple(x,z,s)（走在水邊、拋竿落水、咬鉤、瀑布腳）；高品質才有雨滴圈和閃光。品質 高/中/低（自動：手機中）WQ define。
- 參數：WCFG（localStorage mz.water，只在該裝置）＋測試模式「💧 水面調整」滑桿、📋 複製數值（MZWATER:{...}）→ 要變成大家的預設就改 WCFG_DEF。
- mirrorPlane 改成 1.5 m 細分格；springPool 改成比池子大一圈的 1.1 m 網格（舊的扇形長三角形會出現淡色楔形）；brookMesh／streamMesh 改 wMesh。海（sea）沒有改，還是原本的海浪 shader。
- 瀑布 v3：fallProfile(z) 從山頂（WFACE→WM.x 最高點）沿地面往下取樣，網格沿坡面法線往外 .32 m、兩側地面較高就抬高，所以不會穿進石頭；上窄下寬。fallMat = 同一套顏色參數，兩層拉長的波紋往下流。fallFoot：泡沫圓盤（兩層貼圖）＋90 顆 GPU 水花（Points，頂點著色器算拋物線，不吃 CPU）＋水霧。gH 在瀑布腳挖了一個小深潭。inFallZone：程式生的石頭/花/蘆葦不擺在瀑布路徑上，樹也不擺。
- 山坡鋪樹叢：slopeCover(C)（treesFlush 裡），每個區塊地形上坡度 .3–1.5 的地方每 1.6 m 一叢矮樹冠（LPT 第 10 欄 = 高度壓扁倍數），避開水、清除區、挖過的地、瀑布。
- 地圖編輯：轉視角按鈕＋WASD/方向鍵、QE 轉、RF 俯仰、ZX 縮放、右鍵拖曳轉；兩指上下＝俯仰；右上角固定「✕ 離開編輯」；「完成」後面板又冒出來的 bug（edSelect 重畫 panel）已修。擺放「🎲 隨機大小」（樹：大小＋寬窄 o.w，存在 pack 第 8 欄，worker 也收）。點不到放的樹 → edPickNear 用地面點找最近的物件。神木紅布條跟著神木（清除時不留下、擺放的金葉神木也有布條）。原本的神社也能選（C.gen 加 shrine）。邊界外也能升降挖噴（MD.out：g0 為 null 的地方以 0 為底，mdOutBuild 每 16 m 一片新地形）；測試模式「🚶 主委穿越邊界」= window.MZ_FREE。
- 神社 shrineStone()：保留主委的模型，只改材質成灰石＋朝上/低處長青苔（shader）。
- 彩虹：不再用加法混色（藍天上紅紫都不見、其他變青色），改七色帶一般透明疊上。
- 洗碗：搓洗 rUV .6→.3（減半）；沖水時碗不再自己轉（玩家自己轉）；沖水 .6→.78、溢流也加寬。
- 過橋那頭的磁磚帶（pier 區 ground pave −14..72 × −150..−143.5）刪了。
- 沒驗到：手機實機手感、編輯器挖的水在模擬器沒拍到（森林樹冠擋住、山谷那次被讀取畫面蓋住）、邊界外編輯和穿越邊界只確認語法。

## 第 55 批（11/17 深夜）
- 後殿兩側：內層側牆（RS.x1+.2 的磚牆、壓頂、門楣）拆掉；禪院／禪房的木門框、小屋頂、匾額移到外層紅磚牆開口（x=±25.6，ZEN.GZ）；後埕鋪面鋪到外牆；walkable 多開 |x| 22.5–25.15 那條（RH.z0..SHZ0）；內牆上的八角花窗 hc-yard 拿掉。
- 黑點：goStation() 一律 toast(STATION_HINT[k])，小鎮的點沒有「走向…」就跳出空的 toast（黑色小膠囊）。現在沒有字就不跳，toast() 也擋空字串。
- 石燈：光暈貼圖改成長尾漸層、地面光圈 1.55 倍並移到燈下、空中再加一層淡光（KM.lampAir）。
- 水兩色：挖的水原本一律 RIVER_Y（−0.55），旁邊泉水是 −0.22 → 低一層、顏色深。WSHEET 記錄每片天然水面的範圍和高度，mdLevel：在天然水面範圍內 → 不另鋪（天然水面自己會顯示，深度隨挖的地重算）；5 m 內 → 用那片的高度；水邊夜晚亮度 .42→.6。
- 濾鏡：renderer.toneMapping=CustomToneMapping（ACES×.92 曝光 + 輕 S 曲線 + 中間調飽和 + 暗部冷/亮部暖），不加後製 pass；測試模式可開關（localStorage mz.grade）。
- 柏油路：拿掉貼圖裡的深色橢圓斑塊；asphalt/pave/plaza 材質加 bumpMap（立體）與較低 roughness（反光）。
- NPC：PAVED（ground/gquad 的 asphalt、pave、plaza 範圍）＋ TW.paved；鎮民散步只選鋪面上的點，且整條路（每 40 cm）都要是鋪面（離家前 2.5 m 例外）且 TW.walk，否則換一點或原地等。
- 山坡：slopeCover 改成坡度 ≥ .22 全部鋪（含山壁），陡坡沿下坡方向多放幾層；避開泥土路（pathD、SPI2、wpD、TRAIL）、水、清除/挖過的地、瀑布。
- 遠景底地 backdrop()：全世界一張 4 m 網格低模地面（真實地形取 3×3 最低再降 .45，一定在已載入的地形下面），地圖外起伏成山丘，外圍 700 棵簡單樹冠；兩個 draw。
- 女神泉：gBowl 深碗（邊淺、中間約 2 m）；支流水面 brookY(k) 從泉水高度（−0.22）漸降到 −0.55，河床跟著水面低 .75；泉水面在離池邊 R+1.3 外淡出、支流在 R+.5 內淡出（wclip），交界不重疊。瀑布底部往外推（off .36→1.16）。
- 西山溪流和大河交會的「綠色橫條」：BASEG 草地的兩個洞（大河、西山）之間留了一條草，蓋在溪口水面上。改成一個 L 形洞。
- 北邊打開（主委「開到小地圖的邊框」）：WORLD_BOX z0 −262→−300、ZR −258→−298；新增 north0..3 四個區塊（NORTH：各自接上隔壁地形的高度，14 m 內漸變成草地小丘、最北邊緩升成山），TW.ground 對 z<−255 先問 northH；BASEG 加北邊洞；presence z 夾 −300。
- 沒驗到：手機實際速度（山坡樹叢變多、遠景）、NPC 實際走路、北邊新地的樹/坡。
- 11/18 00:20 紫色方塊：質感調色的「暗部偏冷」連純黑也加了一點藍紫，所有用「黑底＋加法混色」畫的光暈（燈籠、石燈）都變成紫色方塊。現在純黑保持純黑（色調只加在 l .02–.45）。設定 → 畫面濾鏡 底下加「質感調色：開／關」（HANDLERS.grade，localStorage mz.grade）。
- 11/18 00:40（主委「這條河為什麼是白色、兩條河銜接還是沒修順、變好卡」）：
  - 白色：淺水顏色 #62c4bd 太淺、透明度下限 .5、淺水整片都有岸邊水紋。改成淺色 #48a8a3、深淺變化更快（×1.6）、透明度下限 .72、水紋只在 D<.22。
  - 銜接：大河的水面（mirrorPlane）往兩岸多畫 4 m（東河往西 4 m），地面高的地方自己淡出；主委在河邊挖的地就直接是大河的水（mdLevel in → 不另鋪）。挖的水外圈不再蓋進天然水面範圍。西山溪流在 z>−146.4 淡出，交給大河。
  - 卡：最吃的是山坡樹叢（slopeCover）—— 上一版每 1.45 m 一叢、陡坡再疊 6 層，每叢 8 張葉片，山區一個區塊上萬張半透明葉片。改成每 1.95 m（省電畫質 2.4 m）、陡坡最多 3 層、每叢 7 張但稍大；河岸、溪邊、木橋旁不鋪。

## 交接（11/18 00:55，主委換帳號接手）
- 目前狀態：audio-fix 最新 commit 就是本段之前那一個以及這份 HANDOFF；測試頁 artifact 版本 146 = audio-fix。正式站 main 還是 44b5038（精力 hotfix），第 53–55 批全部「還沒部署」。部署前：git fetch、確認 origin/main 是 audio-fix 的祖先、`git push origin audio-fix:main`，等 Workers Builds 成功。worker.js 有改（/mapedit、物件第 8 欄寬窄），部署後地圖編輯「💾 固定」才會存到伺服器。
- 待主委決定：
  1. 美食廣場旁空地（主委站在 76.4, −107.1；大約 x 66–86、z −117…−89）要蓋 4 間還是 6 間一樓小屋。建議：laneE 小巷（z −111…−105）往東延伸到 x≈86，兩側各 2 間 S 小屋。伺服器 /houses 的 buy 限制 l<40 要改成新的總數，LOTS 要加新的地段（位置不在 VIL 內，lotBoard、房間大小 LOT_SZ.S 照舊）。整塊地＋美食廣場（plaza 區 ground "plaza"）鋪同一種有 bump 的磁磚。
  2. 掛在門口的閒置玩家要不要變淡／收起（之前提過，沒回覆）。
  3. 睡覺精力：主委說先不動。
- 已知沒驗到：手機實機效能（山坡樹叢已減半；若還卡可只在遠處鋪或省電畫質不鋪）、主委自己挖過的河（存在主委手機 localStorage mz.mapedit，模擬器重現不了）、NPC 只走鋪面的實際行為、北邊新地形走一圈。
- 模擬器注意：瞬移到小鎮後常會跳「正在前往天后小鎮」讀取畫面（LQ.ready 之後 zoneForget），截圖前要等 #zonePack hidden；整體大約 1 fps，GO/等待要給足時間。

## 第 56 批（11/18 凌晨，主委 00:59–01:05）河同一個顏色、拔掉山壁樹叢、草地材質 v2、沙灘材質
- 河的顏色：水面 shader 的深淺不再看實際深度——每一處水都當作 1.2 m 深算顏色（dk 固定），只有岸邊最後 35 cm 淡出。所有河、溪、泉、挖的水同一個顏色、同一個透明度。
- 山壁樹叢：treesFlush 不再呼叫 slopeCover（第 54/55 批加的山坡樹叢全部拔掉；函式還在）。
- 草地材質 v2（public/tex/grass/：color 1024、normal 512、noise 256、glint 512，webp）：
  - grassPatch(m,force,sand) 套在 terrain()、lawnMat()（outsideGround、BASEG、GMAT.grass）、backdrop（強制 LOW）。世界座標貼圖（GCFG.scale 4.6 m），所以所有地面接在一起沒有接縫。
  - 顏色：草地權重 gW＝地形頂點色「綠的程度」（g−max(r,b)），所以路、沙、岩、主委噴漆的地方維持舊樣子；保留頂點色的明暗（lu/gLum）。noise 兩個尺度（57 m、19 m）±10% 深淺；HIGH 再讀一次轉 36°、放大 1.31 倍的貼圖用 noise 混合（防重複）；70–190 m 外慢慢收成平均色避免閃爍；整體 tint .66、降 20% 飽和（新貼圖本身很亮很黃）。
  - MEDIUM/HIGH 改用 MeshPhongMaterial（逐像素光，specular 黑）：法線 .08（世界座標切線空間、Linear 讀取）、反光＝太陽方向的半向量高光×glint 遮罩×.035，38 m 外消失；吃太陽顏色，所以黃昏夜晚自然變弱。專案沒有陰影貼圖，所以樹蔭裡仍會有一點點反光（強度很小）。LOW＝Lambert 只換顏色。原版＝完全不套。
  - 設定 → 畫面濾鏡 →「草地・沙灘」原版／新版・低／中／高（localStorage mz.grass；自動＝手機中、電腦高），切換後重新載入。window.MZ_GRASS、window.MZ_GU（共用 uniforms，可現場調 GS、gNS、gVar、gGS、gTint）。
- 沙灘材質（public/tex/sand/，主委 4 張圖，已做成可無縫平鋪）：同一個 grassPatch 加 SANDM（frontGround 廟前沙灘、BASESAND、beachC 地形）。沙的權重＝頂點色在 VC.sand→VC.wet 線段附近；濕沙比例 sT 直接用原本依海岸線（FRONT.shore）算好的濕沙顏色，所以濕沙位置是真的海岸線、過渡是原本的柔和漸層。乾沙：法線 .04、變化 8%、反光 .015、寬鬆高光；濕沙：顏色 ×(.70,.66,.62)、反光 .06、高光較集中。共用草地的 noise 和畫質設定（SCFG）。
- 接觸陰影：aoFlush(C) 在每棵樹（LPT 非樹叢、針葉、椰子）、每顆 mossRock、每座石燈底下放一個柔和的深色圓（每區 1 個 InstancedMesh、不加光源）。
- 驗證（模擬器）：HIGH/MED/LOW/原版都沒有 shader 錯誤；俯視 5×5、10×10 格看不出重複；草地區 draw calls 原版與 HIGH 一樣（243/287/303），貼圖多 12 張（約 17 MB 顯示記憶體）。沒驗：手機實際 FPS、GPU 時間（模擬器 1 fps 量不準）。

## 第 57 批（11/18 凌晨，主委 01:55–02:01）遠景刪除、斷層、河口、女神泉小溪、河流到盡頭、草地 V2、水面需求、磁磚反光
- 遠景底地 backdrop() 不再呼叫（主委：海被草皮蓋住）。函式還在。
- (19.8, −193.3) 斷層：WWD 區塊跨 −176 時只鋪到 x 14，山區從 x 21 開始 → x 14–21、z −176…−200 是空的（之前被遠景用另一種顏色補）。WWD 改成跨 −176 時分兩塊鋪（−176 以北到 14、以南到 21）。BASEG 的山區洞＋女神泉旁長條＋x 14–21 合成一個 L 形洞（之前 x 111–134.5、z<−176 沒有洞，平的草皮蓋在小溪河床上，所以小溪中段「斷掉」）。
- 小溪 brookMesh(C,i0,i1)：女神泉那一區畫前半段（到 x 125，BSPLIT），東河 east2 畫後半段，各自跟著自己的區塊載入。
- 河口 (−63, −144)：mirrorPlane 往兩岸多畫 9 m（原本 4 m，剛好停在西山溪流河口）。
- 東河往北延伸到 z −300：northH 在 x≥148、z<−262 直接用 eastH，north3 區用 eastC 並加水面。
- 草地 V2（主委第二版需求＋5 張新圖）：tex/grass/color（v2）、noise（R＝macro、G＝mid，兩張合成一張省檔案數）、normal（v2）、glint（v2，正規化）。拿掉所有週期函數；三層：細節（貼圖，對比 gDet .7）、中尺度（17 m，±2.5%，MED 起）、大尺度（96 m，±6%，暗綠↔黃綠，所有等級）。HIGH 才有反光（只有遮罩挑到的少數草絲，40 m 外消失）和第二次取樣防重複（混合遮罩是 41 m 的 noise，不是週期）。gW 改寬（偏綠就算草），森林地面不再一塊新草一塊舊草；拿掉跟著頂點色變明暗。
- 沙灘：反光只在 HIGH，噪聲用合成的 noise。
- 水面（主委水面需求）：現有 v3 已是 ShaderMaterial、世界座標兩層波紋、Fresnel、8 格漣漪池、WQ 高中低、測試模式💧面板。這次：WCFG_DEF 淺水 #5db7a6、深水 #2f7fa3、amp .75、spd .7、fres .85、spec .6、foamK .7、alpha 1；顏色用岸邊遮罩 dk=smoothstep(.02,.32,D)（中間都一樣）；太陽高光改柔（pow 220×.55＋pow 36×.07）；透明度下限 .9。注意：如果主委手機存過 mz.water（💧面板），會蓋過新預設，要在面板按「重設」。
- 磁磚：gmat 的 pave/plaza 改 tileLike()＝廟埕磁磚同款（Phong shininess 14、specular #2e2820、bump、.16 自發光）。
- 山坡樹叢 slopeCover 不再鋪（主委：拔掉）。
- 接觸陰影在斜坡上不放（平的圓片在斜坡上會切出一條直線）。

## 第 58 批（11/18 03:10，主委 02:57：會走進建築、樹石沒碰撞、沒看到反光、路變鋸齒、幾秒就閃退）
- 碰撞：SOLS[區塊 id]＝實心圓（aoFlush 時登記：LPT 樹幹 .34×大小＋.22、針葉 .1×高×胖＋.22、椰子 .5、mossRock s≥.5 → .8s＋.2、石燈 .6），4 m 格子 solGrid；TW.walk 第一行 solHit()；unload 時移除。load() 的 C 帶 id。建築 bfoot 邊距 .25 往內 → .35 往外。
- 路的鋸齒：草地權重 gW 漸層從 (−.02,.06) 放寬到 (−.14,.16)。
- 閃退：手機預設草地改「新版・低」（Lambert、只有顏色＋大尺度變化、兩張貼圖）。主委若還閃退，請切「原版」比較。
- 反光：照草地需求單只在「高」；手機預設低所以看不到。

## 第 59 批（11/18 11:30，主委 10:50＋11:04：水還有斷層像顏料、草沙沒反光、路鋸齒、女神泉樹不見、森林道具包、手機近小鎮全黑）
- 水：顏色不再看深度，dk 固定 .55（整條同色）；透明度 alpha .74（泡沫和 Fresnel 邊仍較不透明）；mirrorPlane 預設往岸外延伸 9 m。
- 草沙反光：高畫質加「逆光邊緣光」（rim .3），反光遮罩改放在 normal 圖的 alpha（刪 grass/sand glint.webp，省兩個檔案名額）。
- 路：不再用頂點顏色畫，改 pathRibbons()（0.6 m 取樣、軟邊泥土貼圖 pathTex、polygonOffset）；forest/mount/WWD 用。
- 森林道具包：public/props.glb（$S/props/build.py 從主委 16 個 GLB 拆＋降面），propsScatter() 在 forest/mount/WWD/gspring/north 隨機放石頭、蘑菇、花、倒木（石頭、倒木有碰撞）。狐狸石像不撒，放進建築模式（MDKINDS fox）。
- 女神泉楓樹／神木：是主委在另一個測試頁的地圖編輯（localStorage），等主委貼 📋 配置碼寫進 MD.baked。
- 手機近小鎮全黑（WebGL 記憶體）：實測小鎮約 400 MB 貼圖（店內房間、招牌 2048 圖）。手機上 MAX_TEXTURE_SIZE 回報 1024（閃退後 20 分鐘 512），three.js 自動縮圖 → 約 240 MB；手機同時載入區塊 45/70 m → 38/60 m（閃退後 30/48）；道具手機減半、閃退後不撒；閃退後 20 分鐘草地用原版；草沙貼圖手機縮 512。

## 第 60 批（11/18 11:50，主委 11:31「還是沒有反光」、11:34「出禪堂還是一樣黑畫面」＋截圖「畫面恢復了」）
- 反光真正原因：主委給的 glint 圖幾乎全黑（99% 小於 .07），所以遮罩等於沒有。normal.webp 的 alpha 拉開（草 (a−.012)/.10、沙 (a−.152)/.03，^.8）；shader 草 gGS×(3＋100a²)、沙 6＋160a；光照加 .3 常數項（任何角度都看得到被挑中的草絲）、高光帶暖黃 (1,1,.72)。模擬器開關對照看得到。
- 黑畫面：iPhone 掉 3D 後恢復，但畫面一直黑（禪房門口收起的貼圖、縮過的圖送不回去）。現在畫面在前景時掉 3D → 記 mz.crash、直接重新整理進省電模式（不再停在黑畫面）。省電模式 Q.safe 從 20 分鐘延長到 2 小時。
- 模擬器（iPhone UA、實際 GL 貼圖記帳）：廟 163 MB → 出禪堂 148 → 小鎮 86–131 MB。

## 第 61 批（11/18 12:40，主委「出禪堂為什麼這麼高 那只有一個建築三個遊戲」）
- 實測（iPhone UA、只算已送進顯示卡的貼圖）：廟 176 MB → 禪堂門口 200 MB（尖峰）→ 換區後 130 → 小鎮 86–135。禪堂門口的量不是那棟遊戲屋，而是整座廟還在記憶體（神像 GLB 1024 貼圖、壁畫、招牌、商店街、27 位 NPC 的臉和頭髮、各種字卡）；走到門口時廟正面的招牌、神像第一次被看到才送進顯示卡（+15 MB）。換區讀取畫面時才收起廟。
- 手機：小鎮區塊改成每 0.4 秒最多建一區，換區（ZN.busy）期間不建，避免「廟還沒收、小鎮同時蓋 8 區」的尖峰。

## 第 62 批（11/18 14:30，主委 13:12–13:29：分三區、電腦也一樣、含天后山；不要缺圖、破圖、突然冒出東西）
- 三區（ZM / zoneOf / zoneHas / zoneWant / zoneGo，在 zoneVeil 前）：t＝廟＋海邊＋禪堂（front、cafe）；v＝禪堂外＋小鎮（gate…brook）；f＝森林＋天后山＋女神泉＋西邊樹林＋東岸＋北邊（c.z<−140 或 c.x>141）；riverW/riverE 兩區共用。天后山頂／滑翔中（TW.high）＝vf 兩區都載。
- 邊界：t↔v 在 z −52／−49.5（原本換區的地方）；v↔f 在 z −141.5／−138.5、x 146／140（過河）。
- 換區：讀取畫面蓋住 → 收舊區（zoneForget/zoneBack＋unload，舊區用過、現在沒人用的貼圖 dispose）→ 新區所有區塊每幀蓋一區 → 電腦再把整區畫一次（frustumCulled 關掉，把貼圖全送進顯示卡；手機不做，省 ~100 MB）→ 才拿開讀取畫面（進度條停在 96% 等）。區內不再依距離載入／收起（舊的 LR 迴圈 if(0) 停用）。
- window.MZ_VEILD 可縮短讀取時間（測試用）。TW.zoneNow() 回傳目前區。
- 模擬器（iPhone UA）：t 182 MB → v 261 → f 220 → v 272 → t 284（整區看過後）。各區截圖正常、無錯誤。

## 第 63 批（11/18 20:30，主委 19:46「一樣出去就掛了 根本也還沒跳讀取畫面啊」）
- 掛掉的地方在換區之前（禪院一帶，仍是 t 區），模擬器重現不了。加「閃退紀錄」：mz.alive 每秒存（新增 區域 zn、載入區塊 live、三角形 tri、著色程式 prog、最後新增的著色 pg ← CRB.pg 追 renderer.info.programs）。單機測試頁（!USE_CF）下次開啟時，頁面上直接跳「📋 上次掛掉前的狀態」框，請主委截圖。
- 注意：USE_CF 在那一行之後才宣告，直接 typeof 會 TDZ 整頁掛掉 → 改在 setTimeout 裡 try。
- 手機不再開禪院溪水、溫泉的 CubeCamera（每次多畫整個場景 6 次）。
- 模擬器量到廟裡每幀約 100 萬三角形、1000 次繪製（手機很重，之後可減）。

## 第 64 批（11/18 23:20，主委 23:06 閃退紀錄截圖）
- 截圖：位置 (14,−7)（廟裡，不是出門）、天后宮區、玩 2.1 分、畫面先中斷、三角形 99.9 萬、繪製 781、貼圖 88（中斷後的數字）。
- 紀錄改：3D 被收走後不再覆蓋數字（保留收走前那一秒），另記「3D 被收走後幾秒頁面才關」；加畫質細節 md（省電中／lite／low／一般、像素比、草地模式）。
- 模擬器同位置：每幀 70–100 萬三角形，最大是廟的合併網格（7 萬 Lambert #363637、屋瓦 instanced 13938 個 5.6 萬、廟柱等 3–6.5 萬）、3 尊 2.6 萬的神像 GLB；人物只佔 2.5–5 萬。
- 遊戲本來就有「剛剛遊戲被手機關掉了（廟裡人多的時候比較容易發生）…把其他人物減少一半」（KQ），表示廟裡閃退在這幾批之前就有。請主委用正式站（main 11/13）在同一支手機對照。

## 第 65 批（11/18 23:55，主委 iPhone 17 Pro；「廟走出去沒有先跳讀取畫面，直接卡死黑畫面」）
- iPhone 17 Pro 記憶體 12 GB，照理不是單純記憶體不夠。掛的位置 (14,−7) 是走出正殿到院子，離換區（外牆 z −52）還很遠，所以讀取畫面還沒出現。
- 設定 → 畫面濾鏡 → 「相容測試」（mz.compat / Q.compat）：一次關掉 11/18 的新東西——手機圖片縮 1024（getParameter 攔截）、新草地（強制原版）、外面磁磚 tileLike、森林小道具、樹下接觸陰影。閃退紀錄 md 會寫「相容測試」。請主委開著走一次對照。

## 第 66 批（11/19 01:50，主委：相容測試開著「正常了」）
- 相容測試改成可以一項一項切：mz.compat 存 1（全關）或 "cap,grass,tile,props,ao"；Q.cx（Set）、Q.off(k)。設定 → 畫面濾鏡 → 相容測試：「全部新效果」「全部關掉」＋五顆 ✓/✕（手機圖片縮小、新草地、磁磚反光、森林道具、樹下陰影，HANDLERS.compatOne）。
- 閃退從第 56 批（新草地）之後開始，縮圖是第 59 批才加 → 先請主委只打開「新草地」測。

## 第 67 批（11/20，主委 11/19 23:17「草地跟地板反光都會」掛）
- 兩個會掛的共同點：大面積用 MeshPhongMaterial（草地中／高的 gMat、磁磚 tileLike）。手機（Q.phone）不再用 Phong：gMat 一律 Lambert；磁磚保留原本 MeshStandard，只把 roughness .36、bumpScale .035。
- 手機草地・沙灘反光改在 Lambert 裡算（LGLINT，envmap_fragment 之後）：太陽方向 gSunD／顏色 gSunC（每幀從 sunLight 更新）、遮罩 smoothstep(.12,.45,normal.a)（沙 sGli）、(.35＋.65·pow(N·H,8))·N·L、亮處才有（directDiffuse 亮度）、14–45 m 淡出、顏色偏草色。強度 gGS×32。
- 找到一個大 bug：three.js 只幫 Phong／Standard／Shader 材質填 cameraPosition，Lambert（原版、新版・低、現在的手機）收到 0 → 草地以為鏡頭在地圖中心：近處不反光、整片都被「遠處淡化」成平均色。草地 shader 裡 cameraPosition 全換成自己的 gCam（每幀 = camera.position）。
- 手機的 normal 圖不再縮 512（alpha 是反光遮罩，縮了就沒了），各向異性手機最多 2。
- 請主委把「相容測試」切回「全部新效果」再走一次。

## 第 68 批（11/20 09:00，主委 08:47「草皮我還是沒看到反光」「一路出去森林又回來城鎮又當了」「先把草皮恢復到以前好了」）
- 草地・沙灘預設改回原版（old），所有人。設定存在新 key mz.grass2（舊的 mz.grass 不再讀，之前選的不帶過來）；新版還在 設定 → 畫面濾鏡 → 草地・沙灘。
- 主委閃退紀錄：(28,−136) 從森林過河回小鎮，換區當下掛（13 分鐘、小鎮 17 區、58 萬三角形）。手機換區改成：舊區收掉後等 0.7 秒再開始蓋，之後每 0.3 秒一區（ZM.nx；一開始在廟裡的那次不等，ZM.fast）。
- 模擬器（iPhone UA）廟 → 小鎮 → 森林 → 小鎮正常、無錯誤，草地 old。

## 第 69 批（11/20 10:30，主委 09:04 閃退紀錄：森林 (28,−144) 省電模式也掛、每幀 100 萬三角形；主委同意試做「滾筒世界」）
- 找到三角形暴增的原因：分區之後整區一次載入，而每區的樹、葉片、草叢、小花是整區一個 InstancedMesh、frustumCulled=false → 整個森林（13 區）每幀全部畫，連背後的都畫。舊的依距離載入只載附近，所以以前沒這麼多。
- 修法（TOWNX 內 FCL / fcSplit / fcScan / TW.fcCull）：每區的 instanced（≥40 個）切成 16 m 一格的 InstancedMesh（每片 ≤400 三角形的才切；草叢小花 ≤8 三角形且 ≥400 個；切出來的草叢不投影），每格算包住全部的球，每幀用畫面視錐＋霧的最遠距離決定畫不畫（只是不畫，不刪）。換區每蓋一區後 fcScan，平時每 4 次 tick 掃一次（樹模型晚到）。
- zoneFar：森林區時廟那邊全部不畫；手機在小鎮時廟的上千片零件（屋瓦、磚，instanced >1000）和廟裡的貓不畫，牆、屋頂、門照樣看得到。
- 模擬器（iPhone UA）：小鎮 60 萬 → 43 萬、森林 97 萬 → 65–67 萬三角形（含影子那一次）。
- 滾筒世界（試驗，設定 → 畫面濾鏡，localStorage mz.curve）：CURVE / MZC_GLSL；project_vertex chunk 改成在世界座標往下彎 K·d²（K .0042 前方、.0016 側向，深度材質不彎）、sprite（名牌）、水和溪（mzCurveVS）一起彎；camera.far 90（山頂全景區 200），天空球縮 .56、地平線下改成霧色。點地面走路在遠處可能有偏差（射線沒彎）。

## 第 70 批（11/20 10:50，主委 10:33 閃退紀錄：小鎮 (60,−138)、21.5 萬三角形、85 次繪製、貼圖 61——已經很輕還是掛）
- 最近四次掛的位置：(28,−136)、(28,−144)、(60,−138)，都在河邊 v/f 交界（原本 −138.5／−141.5，只差 3 m）。沿河岸走會在兩區之間來回切，每次整區收掉再蓋 → 懷疑是這個。交界拉開成 11 m：進森林 z<−144 或 x>149，回小鎮 z>−133 且 x<137。
- 閃退紀錄加「換區（次數/幾秒前/讀取中）」（TW.zoneStat、crInfo.zs），下次可以看出掛的時候是不是剛換區。

## 第 71 批（11/20 11:20，主委 10:51 閃退紀錄：小鎮 (61,−133)、換區 4 次、10 秒前換完、不在讀取；64.9 萬三角形、802 次繪製、模型 1904、貼圖 168、省電模式）
- 不是剛換區當下掛。模擬器來回 小鎮↔森林 3 趟：renderer 的模型數會到 ~1600 後持平，不是一直漏；但換區時順便把舊區用過、場景沒人用的 geometry 也 dispose（含 ShaderMaterial uniforms 裡的貼圖）。
- 手機預設改回主委 11/19 01:36 測過「正常了」那一組：相容測試五項（手機縮圖、新草地、磁磚反光、森林道具、樹下陰影）全關。key 換成 mz.compat2（舊選擇不帶過來）；電腦預設全開。分區、畫面外不畫、交界 11 m 保留。

## 第 72 批（11/20 11:50，主委「給我歷代版本 我沿路試回去 看哪一個開始的」）
- 測試頁 設定 → 畫面濾鏡 → 🕰 歷代版本：12 個版本（接手前 3e59b1c、第 56–62 批、67、68、69、最新）。選了存 localStorage mz.ver，重新載入。
- 做法：index.html <head> 最前面的小程式看到 mz.ver 就載入 vers.js、用 <plaintext> 把本頁其餘部分吞掉，vers.js（MZ_VBOOT）把那版的 index.html 組回來（第一版全文＋之後每版的逐行差異，gzip＋base64，約 3 MB）再 document.write，頂端加「🕰 第 N 批｜換版本」。沒有 vers.js（正式站）時會清掉 mz.ver 重新整理。
- vers.js 不在 repo：$S/vers/（mk.sh 用各 commit 的 publish_prep 產生 html、pack.py 打包、boot.js）。測試頁檔案剛好 511（上限）。
- 舊版用的是現在的素材：第 56–58 批的 grass/sand glint.webp 已刪，那幾版反光遮罩會缺。

## 第 73 批（11/20 12:20，主委「你能不能找出最有可能的原因？廟都沒事 也有地板反光 小鎮跟森林到底是什麼卡了」）
- 整理：(1) 11/19 主委測出「新草地」「磁磚反光」各自會掛——兩者都是大面積 Phong，已拿掉（手機）。(2) 之後小鎮／森林的閃退紀錄全部在河邊（(28,−136)、(28,−144)、(60,−138)、(61,−133)），而且「最後新增的著色」都有 Shader（ShaderMaterial）——小鎮／森林會新編譯的 ShaderMaterial 就是水（河、溪、泉、瀑布，W_FS / wmat / fallMat）。廟這區沒有這些水，所以廟沒事。
- 相容測試加第 6 項「水面特效」（water）：關掉時 waterMat / wmat / fallMat 全部換成 SIMPLEW（MeshLambert 半透明、雙面，瀑布偏白）。手機預設（mz.compat2 沒設時）六項全關。

## 第 74 批（11/20 13:30，主委 12:46：六項全關（含水）還是掛在小鎮 (59,−129)，換區 8 秒後）
- 最近幾次都是「森林 → 小鎮」換區後 8–10 秒掛，閃退紀錄「最後新增的著色」一直在換。模擬器記錄每次換區後新編譯的 shader：回到小鎮會重新編譯 44 個（第一次進小鎮才 4 個）。
- 原因兩個：(1) 天后山營火是放在 mount 區塊裡的 PointLight，進／出森林場景的燈數就變，three.js 會把所有材質重新編譯；改成 CAMPFL()：一開始就放一盞在場景裡，離開森林只把亮度設 0。(2) unload 時 own 材質 m.dispose() 會把編好的 shader 一起丟掉，回來又要重編；改成只丟貼圖、不 dispose 材質（shader 留著，數量有上限）。
- 結果（模擬器）：第二次回小鎮 44 → 0–6 個；第一次進森林仍會編約 25 個（本來就有）。renderer.compile 試過：r128 會連隱藏的東西一起編（75 個），拿掉。

## 第 75 批（11/20 17:20，主委 16:58「出去森林再回城 一開始正常 轉角度開始卡的然後斷線」）
- 回到小鎮後，小鎮的貼圖（離開時釋放）要等第一次出現在畫面上才送進顯示卡，一轉鏡頭幾十張同時上傳。模擬器：回城後轉一圈多傳 78 張。
- 手機換區時，讀取畫面拿開前先把場景裡看得到（含畫面外被 fcCull 藏起來的）物件的貼圖用 renderer.initTexture 一幀 3 張送完（ZM.tq）。結果：回城轉一圈 0 張新貼圖、2 個新 shader。

## 第 76 批（11/20 17:45，主委「一定要讀取完畢都可以跑了才切到遊戲畫面」「讀取時有沒有確保另一個地圖記憶體真的放掉了」）
- 換區讀取畫面拿開的條件（ready）：區塊全部蓋好 → （手機）貼圖全部送進顯示卡 → 站在原地往 8 個方向各畫一次（cc＝相機繞玩家轉，fcCull 跟著換，shader 全編好、貼圖全上傳）→ 連續 20 幀都在 70 ms 內（最多再等 25 秒）。模擬器回城轉一圈：新貼圖 1 張、新 shader 0 個。
- 閃退紀錄加「上次換區釋放（前→後）」：收舊區前後 renderer.info.memory 的貼圖數、模型數（ZM.mem、TW.zoneMem）。

## 第 77 批（11/20 19:10，主委 18:36 閃退紀錄：廟 → 小鎮 換區只放掉 貼圖 296→274・模型 2944→2902，8 秒後掛）
- 模擬器（iPhone UA＋省電）重現：廟 2889 模型；換到小鎮只少 82 個，小鎮變 3118。zoneForget 只收神像／壁畫這類大圖，廟的其他東西全部留在顯示卡。（省電模式 Q.low 下廟沒有合併，所以模型數特別多。）
- 手機在小鎮／森林（zoneFar v/f）：廟那一側（z>−53，非區塊、非人物、非天空）的 mesh、sprite、points 全部不畫，而且把它們的 geometry、InstancedMesh 緩衝、貼圖從顯示卡釋放（場景裡仍看得到的東西用到的不放）；回廟時自動重新上傳（讀取畫面的 tq＋8 方向預畫）。結果：廟→小鎮 模型 1862→588、貼圖 199→95。代價：手機在小鎮看不到廟（那一塊是空地＋霧）；電腦照舊。
- 試過只留沒貼圖的外殼：看起來像骨架，改成整個不畫。

## 第 78 批（11/20 19:35，主委 19:29「沒卡住了 到山頂有整個小鎮風景才卡」）
- 第 77 批（手機在小鎮／森林把廟整個放掉）後小鎮、森林不卡了 → 確定是記憶體（廟沒放掉）。
- 山頂（TW.high → vf，小鎮＋森林全部載入）在手機上還是太多：手機不再進 vf，山頂只有森林區；滑翔飛進小鎮範圍時照一般換區。
- 下一步（主委要看得到廟、山頂要有小鎮風景）：做「看板」——換區時趁讀取畫面拍下廟／小鎮的照片，立在原處當遠景，手機只畫一片板子＋一張圖。

## 第 79 批（11/20 21:45，主委 21:31 閃退紀錄：走到後殿 (6,−24) 掛，掛前最後編的著色有 MeshPhong）
- 廟的地板（floorsPlain 轉成的 MeshPhong，含門口欄杆外那片）一直是大面積 Phong——跟手機會掛的磁磚反光、新草地同一種。手機改用 MeshStandard（亮面 roughness .3／中庭 .5／其他 .85，保留 bump、自發光貼圖）；手機上雨天濕地（wxWetInit 只認 Phong）因此不作用。模擬器：手機廟裡 0 個 Phong。
- 主委問夾娃娃頭飾為什麼大家一直中（未改，只回覆）：夾子對準（aim>.5）時抓起機率 100%，往上提時掉落很少；夾到「神秘禮物盒」40% 給沒有的頭飾、非金色扭蛋球約 6%＋第一次 30%×40% 給夾子頭飾。每天最多夾中 5 次。

## 第 80 批（11/20 22:00，主委「夾起機率改70 頭飾只有3% 現在還沒有家具」）
- 夾娃娃：抓起機率上限 .7（對準也是 70%）。神秘禮物盒：頭飾 3%，其餘一半 60 平安幣、一半零食；不再給家具。非金色扭蛋球：平安幣 70% 不變，剩下 30% 裡 1/10 給頭飾（沒有夾娃娃夾子就先給它，等於全部的 3%），其餘零食；不再給家具。金色扭蛋球照舊扭蛋幣。

## 第 81 批（11/20 22:10，主委 21:46 閃退紀錄：廟 → 小鎮 換區後 7 秒，「整個頁面被手機關掉」（不是 3D 被收走））
- 換區釋放有效：貼圖 292→115、模型 2767→671。但小鎮蓋好後整個頁面被殺（程序記憶體，不只顯示卡）：小鎮 204 貼圖、1090 模型、77 著色程式。
- 測試頁的特性：所有模型是 *-model.js（base64 文字，共 70 MB）、圖片在 img-pack.js（8.3 MB），解碼後會比正式站多佔記憶體；而且是在 Claude App 的內嵌瀏覽器裡跑。模型解碼後本來就把 window.GLB_x 設 null，這批再把 <script> 元素移除。
- 請主委用 Safari（不是 Claude App 內）開測試頁對照。

## 第 82 批（11/21 01:20，主委 iPhone 17 Pro 是 iOS 27.3；正式站（11/13 沒動）也開始掛；「沒有其他辦法嗎」）
- Safari 27.3 beta（11/16）說明有「Fixed a WebGL regression with texture uploads that specify a format and type」——WebGL 2 的上傳路徑最近在改。主委的閃退從 11/17 起、正式站也掛，最可能是 iOS 27.x 的 WebKit。
- WebGL 1 相容模式（Q.gl1，localStorage mz.gl1）：UA 有「OS 27_」預設開，自己建 canvas.getContext("webgl") 傳給 THREE.WebGLRenderer（context）。設定 → 畫面濾鏡 → 「WebGL 1 相容模式」開／關。閃退紀錄畫質欄加 GL1／GL2。
- 模擬器（iOS 27_3 UA）：WebGL 1 下廟、小鎮、森林都正常、沒有錯誤；只有非 2 的次方的貼圖被 three 縮成 2 的次方（console 警告，招牌略糊）。

## 第 83 批（11/21 01:45，主委：WebGL 1 開了「不會卡了」；其他手機都不會掛、iPhone 13 只會頓一下 → iPhone 17 Pro＋iOS 27.3 的 WebGL 2 問題。「把之前問題放回來看看 地板反光 開放世界 溪水都還原到最後版本 但用 webgl1 開」）
- 開放世界回來（預設）：ZONES＝localStorage mz.zones==1 才分三區。沒分區時跑舊的依距離載入（LR0、手機每 0.4 秒一區）＋舊的禪房門口換區（z −52 收廟裡重的東西、5 秒讀取畫面、−49.5 回來）。設定 → 畫面濾鏡 → 「地圖載入方式」開放世界／分三區。
- 手機的保守做法全部收起來（Q.tame，mz.tame=1 才開）：廟地板回到 Phong 反光、外面磁磚 tileLike 反光、禪院溪水／溫泉倒影（CubeCamera）、山頂全景（vf）、相容測試預設全開（新水面、樹下陰影、森林道具、手機縮圖）。草地仍是原版（mz.grass2 預設 old）。
- 保留：WebGL 1（iOS 27 預設）、畫面外不畫（fcSplit/fcCull）、營火燈常駐、材質不 dispose、換區讀取完才進（分區模式時）、閃退紀錄。
- 模擬器（iOS 27_3 UA）：GL1、開放世界，小鎮／森林／廟正常，無錯誤。

## 第 84 批（11/21 01:40，主委 01:32「有好很多 但還是會」，閃退紀錄畫質寫 GL2）
- WebGL 1 根本沒開：新版 iOS 的 user agent 不再寫真正的系統版本（凍結），/OS 27_/ 對不到。改成所有 iPhone / iPad（含 iPadOS 的 Mac UA＋觸控）預設 WebGL 1；手動選過的（mz.gl1）照舊。

## 第 85 批（11/21 01:55，主委 01:41：GL1 了，玩 7.4 分鐘到山頂還是掛；18 區、93 萬三角形、模型 328、貼圖 53）
- 手機（開放世界）在山頂／滑翔（TW.high）：(1) 全景範圍從 300 m 縮到 150 m（LR [150,180]），小鎮和森林都在、最遠的西邊／東邊不載；(2) 廟（250 m 外）整個不畫並從顯示卡釋放（zoneFar("f")，TW.farHi），離開山頂再放回來。
- 模擬器（iPhone UA）：山頂 模型 2055→693、貼圖 259→143。

## 第 86 批（11/21 02:45，主委「我就是要整座廟…原本的模型…裡面的磁磚、牆壁貼圖、神明都不用…看起來跟原本的廟外型一樣」）
- 空殼（融化模型 shellBuild）拿掉。zoneFar 在手機上改成：用 exteriorSet() 在手機上算一次「從廟外面看得到的東西」——每個廟的 mesh 換成獨一無二的純色（MeshBasic、layer 5、暫時拿掉 instanceColor），從 34 個外面的位置（廟四周兩圈 16 個方向的眼睛高度和 16 m 高、山頂、小鎮）畫 160×160、readRenderTargetPixels 收 id；看得到的保留原模型原貼圖，看不到的才藏起來並釋放。結果（ZEXT 快取一次）。
- 再加上原本禪房門口 zoneForget 已經收掉的廟裡重東西（神像、壁畫、商店街店內），廟從外面看完全是原樣。模擬器山頂：模型 1409、貼圖 210（全藏時 693／143）、86.5 萬三角形。

## 第 87 批（11/21，主委「把樹改成動物森友會那種」）
- 新增原創「圓圓的樹」RTREE（在 LPT 後面）：短短的錐形樹幹＋五顆圓球合成的蓬鬆樹冠（上亮下暗），每棵一個顏色：綠、粉紅、楓橘、金黃；松樹（deep）改成三層圓錐、寬度 .78。MeshLambert、instanced：樹幹一次＋每種顏色一次。位置大小跟原本一樣。
- 預設開（localStorage `mz.tree`="round"）；LPT.build 包一層，出錯就退回原本葉片樹。設定 → 畫面濾鏡 → 樹的樣式（圓圓可愛／原本的葉片樹），切換會重新載入。
- 沒改：雪松、椰子樹（GLB 模型）、櫻花林 SAKURA、禪房 ZEN 的樹（另外的程式）。

## 第 88 批（11/21 13:50，主委兩張閃退紀錄）
- 兩次都在下雨（水・鏡面 rain/濕）：一次在廟裡 (5,21) 開遊戲 6 秒（剛好是 wxWetInit 9 秒那時），一次在 (−23,−104) 玩了 3 分鐘。下雨時「濕地板」會拍一張四周的反光圖（整個場景再畫 6 次）並讓每塊濕地板換新著色程式——跟之前會掛的大面積 Phong 同一類。手機（非 tame）不拍反光圖、不加 envMap；地板照樣變暗變亮。
- 閃退紀錄全 0：pagehide 時 3D 已掉，crBye 用掉之後的數字蓋掉。改成 3D 掉了就保留掉之前的數字。
- 圓圓的樹不是原因：模擬器同位置 round/card 三角形差不多（新村 48 萬 vs 55 萬）。

## 第 89 批（11/21 14:10，主委閃退紀錄：晴天、(28,−31)、0.7 分、溫泉）
- 三次閃退都有「反光圖」（CubeCamera：整個場景再畫 6 次）：第一次濕地板、第二次溪水＋溫泉、這次溫泉。手機上三個 CubeCamera（WX 濕地板、ZEN 溪水、INN 溫泉）全部不做（`!Q.phone`）；溪水、溫泉照樣有水面效果，只是不映出四周。禪院的平面鏡面 ZEN.refl 沒動。
- 閃退紀錄全 0 的真正原因：3D 恢復時 three.js 重建 info（數字歸零），之後 CTXL.lost 清掉，又被存成 0。加 CTXL.gone（掉過就一直記著），之後不再覆蓋；恢復後送出的紀錄也用掉之前存的。

## 第 90 批（11/21 14:20，主委閃退紀錄：小鎮 (28,−102) 走動、3.1 分）
- 紀錄這次有數字了：貼圖 329、模型 2572、三角形 155 萬、繪製 1728、著色 156——開放世界在小鎮時整座廟還在記憶體裡（之前只有山頂才收）。手機開放世界：出禪房門往小鎮走到 z<−62 就用第 86 批的「只留從外面看得到的廟」（zoneFar("f")，exteriorSet），回到 z>−56 放回來（TW.farTown，有緩衝避免來回切）。
- 模擬器（iPhone UA）：小鎮 (28,−102) 模型 1339、貼圖 131、37.7 萬三角形；從小鎮看廟外型完整（屋頂、牆、門）。

## 第 91 批（11/21 14:40，主委閃退紀錄：(29,−64) 走動、0.9 分）
- 掛在剛過 z −62 那一刻＝第 90 批開始修廟的地方：exteriorSet 在同一幀畫 34 個角度（每個角度整座廟上千次繪製＋讀回像素）太重。改成手機開放世界在廟裡就先慢慢算（exteriorJob：載入 25 秒後或走到 z<−40，每 6 幀算一個角度，約 3–4 秒算完），算好才會在小鎮修廟；算的時候還不存在／看不到的東西（ZEXT.seen 沒有）一律保留。
- 重要：模擬器的 LQ.ready 永遠是 false（缺檔 404），所以禪房門口的 zoneForget 和小鎮修廟在模擬器裡根本沒跑——第 90 批寫的模擬器數字（1339/131）不是修廟的效果。測試要先 `LQ.ready=true`。強制後：小鎮 (28,−102) 收起 1198 件、模型 548、貼圖 110；回廟正常。
- 除錯：window.MZ_ZEXT()（[ZN.off, farTown, farHi, busy, 收起數, 外面看得到, 算過的, 沒算過保留的…]）、MZ_ZEXTRUN()（一次算完）。

## 第 92 批（11/21 16:20，主委「我記得我有跟你說要讀完 確認可以才會開放進圖 那怎麼會有進圖還在讀」）
- 開放世界的禪房門口讀取畫面原本只跑固定 5 秒（「讀完才放行」只做在分三區模式）。新增 owVeil(toTown)：
  - 往小鎮：收廟裡 → （手機）算完「外面看得到的」（每幀一個角度）→ 修廟 → 蓋好站的位置 LR0 範圍內所有小鎮區塊（手機每 0.3 秒一區）→ 圖片送顯示卡（每幀 3 張）→ 連續 20 幀順暢才拿開（最多 30 秒）。
  - 回廟：放回修掉的廟 → 放回廟裡 → 圖片送顯示卡 → 20 幀順暢。
  - TW.farTown 只由讀取畫面設定（不再在街上看 z 切換）。
- 模擬器（先跑完 MZ_ZEXTRUN，LQ.ready=true）：往小鎮 收起 1248 件、蓋 9 區、讀取畫面最後才拿開；回廟正常。除錯 MZ_ZN()。
- 小鎮↔森林之間開放世界本來就是邊走邊蓋（手機每 0.4 秒一區），沒有讀取畫面。

## 第 93 批（11/21 17:50，主委「從自身附近的先讀 依距離分批讀完越來越遠的 不要一次要他讀完全部」）
- 開放世界區塊載入（TW.tick）：手機一律一次一區、最近的先蓋；近圈（LR0[0] 內）每 0.4 秒一區，遠的（山頂全景）每 0.9 秒一區，而且只在順暢時（TW.fdt 平均幀時間 ≤ 1/24 秒）才蓋。之前手機在山頂一幀蓋 3 區、不等。
- 禪房門口讀取畫面（owVeil）只等身邊 22 m 內的區塊，其他出來後照距離一區一區蓋。
- 分三區模式（zoneGo）的佇列也改成最近的先蓋。

## 第 94 批（11/21 18:10，主委閃退紀錄：廟埕 (29,−29) 走動、0.4 分、一般畫質）
- 掛的時間正好是 exteriorJob 在跑（載入 25 秒後開始），最後新增的著色又有 MeshBasic（跟 14:29 那次一樣）。手機不再畫任何東西來算外型：改成在電腦上算好「只在廟裡面的零件」清單（ZHIDE，約 1160 件、22 KB，寫在 index.html），手機比對形狀（頂點數、數量）、位置（0.2 m）、大小；對得上才收，對不上一律保留。手機上 ZEXT 一開始就是清單模式，exteriorJob 不會跑。
- 重算清單：模擬器 iPhone UA、LQ.ready=true、在廟裡跑 MZ_ZEXTRUN() 再 MZ_ZEXTDUMP()，把結果換進 `const ZHIDE=(()=>{ const t="…"`。廟的建築有改動時要重算（不重算也不會缺東西，只是少收）。
- 模擬器：往小鎮收起 1159 件、廟外型完整、沒有新的 MeshBasic 著色。

## 第 95 批（11/21 18:30，主委清單）
- 洗碗泡泡大戰（dwGame）：碗不再自己轉，拖曳碗旁邊空白處自己轉（左右轉、上下傾，ST.spin/ST.tilt；pointerdown 時點在要刷的那一面才是刷）。污漬 100% 刷完才能翻面、才能沖水（DW_CLEAN=1）；刷乾淨的那一面把淡淡的邊也清掉（uDone）；剩一點時污漬閃黃、碗上出現黃圈（hintSync/cellPos，最多 8 個），提示「還剩 N 處」。刷的筆刷改硬邊（stampH），算到的跟看到的一致。沖乾淨後整個碗發亮（uShine）＋16 顆閃光星星＋「乾乾淨淨」停 0.9 秒再滑走。測試掛鉤 __DW.stamp / rinseAll。
- 一粥七天：出菜遊戲不再出現（czGame 程式留著），店裡只剩洗碗。洗碗獎勵不變（只有鹹粥，沒有平安幣）——已列在審核表請主委決定。
- 昆蟲真實比例：BUG_CM（公分）×6，最小 6 公分；拿掉稀有放大和樹幹縮小。竹節蟲一定在樹幹或牆上（附近 30 m 找不到就這次不出）；森林、山上、softTree 的樹也登記給昆蟲爬（twTree），圓圓樹的樹幹半徑 .25×s。
- 魚：拿在手上是真實長度（size/100 m，最小 8 cm），鯊魚 1.5–3 m；鏡頭依魚長往後拉。L.hold(id,len) 可測。
- 審核文件（Claude Docs）「雲端天后宮・任務獎勵與取得方式審核表」https://claude.ai/artifact/V8NB8izKFFkMxHt8bdJbyj ：每日系統、任務、打工、採集、家具 232 件來源、飾品 44+12、未完成、太好賺/太難賺（附主委決定下拉選單）。發現：夾娃娃 29 件家具現在拿不到；扭蛋 10% 頭飾＞主委要的 3%。

## 第 96 批（11/21 20:15，主委）
- 夾娃娃：扭蛋的頭飾 10% → 3%（禮物盒本來就 3%）。
- 賣魚只在釣具行（雜貨店不收魚了）：每天最多選 10 條賣（LF().fsD），點魚選；賣出後沒選的魚阿財伯說「我們要保護生態，其他的就讓牠們回家吧！」並從背包拿掉（d.inv=[]）。舊的 sell()/全部賣掉停用。
- 第一次獎勵改在說話時：每次打開釣具行（fishFirst），背包裡第一次出現的稀有魚 500 幣＋家具（釣魚來源）、傳說 2000 幣＋家具＋扭蛋幣 2（LF().ff）。釣到當下不再送家具。
- 新 NPC 收藏家小潘（id pan，家 37,−149，森林口、博士旁邊）：收昆蟲（每天 10 隻，同樣選了賣、其他放生拿掉，LF().bsD）、化石・古物・寶石・寶物（不限）。每次打開小潘的收購（bugFirst）：第一次的稀有蟲 500＋扭蛋幣 1、傳說 2000＋扭蛋幣 3（LF().fb）。博士不再收昆蟲化石（星砂換家具留著）。
- 洗碗：2 分鐘；一個碗 50 幣（跟一粥七天共用每天 2000 上限 CZ_CAP，LF().dwP）；洗 1～19 個鹹粥 1 碗、20 個以上 2 碗；星星 10/20/30 只是好看。
- NPC 說話音效：babble 每次新的一句先把上一句的聲音 40 ms 淡掉並停止（BABL），不再疊在一起。
- 帳篷：拿掉一天一次 +40；待在帳篷裡每滿 1 分鐘 +3 精力（算在每天恢復上限 100 內），睡袋按鈕只切換躺下/起來。
- 主委 20:13：廚房遊戲不用改。

## 第 97 批（11/21 21:15，主委）
- 賣魚／賣蟲：選好按賣出會先問「賣了之後其餘的魚（昆蟲）都會馬上放生喔，確定要賣嗎？」（lfFsellGo/bugSellGo 帶 "ok" 才真的賣）。
- 小潘改成「收藏家小屋」（西側巷弄 tw:soon:收藏家小屋）的店員：點小屋＝打開小潘的收購（station 特別處理），小潘站在門口 (11.7,−86.8)。
- 洗碗加班：結束畫面玲姊說「如果你體力太旺盛…鹹粥不夠給你囉！」＋「繼續洗（一個碗 1 精力・10 元）」；加班不計時，每洗好一個扣 1 精力、+10 幣，沒鹹粥；右下「收工」或精力用完結算（ST.ot/otEnd）。
- 鎮民委託獎勵加鏟子次數 10／15／30（NQ_REW.sh）。
- 森林的路不見：pathRibbons 往東走的路三角形朝下被背面剔除（第 59 批起往東的路都看不到）→ 每個三角形翻成朝上。
- (132.6,−198.1) 河上綠條：底草的洞只開到 x 133.8，底草到 135.2，那 1.4 m 蓋在東邊小溪上 → 洞開到 135.15。
- 水：所有水同一個流動（fl 固定），顏色岸邊淺、中間深（dk 依 D 0.05→1.1 從 .12 到 .9）。
- 帳篷睡袋換主委的 MidPoly_Mummy_SleepingBag（public/sleepbag.glb，縮到 1.9 m），鑽進睡袋才每分鐘 +3。測試頁檔案已滿 511 → publish_prep 的 RIDE 讓 sleepbag 跟著 tent-model.js 一起（帳篷裡先載 tent）。
- 回覆主委：兩層樓現在只有外觀是兩層、房間比較大（7.5×6 vs 6×5），裡面沒有樓上。

## 第 98 批（11/21 21:45，主委）
- 我的家標記：改成從屋頂往上 22 m 的金色光束（漸淡、輕微呼吸），頂上一個小的🏠圖示（1.3 m，遠了最多放大到 2.2 倍）；拿掉「我的家」大字牌。
- (0.1, 53.6) 正門門廳底下還是草皮：門廳下 x ±10.8、z 53.65–57.2 鋪 pave（frontGround）。
- 釣魚：等魚上鉤時（wait/nibble/bite）鏡頭移到浮標後面 3.3 m 特寫（fishCam close），提示字移到上方、加半透明底；右下方加大的紅色「✖ 取消釣魚」。
- 今日按鈕：改成右上功能欄的圖示（📅 今日，紅點照舊），收起功能欄時一起收起。
- 照相館先不開：KEEP["tw:photo"].soon=1 → 阿光不出現、點店家／照相館說「照相館還在準備中」。

## 第 99 批（11/21 22:40，主委）
- 閃退紀錄 (26,−51) 禪房門口：廟整座（貼圖 354、模型 2688）＋門外小鎮區塊同時在記憶體。手機開放世界在廟裡（!ZN.off）不蓋 z<−50 的小鎮區塊，回廟時把它們收掉；小鎮由禪房門口的讀取畫面蓋。
- (15.6,−262.6) 水蓋在草上：西山小溪 SPATH 原本在 z −264 開始，北邊草原把它的河床拉成一條沒有水的凹槽、水面在 −265.7 直直切斷 → SPATH 往北延伸到 −302（地圖邊），northH 在 x<22 跟著挖河道；小溪自己的水面只在 −265.35 以北（以南已經有西山整片水面，兩層會變不同顏色）；底草洞的北緣 −261.3 → −262.56，不再有一條草橫在溪上。
- 博士先拿掉（NPCS 的 doc 加 off:1，不生成、不去廟裡；資料留著，存檔順序不變）。小潘移到 NPCS 最後面（NPCS 順序是存檔碼的一部分！上一批插在 doc 前面是錯的）。
- 爬山貼牆往上衝：stickSteer 側移的那一步若比現在高出 0.3×步長就不走（只限轉向／滑牆，直走照舊）。
- 爬山時預先載山頂風景：離山頂 46→16 m 之間，載入範圍從 38 m 逐步放大到 150 m（電腦 300 m），一樣一次一區、順暢才載。
- 森林沒陰影：樹下接觸陰影原本在斜坡上一律不畫（森林地面起伏，幾乎全被拿掉）→ 依地面坡度傾斜貼在地上，只有懸崖（坡度＞0.8）才不畫。
- 巨神像碰撞：walkable 先擋巨神像底座（半徑取模型寬度的 0.32，最少 1.5 m）。模擬器沒有載到巨神像模型，未實測。
- 水顏色岸邊不要太淺：dk 最小 .3。

## 第 100 批（11/22 01:40，主委）
- 兩層樓不做二樓：房間改 10×8（小屋 6×5）。房間鏡頭依房間對角線拉遠（need 用 hypot(RW,RD)/2）。
- 音樂：森林 forestsong.mp3（主委 Moonlit Spring Magic）、女神泉 springsong.mp3（Floating Fairy Sanctuary），由 m4a 轉 mp3 112k。musicTick：女神泉 (104,−183) 24 m 內（離開到 30 m 才換回）→ spring；小鎮開著、z<−144（回到 −140 才換回）、x>−20 → forest；其他照舊。換歌沿用原本約 2 秒的淡入淡出。
- 測試頁檔案上限：hats-lite.glb、weiqiangfar-lite.glb 跟完整版一模一樣 → publish_prep 不再產生它們的 -model.js，頁面 LITE_SAME 直接載完整版；空出 2 個位子給兩首歌。

## 第 101 批（11/22 02:20，主委）
- 女神泉再大一倍：BHEAD 改成 (99,−245.5) 半徑 11.5（面積約 2 倍，東邊仍到瀑布底，神社留在岸上）。小徑 WP1 終點、站點 tw:goddess (85.4,−250.2)、瞬移點、兩盞燈、岸邊石頭（改繞泉心）、可釣範圍 x>84、走路判斷 x>84 都跟著改；底草的洞在 x 94–110.8 往北開到 −261.5（泉的北邊越過 −256.3）。
- 舊 bug：goddessRise 一直在 (104,−183)（11/16 的舊泉位）升起；音樂的女神泉中心也錯 → 都改成新泉。
- 女神升起：GD_AT() 在站點往泉心 7 m 處、面向玩家；新模型（長裙＋薄紗、長髮、星冠、光環、手捧蓮花）；特效：光柱、水面光圈、擴散的漣漪、螺旋上升的光點、點光源。任務完成 slow：7.5 秒緩緩升起，GODCAM 鏡頭轉到玩家身後看女神；GOD_LINES 三句話（每句有 babble 聲）→ godGift 女神竿 →「收下」沉回水裡。每日丟硬幣照舊（2.4 秒）。
- 廚房：主委素材（public/cook/kg/：bg 廚房背景、board 砧板、knife 持刀手、carrot/cabbage/onion 與切片、stove 爐子、stew 燉鍋、flame、pan 平底鍋、egg 荷包蛋）。切菜：刀子對到任何一條沒切的線就算（不用照順序），沒對到算失誤（扣分）；切到會掉一片蔬菜切片。火候：爐子＋燉鍋＋蒸氣。翻炒：平底鍋＋蛋翻起來。#ckg z-index 95（原本 60 被房間介面蓋住，要離開房間才看得到）。L.cookTest(i) 測試用。
- 西山小溪沒水（主委「水咧???」）：第 99 批把 streamMesh 的 wclip 寫成 qz>−265.35，整條溪的水都被裁掉 → 改回 qz>−146.4（只裁河口）。
- 西山小路刪掉（主委要自己畫）：WWD 的 pathRibbons 不畫 WPS，山區不畫 WP1，WP1 路燈拿掉。地形沿路的平整還在。
- 照相館任務重做：
  - 24 張（PS_MAX；worker 與 mock 上限 50→24，存 pitch）。
  - 開頭有趣：阿光抱相簿跌出來、爺爺帽子入鏡、爺爺偷吃奶奶冰棒……（STORY 8 句）；每拍回一張阿光說一句（PH_YAY）。
  - 相簿：拍回的照片右上角小綠勾（PH_TICK）；點舊照片可「📷 帶著這張去拍」（P.sel）。
  - 相機：左上角顯示目標照片（25 m 內最近的，不然是選的那張）；判斷 5 m 內、方向差 35° 內、上下角度差 0.4 內（有存 pitch 的才比）；提示改顯示在相機畫面上（原本 toast 在 hideui 時被藏起來 → 主委「按了沒反應」）。
  - 走到未拍的點 7 m 內：「📷 這裡……好像是……照片裡的地方？」＋相機按鈕跳動（離開 14 m 才會再提示）。
  - 主委設點：測試版不用密碼（MZ_SIM），存在這台裝置；滿 24 張會說。
  - 全部拍完回照相館：阿光翻相簿 →「……謝謝你，沒想到你竟然真的收集完成了……」→ phEnding：畫面慢慢變黑、字幕（PH_END）像片尾名單往上滑、玩家拍的照片一張張淡入當背景、最後出現主委的結局圖 public/photo/ending.webp；音樂 MUS_OV="journey"（journey.mp3，等主委給檔案）。相簿有「🎞️ 再看一次」。
  - 照相館仍 soon（一般玩家說準備中），主委可以進去。
- 待做：狗狗神社 (−69.3,−238.4) 點了出現「…. 這個是狗狗?」，主委說之後再補任務。
- 女神泉特效 goddessFx(C,S)（gspring 區塊）：黃色落葉從 9 m 高處旋轉飄落到水面（Points＋葉形 shader）、金色光點在空中漂（晚上更亮）、晚上泉水從裡面發光（additive 平面，形狀照 springD，中間最亮、岸邊淡出，依 uNight）。手機數量較少。
- 女神程式在小鎮模組，讀不到 BHEAD → 自然模組設 window.MZ_GSP=BHEAD，女神用 GSP()。
- 帳篷裡人物變藍：遠處路人變暗的 crowd shader 用「玩家在外面的位置」量距離，帳篷場景裡的人在原點附近 → 被當成遠處的人染成藍紫色。帳篷 render 時把 FARCROWD.eye 暫時設成帳篷裡人物的位置（window.MZ_FARCROWD）。
- 照相館 📌 沒反應的真正原因之二：重寫時漏掉 snap()（拍照函式）→ 按快門／設點會丟錯但看不到。補回；設點失敗會在相機畫面顯示原因。
- 溫室：GD2 加 hv（收成格數，每收成一格 +1）、beds2、beds3。收成到 120 格跳「已取得第二間溫室使用資格！」、600 格「第三間」。tw:gh2／tw:gh3 不夠格數時說門鎖著（顯示目前格數），主委可直接進。gardenOpen(gi) 用 GH_KEY 選田。存檔碼 v8：版本 3 bits 用完 → 寫 0 再接 5 bits 真版本；最後加 hv(11 bits)＋beds2/beds3（同 beds 格式）。
- 一粥七天玲姊：「來不及了！你能不能來支援洗碗呢，我們能給你薪水跟鹹粥打包回去吃！」
- 晚上招牌發亮：TW.SL 的招牌材質依 uNight 調 emissive（白光、用招牌圖當 emissiveMap），沒開的店照舊不亮。
- 飲料店薪水加倍（score×2.4）；加冰塊前畫面中間大字 3-2-1 倒數（#dkCd）。
- 主委工具「任務重置」：⛲ 女神泉任務（gq、女神竿、今日已丟）、📷 照相館相簿（相機、拍過的照片，委託地點保留）、🌱 溫室收成格數。
- 昆蟲大小照人物比例：人物約 1.3 m，昆蟲用真實尺寸 ×1.3（圖的留白），最小 3.5 cm（原本 ×6，蝴蝶 66 cm）。魚拿在手上本來就是真實長度。
- 照相館片尾音樂：玖玖〈一個人的旅程〉就是街頭藝人的 busk/b07.m4a（測試頁自動變 .mp4）→ TRK_SRC.journey 指向它。

## 第 102 批（11/22 03:10，主委）
- 「拱門不見了 也看不到城鎮 變成一片草地、路上的人不能講話」：第 99 批手機在廟裡不蓋 z<−50 小鎮區塊，條件是 !ZN.off（廟還沒收起）；廟沒有被收起的時候（例如沒跑到換區）小鎮就永遠不蓋。改成只有人在廟牆內（pz>−49）才擋。
- 照相館：阿光講完受潮後多一句「……你能不能幫我去把他們去過的地方，再拍一張照片回來給我呢？」（按鈕「好啊，交給我！」），下一句才給相機。
- 主委工具「任務完成測試」：⛲ 女神泉完成（傳送到泉邊、4 秒後完成最後一步，看女神升起）、📷 照相館完成（直接阿光最後對話＋片尾）。
- 設委託地點後畫面放大、只剩搖桿能按：iPhone 點到字小於 16px 的輸入框會自動放大畫面且不縮回 → 名稱/地點輸入框 16px，viewport 加 maximum-scale=1（全遊戲的輸入框都不會再自動放大）。

## 第 103 批（11/22 03:35，主委）
- 森林、西山小路全部不畫（FPATH 三條、WPS），路燈也拿掉；地形上原本小路的平整走道還在（不然穿不過山）。天后山的螺旋山路保留。
- 上山的路：PROPOK 在天后山範圍內離螺旋路 2.8 m 內不撒道具；山坡花草離路 2.3 m（原 1.7）。
- 泉之錦鯉：售價 1800→6000，一天只能釣一隻（釣到記 LF().koiD，當天 roll 權重 0）。
- 電腦也會卡：電腦版小鎮區塊改成每 0.25 秒最多蓋一區（原本每幀一區），山頂全景照舊。
- MD.baked 寫入主委 03:30 的 MZMAP（狗狗神社一帶石頭、粉樹、燈籠、狐狸；女神泉 18 棵金色樹）。03:32 更正版取代（拿掉兩棵水裡的金色樹、加一顆石頭）。
- 更正（主委 03:34「不要把我路燈拔掉啊！」「錦鯉不用提高價格」）：森林、西山、女神谷的路燈全部恢復（只拿掉路面）；泉之錦鯉售價回 1800，仍一天一隻。

## 第 104 批（11/22 03:50，主委）
- 鎮上走動的 NPC 不能講話：NPCS 陣列結尾「小潘」那行註解後多一個逗號 → 陣列有空洞，npcTick 的 for…of 拿到 undefined 每幀丟錯（console.warn 吞掉）→ 說話按鈕從沒建立、鎮民也沒生成。拿掉逗號（第 96/99 批引入）。forEach 會跳過空洞，所以存檔碼沒壞。
- 小地圖畫主委用地圖編輯畫的路（MD.ch 的塗色格，獨立一層，3 秒檢查有沒有變）＋天后山螺旋路；舊的森林小路線不畫。window.MZ_MD、MZ_TRAILS。
- 神社燈：shrineLights(o) 在 shrineStone 之後加——前面兩座石燈籠火袋（模型 x ±1.12、y .99、z 1.28）發光方塊＋光暈、神社裡一盞小燈＋光暈；晚上更亮（sprite onBeforeRender 讀 uNight），不用真的燈（避免重編著色）。地圖編輯放的神社也有。
- MD.baked 換成主委 03:46 版（自己畫的路、神社移到女神泉中、沿路燈籠 70–81）。

## 第 105 批（11/22 04:05，主委）
- 照相館故事：對阿光來說是「爸爸媽媽的相簿」——照相館段落、阿光閒聊、書店／其他人提到的「阿光爺爺」全部改成爸爸／媽媽（相機＝爸爸的相機）。阿光閒聊的「五十張」改二十四張。
- 主委設委託地點：按 📌 先選 👫 兩人面向鏡頭／🔙 兩人背對鏡頭／👵 只剩她一個人，再拍。
- 相簿（主委）多「📤 匯出委託地點」（每個地點連舊照片，存成「委託地點-日期.txt」並複製文字）和「📥 匯入委託地點」（選檔案或貼文字，照原號碼寫回，正式站要主委密碼）。一個地點約 80 KB 文字。

## 第 106 批（11/22 04:30，主委）
- 設點姿勢多兩種：👵🔙 她一個人背對、🪑🔙 她坐著背對（臨時在 SEATS 加一個 inn sofa 座位 lift 0，更新 40 次讓她坐好，拍完拿掉）。
- 片尾背景照片改用主委設定的委託照片（有那對老夫妻的），不是玩家拍的。
- 禪房櫃台拿掉「🏠 我的房間」選項（今日功課那邊的按鈕還在）。
- 夾娃娃神秘禮物盒恢復給家具（主委 04:38「可以夾娃娃拿家具了 一樣3%」）：頭飾 3%，沒中再 3% 給一件「夾娃娃」來源的家具（ROOMX.grant("c")，29 件），其餘照舊一半 60 平安幣、一半零食。
- 8 顆星砂換星空家具改到收藏家小潘（收購單最下面「✨ 星砂」，HANDLERS.lfDustP）；家具來源說明 m 改成「流星掉下來的，或拿 8 顆星砂找收藏家小潘換」。
- 收藏家小屋改成跟其他店一樣：KEEP["tw:soon:收藏家小屋"]（小潘在店裡，櫥窗圖 collect），點小屋 → 進店、小潘說話 → 再開收購單（TW.station 原本的 lfBugCol 保留，由 keeper 流程呼叫）。NPCS 的 pan 加 off:1（門口不再站一個小潘；陣列位置不動）。

## 第 107 批（11/22 04:55，主委）
- 照相館片尾重做：字幕一段一段在中間淡入淡出（不捲動）；背景是主委設定的委託照片，每張淡入、慢慢放大、淡入下一張；每張照片只出現一次，字幕的時間依長短分配到跟照片同一段時間（總長＝max(字幕自然長度, 照片數×7 秒)），兩者都結束才出現結局合照。點一下直接跳到合照，再點回小鎮。
- 玩家走路速度 +50%（3.31→4.97；主委加速、疾走之書都以新速度為底）。
- 公車站刪掉（模型、站點、地圖清單）。

## 第 108 批（11/22 05:10，主委）
- 阿光後續對話：拿到相機後再進照相館，阿光先說「你都拍完了嗎？還沒啊？再繼續加油喔！」（看相簿／好，我會加油！）；看完片尾（P.end）後再進去說「謝謝你的幫忙，下次需要幫忙再跟你說！」（看相簿／不客氣！）。全部拍完但還沒看片尾時照舊進 phFinal。
- 照相館任務獎勵（查的結果，沒改）：每拍回一張 200 平安幣＋1 枚扭蛋幣（24 張共 4800 平安幣＋24 扭蛋幣）；全部完成、看完片尾沒有另外的獎勵。
- 片尾照片銜接跳黑：① 照片還沒解碼就開始淡入 → 先全部載入解碼再開始；② 照片本身只開到 .55 透明度、上一張在新的一張完全蓋上前就開始淡出 → 兩張疊在一起時亮度掉一截像閃黑。現在照片 opacity 1、變暗用固定一層 .dim（.45 黑）＋原本的暗角；新照片在上面完全淡入（2.6 s）後才把舊的瞬間拿掉；最後合照淡入 4 s 後才收照片。

## 第 109 批（11/22 05:10–05:25，主委）
- 山頂棉花糖刪掉：營火面板只剩說明（🍡 烤棉花糖與它的每日次數、精力 +5 都拿掉，HANDLERS.lfMallow 還在但沒有入口）；營火旁 NPC 的棉花糖台詞換掉。
- 營火火焰 fireFx(C,x,y,z)：70 顆往上竄、搖擺、由白黃→橘→紅變小的火焰（Points，頂點著色器）、24 顆往上飄閃爍的火星、會呼吸的光暈；原本的大橘色錐體縮小當火心。
- 椅子都能坐：TW.seat(x,z,face,lift,gy) 以位置登記一次（區塊重建沿用）、addHit("iseat:i") → trySit；bench／nbench 兩個位子、營火旁三根木頭（面向火）、野餐桌兩側、美食廣場圓凳（面向桌子）；地圖編輯擺的長椅也能坐（mdPlace 註冊、刪除/搬移時 TW.unseat）；清除掉的原本長椅不再能坐。
- 爬山遠景：cl 從山腳（MT.R+8）開始、半山腰（dS 30）就到全景距離；爬山途中載入的遠方區塊先隱藏（C.panoHid），貼圖每幀 2 張預先送進顯示卡，接近山頂（cl≥.92 或 TW.high）才一起顯示；離開山就恢復。
- 報紙小鎮/森林主題（paper-gen.js，worker 也用 → 要部署）：釣魚（lfFish）、泉之錦鯉（新 statInc koi）、抓昆蟲（bugCatch）、洗碗（新 statInc dish，數量）、照相館（新 statInc phShot）、滑翔傘（chute）、廚房（cook）、逛小鎮人次（townIn）；另外每天一則小鎮或森林小故事（townFun 8 則、forestFun 7 則）。index 的 paper-gen 版本號 20261122a。
- 廚房切菜：刀子改從下往上（knife bottom −84%，切時 −50%，不旋轉，translateX(−42%) 讓刀尖對準）；紅色瞄準線（.aim，上面有三角）跟著刀走，碰到還沒切的虛線（±.08）變綠、那條虛線也發亮；判定 .04 漂亮／.08 不錯（原 .03／.065）；速度 .34 起、每刀 +.04（原 .42、+.06）。
- 照相館片尾：照片先解碼，載不出來的跳過（不留黑格）；.dim/.sh/.cap/.last/.tap 加 z-index（新照片 z-index 1 原本會蓋過字幕和暗角）。
- 精力（主委 05:20）：溫室澆水每格 10→1；釣魚每次拋竿 2→1；抓昆蟲每揮一次網扣 1（bugTry）；書店、中藥行每天最多 3 次（DAY3("bkD"/"hbD")，主委不受限）。
- 排名：洗碗（每次碗數）、廚房（今天煮了幾道）、釣魚（今天釣幾條）、抓昆蟲（今天抓幾隻）加入 /rank（worker GAMES 要部署）；RK_NAME＋「🏆 小鎮排行榜」（HANDLERS.lfRankAll）；按鈕在洗碗說明、廚房、釣具行、收藏家小潘。

## 第 110 批（11/22 清晨，主委睡前「檢查整個遊戲不合邏輯、任務問題、效能占太多效果又不好、系統肥大…直接做」）
模擬器（手機尺寸、iPhone UA → WebGL 1）走一圈：廟、廟埕、小鎮、森林、山腳、山頂、女神泉、北邊、海邊、禪院。量 draw calls / 三角形 / 錯誤。
- 人物零件再合併 avMerge2：hair/hat/outfit 合併後，每個關節底下同材質、沒被程式抓著（手、香、眼睛…都在 av 的屬性裡，會跳過）、沒名字/沒 userData/沒子物件的零件再合成一個。廟埕畫面人物物件 1985→1219、draw calls 1304→989。外觀截圖比對一樣（自己的角色正面、走路）。window.NO_AVMERGE2=true 可關掉比較。
- WebGL 1（所有 iPhone）：非 2 次方的貼圖原本每次上傳前在 CPU 縮成 2 次方（慢、2098×511 招牌變 1024×128 糊掉，一圈 86 張）。改成不重複的貼圖直接上傳、不做 mipmap（Texture.needsUpdate setter）。重複貼圖（地板等）照舊。
- 海邊不畫廟內部 BCH：z>56 時把 ZHIDE（從外面看不到的廟零件清單）裡的東西隱藏，回來就顯示。海邊 draw calls 2094→1432，畫面一樣。
- 錯誤：ZONES 用了小鎮模組自己的 load()（建區塊的函式）讀設定 → 每次開頭「d.build is not a function」，分區永遠開不起來。改讀 localStorage。
- 邏輯：便利商店結算「再上一班」直接 workStart，跳過每天班數上限與精力檢查 → 改走 cvsGo("work")。
- 任務：女神泉第一步「一條魚」拿走的是背包裡**最稀有**的魚（泉之錦鯉 1800 會被收走）→ 改拿最普通的。
- 任務：照相館「📷 這裡好像是照片裡的地方？」只在小鎮有效（TOWNX.on），24 個點有 10 個在廟裡和海邊 → 拿掉這個條件。
- 文字：化石說明、星砂說明還寫「博士」→ 收藏家小潘。
- 量測（沒有改，供參考）：廟埕 1 226 draws、120 萬三角形；海邊 1 432；小鎮 551；森林 324；山頂 428。廟埕最多的是人物（35 人）和廟本體。index.html 3.1 MB，其中兩張 base64 圖（背包圖示 120 KB、小人 63 KB）、ZHIDE 清單 22 KB、MD.baked 19 KB。

## 第 111 批（11/22 13:40）
- 照相館委託地點隨遊戲附上：主委 11/21 匯出的 24 個點 → public/ps/spots.json（位置、方向、名稱）（舊照片直接放在 json 裡，測試頁檔案數有 512 上限）。psList：伺服器的點蓋過同編號的附帶點，其餘用附帶的（之前測試頁/還沒存到伺服器的裝置看不到任何目標照片、片尾沒照片）。psImg：附帶的點用 json 裡的 img。
- 房子大小：LOT_SZ.M 名稱「兩層樓」→「大間」（裡面早就是一層 10×8）；售屋牌說明寫坪數並比較兩種；新增「👀 進去看看（空屋）」（HANDLERS.lfLotPeek，用參觀模式開空房間，名稱「樣品屋」）。

## 第 112 批（11/22 13:45–14:30）
- 廚房切菜：刀尖對準（knife translateX −29.5%，圖裡刀尖在寬度 29.5% 處）；紅色瞄準線從刀尖往上（點狀，刀尖一個圈，對到變綠）；每按一次在砧板上留一條白線（沒切到是虛線）；切到的虛線變綠淡掉；刀往上切的動作變大。切片圖（carrot_s/cabbage_s/onion_s）和整顆蔬菜圖邊緣有隔壁圖的殘塊 → 只留最大的一塊重存。
- 廚房去 emoji：標題、提示、加火按鈕、火候「🔥剛好」、翻炒 ✨💨；鍋子上的 ♨️（溫泉圖示）換成三縷白煙（CSS）。翻炒每按一次在指針條上留白線。
- 照相館片尾縮短一半：每行字 max(2100,1300+字數×85)+1000 ms、每張照片至少 3.5 s、淡入 1.6 s、字幕淡入淡出 1 s、合照 2.5 s。
- 換造型介面：刪造型代碼；分頁「名字（名字＋取回碼）／臉／眼睛／嘴巴／髮型／服裝」，預設第一頁名字；全身／臉／左右轉改成畫面右側的小按鈕（#lookCtl，關閉時移除），轉一圈拿掉；說明文字縮短；換造型時隱藏右上工具列。
- NPC 來廟裡拜拜可以對話：npcTick 在廟裡時把 TV 的人也算進最近的人（出現「跟○○說話」），talk() 在廟裡用 TEMPLE_L（每人 3 句）＋TEMPLE_G（通用 5 句）；出去的路上聊完會繼續走。
- 主委說話氣泡大一倍（say 時 sp 的 bubble scale ×2）。
- 測試模式重整：不照日期，照功能／區域分：開關、時間天氣畫面、店家時鐘、傳送（廟／小鎮／森林山）、進店、小遊戲、釣魚溫室、任務、精力、造型、活動特效、編輯工具、找問題。新增 tmCook、tmGo mtop、精力 0/100。
- 電腦閃退：模擬器兩輪「廟→小鎮→山頂→女神泉→廟」看記憶體：貼圖 211→320→326、幾何 2167→1949→1898，沒有一直漲；JS heap 116→212 MB。廟裡每幀約 1 000 draws、120 萬三角形是最重的地方。沒有重現閃退。

## Batch 113 (11/22 晚) — 主委 18:39 回報
- 女神任務第一步：改成指定「一條櫻花鉤吻鮭」(masu，溪流，稀有度3，清晨，川蟲/毛鉤)。has/take 只認 masu。
- 照片結尾：字幕 z-index 提到最後一張圖之上；照片解碼 4 秒逾時不再丟掉（iPhone 上 24 張全被丟 → 變黑沒照片）。
- 切菜：虛線 .mark z-index:1，不再被食材圖蓋住（第二條線剛好在藥材包後面）。sim 截圖確認。
- 上山步道的樹：treeOnPath 另外檢查 pathD / wpD（<2.4）。sim 驗證 (37,-221) 判定為步道；沒拿到實景截圖（sim 卡在前往小鎮讀取畫面）。
- 閃退：今天的三個改動回退/關閉 — 手機遠景預載範圍回原本、avMerge2 關閉、NPOT 全尺寸上傳只在 window.MZ_NPOT 時開。
- 小鎮入口空的：手機要走到 pz≤-49 才載入小鎮（記憶體保護，另一個帳號為了閃退加的），沒改，等主委決定。
- (19:53 主委「普通稀有魚就好」) 女神第一步改成「一條香魚」(ayu，溪流，稀有度2，白天)。
- (19:54 主委「至少小鎮的拱門跟路要出現」) 手機在廟裡時小鎮先不蓋，但「gate」區塊（牌樓、第一段路、路燈）例外，一直會蓋。sim 截圖確認站在 (29,-42) 看得到牌樓和路。
- (19:57 主委「上山的路還是壞的」截圖：大楓樹冠蓋住步道，樹幹在路邊) treeOnPath 加 SPATH / TRAIL / TRAIL2，而且依樹的大小加距離（pd=(size−1)×0.7），大樹離路更遠。sim 列出 (37,−221) 附近 39 棵樹都離 SPI2 ≥3.3 m，所以問題是樹冠外伸，不是樹幹在路上。沒拿到實景截圖。
- (20:03 主委「要」) 背景自動預先下載：進遊戲 1 分鐘後，用 preDlList 一個一個慢慢抓（間隔 1.5 秒，換區讀取時暫停，省流量模式不抓）。只抓不蓋。需要 service worker，測試頁（artifact）裡不會跑。
- (20:03 主委「視野範圍縮小 其他用迷霧」) 設定 → 視野範圍：正常 / 近 / 很近 (mz.view)。近：區塊範圍 ×0.6、霧最遠 46 m；很近：×0.4、霧 30 m；山頂全景預載關閉。換了會重新載入。sim 確認霧 11/30。
- (20:40 主委「山路還是沒修好 過不去」) 真正原因不是樹：螺旋山路在 (86~90,−238~−240) 經過女神谷水池(BHEAD)邊和小溪，地面被溪挖成溝(坡度 2~3.7)，而且 walkOpen 把池邊 0.35 m 當不能走。修法：southH 最後讓山路 3.2 m 內維持山路自己的高度（溪從底下過）；SW.walkOpen / 女神泉規則在山路 1.7 m 內不擋。sim 用 TW.walk 檢查整條 SPIRAL（中線和左右 0.9 m）全部可以走。

## 第 114 批（11/22 21:15，主委「另外一個帳號的森林小路不見了 狐狸神社不見了 女神泉的布置也不一樣」）
- 原因：MD.fetch 在單機測試頁先讀這台裝置的 localStorage「mz.mapedit」（曾經按過「固定」就會有），有的話就不用寫進遊戲的 MD.baked（03:46 主委配置：自己畫的路、狐狸神社、女神泉金色樹與泉中神社）。另一個帳號的瀏覽器存著舊的配置，所以看不到。
- 修正：按「固定」時存 at（時間）；MD.bakedAt=2026-11-22 03:46。這台裝置存的配置比 bakedAt 舊（或沒有 at）就改用 MD.baked，舊的移到 mz.mapedit.prev 保留。之後更新 MD.baked 時記得一起改 MD.bakedAt。模擬器：先塞一份空配置 → 重新整理後物件 74、路 41 區塊。

## 第 115 批（11/22 21:00 前後，這個帳號）
- (20:54 主委「切菜 電腦版 砧板太小 虛線跑出去」) .board 改 border-box（原本 9% padding 加在寬度外面，電腦上 626px 框配 370px 砧板圖），電腦最大 540×392。sim 1440×800 截圖確認五條線都在砧板上。
- (21:09 主委「24張完成增加一個家具獎勵 +3000」) phFinal 最後：3000 平安幣 + 家具 deco30「相機與書」，只給一次（PH().prize）。新增 RM.grantId(id)。
- (20:52 主委「我的家裡也有人物變藍」) 房間 render 時把 FARCROWD.amt 暫時設 0（遠處人群變暗是用外面的位置量距離）。
- (20:43 主委新表情) emoji.webp → emo20.webp（5×4，20 個，從主委的圖切），名稱/動畫/選單/機器人表情都改。舊的刪除。sim 截圖確認選單和頭上表情。
- (21:15 主委「昆蟲太小 放大一倍 怎麼都只看到蝴蝶」) 生成時尺寸 ×2（地上/牆上/樹幹上的 ×2.4，看不到的就是牠們），飛行影子也放大。種類本來就很多，問題是地面的太小看不到。沒截圖驗證。
- (21:17 主委「相機任務完成後 把相機介面暫時刪除」) PH().end 時 camBtn 移除相機按鈕。
- (21:? 主委「雜貨店賣雨傘、換顏色、威利任務十樣東西 → 3000 + 彩虹傘」) LF().umb={b 買了,r 彩虹,c 顏色 0-8}；600 幣；顏色 8 種免費換，彩虹(8)只有任務給。presence 多送 um，別人看到同色。威利委託 LF().wl (1 進行中 2 完成)：番茄、高麗菜、草莓、吳郭魚、竹筴魚、七星瓢蟲、蝸牛、蚱蜢、空鋁罐、寶特瓶。sim：買傘、換色、接任務畫面確認；umbTick 換到彩虹材質確認。
- (21:24 主委「網子方向裝反 鏟子很怪」) netMesh：網袋改 Lathe，開口在網框、圓底在後（舊的是圓錐尖端對著網框）；網目貼圖。shovelMesh：木柄＋橫握把＋金屬套管＋平的尖頭鏟面（Extrude）。拿法角度沒動。
- (21:25 主委「媽祖巨像 碰撞 整個模組都不行」) 載入時把巨像 3.2 m 以下所有頂點畫到 0.5 m 格子、擴一格、包起來的內部填滿 → walkable() 查這張格子（舊的是一個圓）。sim：約 26×26 m 方形底座全擋，(0,−65)、(12,−65) 都不能走。
- (21:32 主委「昆蟲逃走 不要都像是用跳的」) 會飛的逃走：約 1.2 秒、左右蛇行、只升高 0.5 m（原本 0.45 秒高跳 1.6 m）。
- (21:38 主委「美玲移到咖啡廳旁」) 美玲 home 換算到海邊咖啡新位置 (19.6, 83.4)，front:1 → 不在小鎮也會出現、只在附近散步、不去廟裡。sim 截圖確認站在咖啡店旁。
- (21:41 主委「在商店內時不會操控到外面的人物」) SHOPX.on 時搖桿/鍵盤/點地面都不動外面的人。
- (21:26 主委「魚影跑到沙灘上」) fshDeep：魚影四周 8 方向 2.2 m（溪/池 1.2 m）都要是同一片水才出現/往那邊游。
- (21:27 主委「釣上來特效 不喜歡白色一團一團 臉要看魚」) 水花改小藍水滴、環繞的光球改小星星、拿掉整個畫面的白閃；釣上來時 headForce=0.85 轉頭看魚。
- (21:45 主委「昆蟲價格砍到 1/3」) BUGS 價格全部 /3（取到 5）。
- (21:46 主委「蝴蝶少一點 常見昆蟲多一點」) 生成權重：蝴蝶 ×0.35、普通(稀有度1)非蝴蝶 ×1.5。sim 生成 40 隻：瓢蟲、蝸牛、螞蟻、蟬、毛毛蟲、蚱蜢…
- (21:56 主委「女神泉 拋下去就馬上收掉」) sim 在 (85.4,−250.2) 主委身分拋竿：落水後正常進入「等魚靠過來」，沒重現。可能是最後一個餌在拋竿時用掉 → 等待時沒餌 → 2 秒後收竿（「釣餌用完了」）。等主委回報站的位置/訊息。
- (21:57 主委「鏟子上下拿反了」) shovelMesh 外包一層：整支翻過來、握把在手、鏟面在遠端。
- (22:00 主委「(139.4,−195.1) 這條橋請往內移」) MOUTHB 從 x 143.3–145.7 移到 135.8–138.2（原本北端接到東河邊的陡坡，過不去）；木板、欄杆、燈籠跟著 MOUTHB 走。sim 用 TW.walk 畫格子確認南北兩岸接得上。
- (22:04 主委「昆蟲不要停在聖誕樹下 是隱形圖層」) bugSurface 只用真的有種出來的樹（treesFlush 後 C.keptT），排除松樹（樹幹藏在針葉裡）和被路/水/坡拿掉的樹。
- (22:03 主委「昆蟲到底都在哪」) 同時最多 7 隻（電腦 9），每 2 秒補一隻。
- (22:06 主委「抓昆蟲 挖掘 釣魚 按鈕不同顏色」) 釣魚藍、抓蟲綠、挖掘橘，各自加外框。
- (22:25 主委「如果玩家第一次黑畫面閃退了 再上線時 顯示要不要調整視野的選項」) 上次閃退（mz.alive 沒有 bye、15 分鐘內）且視野不是「很近」：進場 3.5 秒後畫面上方問「很近（建議）/近/不用」，選了存 mz.view 並重新載入；6 小時內不再問（mz.viewAsk）。sim 用假的閃退紀錄確認會跳出。
- (22:25 主委「佈署」) audio-fix → main。
- (23:19 主委「電腦跟手機 都會出現畫面定住卡死 介面都還可以按」) 介面能按、畫面不動 = 每一格畫面的迴圈停了。原本 tick 裡任何一個錯誤（沒包 try 的地方）都會讓 requestAnimationFrame 不再排下一格，畫面就永遠定住。改成 tick() 包住 tick0()：出錯也會排下一格、錯誤送進閃退紀錄（crSend "tick"，同一種錯最多送一次、每次最多 5 種），主委畫面會跳提示。sim 跑小鎮＋下雨＋抓蟲沒有重現錯誤，真正是哪一行出錯要看正式站的閃退紀錄（「畫面錯誤 …」）。
- (23:33 主委貼閃退紀錄) 部署後（22:38 起）很多「卡住 X 秒」：注意 slowCheck（11/14 加的卡住紀錄）是這次部署才第一次上正式站，之前不是沒有卡，是沒有記。電腦（Chrome 16/32GB）卡 3–20 秒的幾筆都有「新著色程式 30–59」（溫泉、禪房一帶、打扮、今日功課）＝第一次看到新東西時現場編譯著色程式；手機很多筆「新貼圖 0・新著色程式 0」卡 17–35 秒，還看不出是什麼。
- 卡住紀錄加細節：上一格／最久一格花多少 ms、分成 前段/商店/小鎮/生活/畫 五段（FTM）、兩格之間的長任務（PerformanceObserver longtask，Android/電腦 Chrome 有）、中間切到背景過就不算（VISGAP，避免把切 App 回來算成卡住）。sim 確認 FTM 有值。
- (23:38 主委「佈署」) ada4dfe → main，Workers Builds success。
- (11/23 00:09 主委貼第二份紀錄，有細節了) 電腦：卡在「畫」（renderer.render 本身 19 s、12 s、59 s、9 s，多半伴隨新著色程式 13–35）＝顯示卡現場準備著色程式；一筆「前段」7.5 s＋35 個著色程式在美容院門口(27,−56)＝換區進小鎮。「生活」2–2.8 s 三筆：(68,−210) 營地、(26,−194) 山上、(19,−107)。Android 卡 152 s / 19 s 但每格只有 22–174 ms、長任務很小 → 不是我們的程式在跑，是瀏覽器/手機自己停住。MetaMask 那筆是玩家電腦的擴充功能，跟遊戲無關。
- 卡住紀錄再細分：前段分成 自己/機器人/其他玩家/飛貓/整理記憶體/水/鏡頭/香煙火光/腳印灰塵/音樂/人群（FMK.mk），生活分成 滑翔/釣魚/魚影/釣到/女神/流星/NPC/冰淇淋/中藥/流星石/店員/昆蟲/挖掘/廚房/房屋（LPF.w 包住各 tick 函式），報告列出最慢的三段。sim 確認有值。
- (00:17 主委「佈署」) de0c5ec → main，Workers Builds success。
- 電腦「畫」卡很久（新著色程式）的對策（測試頁，還沒部署）：(1) 正式站（USE_CF）把 renderer.debug.checkShaderErrors 關掉——r128 每建一個著色程式都會問顯示卡「編好了沒」(getProgramParameter/InfoLog)，這一問就要等它編完；不問就讓它在背景編。(2) 小鎮區塊平常一邊走一邊載入時（不是換區讀取畫面中），載好先 renderer.compile(scene,camera) 把新程式交給顯示卡、區塊先藏 0.45 秒再顯示（C.preHid；跟山頂全景的 C.panoHid 不衝突）。sim 太慢（1 fps）看不出效果，只確認沒有錯誤。
- (01:15 主委「為什麼我測試時的家變成大家的家 我是要大家自己去買家」) 原因：住宅巷 hN 第一棟是寫死的「我的家」（tw:home），每個玩家都能進去佈置；今日功課也有「我的房間」按鈕直接開房間。改成：那棟變一般住宅（沒有名字、沒有站點、沒有金色標記）；tw:home 和 roomOpen 都改成「有買天后新村的房子才進得去，否則提示去買」（LIFE.homeLot）。sim 確認沒房子時按「我的家」只跳提示。
- (01:20 主委「金色標記標在自己買的那一棟、增加開不開放參觀的設定、取消我的家的快捷 要走到家門口」) homeSpot 只認買的房子（沒有就不顯示、HMK.userData.off）；拿掉今日功課的「我的家」按鈕和地圖分類裡的 tw:home；設定裡加「我的家（天后新村 N 號）：開放參觀／不公開」（有房子才出現，HANDLERS.homePub，跟門牌那裡同一個開關、同步伺服器）。進家只能走到自己家門口點門牌。
- (01:22 主委「佈署」) 703f6e9 → main，Workers Builds success。
- (01:24–01:25 主委「我能看到線上玩家 並且一鍵瞬移到他身邊」「可以知道該玩家多久沒動作」) 主委工具 → 玩家 → 👥 線上玩家：syncPeers 時 onlineNote 記下這一殿所有玩家（包括在家裡 u=0、遠到沒畫人物的），列出名字、地區（placeOf）、距離、沒動作多久（位置/轉身/坐/說話/擲筊/燒金/動作的組合沒變的時間，從主委這次進遊戲開始算，超過 5 分鐘標橘色），按「瞬移」到他身邊；在家裡的就到他家門口。注意：HANDLERS 在那一行之後才宣告，所以 handler 包在 setTimeout 裡（第一次寫在外面整頁掛掉，sim 抓到）。
- (01:33 主委「佈署」) b9e5e83 → main，Workers Builds success。

## 11/23 早上（主委 08:42 三個玩家問題）
- 精力條一直 100：小地圖那段的 enUpd 呼叫 enMax()，但 enMax 在商店模組裡、那裡拿不到 → 每次更新都靜靜失敗，數字停在一開始的 100（背包裡用的是別的路所以是對的）。加一個本地 enMax（呼叫 SHOPX.enMax）。sim：bag.en=37 → 上面顯示 37。
- 超商打工兩班剩 24 不是 34：打工每班固定 −33，程式沒有多扣。最可能是玩家開始前不是 100（上面一直顯示 100 騙了他），例如之前做過兩次店家小遊戲（各 −5）。修好精力條後就看得到真正數字。
- 手機電腦不同步：取回碼只是「把角色搬過來一次」，之後兩台各自存、最後存的蓋掉另一台，從不回頭拿伺服器上的。新增 profSync：開遊戲 2.5 秒後、離開超過 1 分鐘再回來時，GET /me；若伺服器上的比這台最後一次存的新（worker 現在 GET/POST /me 都回 at；本機記 mz.profAt / mz.profLast），就套用伺服器的進度並提示「已同步你在其他裝置的進度」。若伺服器沒有更新、但本機有改，就照舊由本機存上去。worker 有改，要部署才生效。
- (09:05 主委「部署」) 2aae184 → main（含 worker /me 回 at），Workers Builds success。
- (09:15 主委「暴增太多了」貼紀錄) 幾十筆「畫面錯誤 TypeError: Cannot read properties of undefined (reading 'visible') at At (three.min.js:6:345243)」＝ three r128 projectObject 裡 mesh.material 是 undefined。原因：雨傘 umbTick 的預設顏色 UMB.mats[((av.npcId||0)+…)%8]，假香客的 npcId 是字串「npc-0-37」→ 字串相加 → NaN → 沒有材質；下雨時（今早 storm/rain）只要假香客撐傘出現在畫面就每格出錯 = 畫面定住。昨晚 23 點「畫面定住」也是下雨，同一個原因（那時還沒有 tick 保護，錯誤沒被記）。11/07 就有這行，以前不常下雨／假香客較少在戶外才沒爆。修：數字化 hash＋保底 UMB.mats[0]；換色那裡也保底。另外 tick 的保護：遇到 'visible' 錯誤就把場景裡沒材質的物件補一個隱形材質，並在紀錄寫「缺材質：物件@父物件」。sim：舊版給 npcId 字串的香客撐傘 → 材質 undefined；新版有材質。
- (09:47 主委「把玩家選項的 9 11 12 13 都刪除 9 預設圓圓的樹 11 預設開放世界 12 關 13 預設水面特效 森林道具 手機縮圖 磁磚反光開 其他都關」) 設定拿掉：樹的樣式、地圖載入方式、滾筒世界、相容測試。寫死：TSTYLE="round"、ZONES=false、CURVE.on=false、Q.cx={"ao"}（樹下陰影關；新草地本來就預設原版，「草地・沙灘」設定還能選，所以沒寫死關掉）。以前存過的選擇一律不再讀。
- (09:47 主委「把那些裝飾房子改成玩家可以買」) TOWNB 裡沒名字的住家（tw:house:1–17，住宅巷 hN/hS/hN2/hS2 與 oS 一棟）全部變成 LOTS 40–56：fl≥2 算「大間」M、其他「小屋」S，價錢依 LOT_SZ ±10%；key 改 tw:lot:i，門口立同樣的門牌（laneSign，在 rowBuild 時蓋）；名字「住宅巷 N 號」（lotNm）；villageLane 跳過 L.lane。worker /house buy 上限 40→80、presence hm 上限 80。sim：LOTS 57 間、17 個門牌、LIFE.lot(43) 開出「🏡 住宅巷 4 號・售」。worker 有改，要部署。
- (09:56 主委「部署」) 256dbd0 → main（含 worker 房子上限 80），Workers Builds success。
- (10:08 主委「玩家都在說角色代碼沒有更新最新進度…會不會被今天玩的進度覆蓋」) 伺服器每個角色只存「最後一次存的那一份」，沒有歷史。09:05 上的自動同步規則（伺服器比較新就直接套用）有風險：舊裝置先開、先存 → 新裝置再開會被換成舊進度。改成：GET /me 多回 dev（最後存檔的裝置 mz.id）；如果最後存的是別台裝置、且內容跟這台不同 → 暫停存檔（PROF.hold），跳出「☁️ 你的角色在另一台裝置上也有進度」讓玩家選「用這台的／用另一台的」（列名字、平安幣、扭蛋幣、配件數）。最後存的是自己或內容一樣 → 照常。sim 用假的 /me 測：跳出選擇卡、選雲端後平安幣變成雲端的。worker 有改。
- (10:12–10:14 主委「自動同步成最高平安幣扭蛋幣的那個存檔」「只針對這次改版的第一次同步 之後恢復最新存檔」「我能幫他們恢復最高的扭蛋幣平安幣嗎」) profSync 改成不跳選擇卡：每台裝置更新後第一次同步（沒有 mz.sync1）→ 平安幣多的那份贏（一樣就比扭蛋幣，再一樣用雲端）；之後 → 別台裝置比較晚存就用雲端（最新存檔）。sim：第一次 本機300 vs 雲端50 → 留 300；之後雲端 70 → 換成 70。伺服器只留最後一份，過去的最高數值查不到；線上玩家清單多「🎁 送禮」，主委可以直接補平安幣／扭蛋幣。
- (10:20 主委「剛剛同步這個先不要上 我等玩家自己跟我說我幫他們手動恢復」) profSync 整個關掉（window.MZ_SYNC_ON 才會跑），回到 11/23 以前「每台裝置存自己的」。注意：正式站 256dbd0 還是 09:05 那版「雲端較新就自動套用」，要部署這版才會關掉。程式留著以後用。
- (10:21 主委「增加一個複製玩家ID的功能」) 造型 → 我（取回碼下面）多「玩家 ID」＋複製（mz.id，就是連線的 peer id，也是 /gift 的 to）。主委「線上玩家」每行顯示 ID，最上面可以「輸入玩家 ID 送禮（不在線上也可以）」→ openGift(id)（worker 用 I:id 找到角色）。
- (10:27 主委「我是要查玩家名字 用查角色碼功能看他之前檔案紀錄有多少錢」) 伺服器以前每次存檔直接蓋掉，沒有舊的。現在 /me 存檔時把上一份放進 P.hist（每半小時留一份，最多 12 份）。/lookup 每個結果多 hist（時間、平安幣）；查取回碼畫面多「以前的存檔（N 份）」，每份有「還原這份」→ POST /lookup/restore（要主委密碼）把那份設成目前存檔（現在那份也收進 hist），玩家到「造型 → 取回碼」輸入自己的碼就拿回來。歷史要部署後才開始累積，之前的查不到。注意 snapInfo 只讀平安幣的低 16 位，超過 65535 的顯示會不準（既有問題）。

## 11/23 單一存檔（主委「只能有一個檔案」「沒網路就不能讀」）
- 伺服器存整份進度（bag + me，JSON，上限 120 KB）：F:uid = {full, at}；P.sid = 目前那一台的 session。舊存檔 FH:uid:0–11，P.fh 是清單（每半小時最多留一份；migrate／還原時一定留）。
- 開頁面（index.html 最前面，讀 mz.me 之前）用同步 XHR GET /save?s=1：拿新的 sid（別台的存檔從此被拒），有雲端存檔就寫進 localStorage 再讓遊戲照常讀 → 裝置上的只是「這次開著時」用的。status 0（沒網路）→ 全畫面「連不上伺服器」並停止。404／不是 JSON（測試頁、sim）→ 照舊單機。主委（本機 me.sp）不走這套。
- 存檔：fullSave 每 10 秒（有變才送）、切到背景／關頁面時 keepalive。被拒（other）→ 全畫面「角色在另一台裝置開啟了」，按鈕重新載入＝在這台接手。
- 第一次（這台沒有 mz.one、且有角色）→ POST /save/migrate：雲端沒有就用這台的；有的話平安幣多的贏，輸的那份收進舊存檔；雲端贏 → 寫進 localStorage 重新載入。
- 取回碼 claimRc 成功後重新載入（cookie 換成原角色 → 讀那個角色的雲端存檔）。
- 主委 查取回碼：平安幣用雲端存檔的（準確）；「以前的存檔」列 FH，可「還原這份」→ /lookup/restore {code,k}：那份變成雲端存檔、P.sid="restored"（開著的那台下次存檔被拒→重新載入就是還原後的）。另外可以貼舊的「造型代碼」看內容（名字、平安幣、扭蛋幣）。
- 測試：st/srv.py（假的 /save 伺服器）＋ st/run.py：A 500 先遷移 → B 900 遷移贏（500 進舊存檔）→ A 存檔被拒、跳全畫面 → B 存 950 → C 本機 100 遷移輸、自動載入 950 → 斷網時跳「連不上伺服器」。
- 同時：商店小遊戲不扣精力（EN_SHOP=0）、超商打工 20；威利委託可以分次交（d.wlGot 記住交過的）。
- (12:10 主委「不要因為錢比較多變新存檔」) 第一次遷移改成「最近玩過的那台贏」：裝置送 t＝這台上次在遊戲裡的時間（開頁時先讀 mz.alive.t），伺服器 F.play（每次存檔＝現在）；t 比較新才換。st/run.py：A(500, 1 小時前) 先 → B(900, 2 小時前) 輸、自動載入 500 → C(100, 剛剛) 贏。
- (12:11 主委「造型碼再加上看得到擁有的頭飾」) 看舊造型代碼：列出所有頭飾・飾品名稱。
- (12:14 主委「超商補貨會卡」) 補貨拿箱子 carrySet 每次都新建材質＋重新載入圖片送顯示卡（第一次還要編著色程式）、而且從不釋放。改成每種箱子做一次、之後重用（CARRY0）。
- (12:14 主委「花店用手機玩 沒辦法往右選右邊的花 魚餌也是」) 小遊戲覆蓋層 touch-action:none 在 iPhone 上連裡面的橫向／直向捲動都擋掉。加全域觸控處理：手指在 .lf-ov 裡移動時，找手指下面能捲動的元素手動捲（橫或直），瀏覽器自己有捲的就不插手。沒有實機測。
- (12:24 主委「部署」) 3388183 → main（單一存檔、舊存檔、worker 都上了），Workers Builds success。
- (12:42 主委「我看不到他們舊造型碼」) 伺服器只存每個玩家最後一份造型代碼（P.snap），沒有更舊的。/lookup 現在把它一起回傳，查取回碼每個結果多「看內容」→ 直接顯示名字、平安幣、扭蛋幣、頭飾。
- (12:46 主委「我要能查詢玩家之前造型代碼 看他那時候有的東西 幫他們復原」) 原因：遊戲每 45 秒把最新造型代碼送上伺服器（/me），一直蓋掉 P.snap。現在 /me 在換掉前把舊的存進 SH:uid（每 30 分鐘一份，近 2 天全留，更早每天一份，最多 80）。主委 查取回碼 →「以前的造型代碼」(/lookup/codes) 列出每份的時間、平安幣、扭蛋幣、頭飾數，可「看內容」「用這份還原」(/lookup/restorecode：現在的存檔進 FH，F.pend=那份代碼，sid=restored；玩家下次開遊戲 GET /save 拿到 pend → applySnap → 存檔)。這版以前被蓋掉的代碼找不回來。需部署（worker）。
- (14:20 主委「到底看不看得到改版前的造型代碼及持有物品」) 以前的存檔（FH）只有 12 格、每 30 分鐘一份，12:24 起算約 18:24 起最早那份會被輪掉。新增 F0:uid：第一次 keepOld 時把最舊的那份（FH 最早或當前 F）永久留下，列表顯示「最早的（改版當下帶上來的）」k=99，可還原。以前的存檔每份多「看內容」（/lookup/restore peek:1）顯示名字、平安幣、扭蛋幣、頭飾、背包。需部署。
- (14:57 主委「上限提高就要變高」) 精力條改成「88 /137」顯示上限（#enMx）。確認：上限 100+大還丹（最多 200），每天換日補滿到上限，另外每天能再恢復 100（溫泉/靜坐/吃東西），鹹粥另計。
- (15:01 主委「查詢玩家當前身上金錢扭蛋幣及飾品物品」「查玩家內容排版會拉很長」) 查取回碼每筆多「身上有什麼」（/lookup/restore peek k=100 讀現在的 F）。peek 回傳整個 bag，client peekCard 借 bagEntries0 列出背包名稱；頭飾、背包各一個 120px 可捲動小框，按鈕可換行。需部署。
- (16:30 玩家「手機電腦紀錄還是分開、名字不同，有輸入角色代碼」) 推測：LINE 內建瀏覽器、Safari、Chrome 各自是不同的存放空間，每個都要輸入一次；另防 cookie 被清：profile 回應帶 u（uid），頁面存 mz.u，開頁的 GET /save 送 x-mzu，沒 cookie 時用它。
- (16:30 玩家貓咪「五花肉」不見) 遊戲裡沒有會讓貓消失的程式（只有主委測試的放回）；最可能是換存檔時選到沒有貓的那份。peekCard 多顯示「貓咪 名字」，舊存檔的看內容有「把這隻貓補回去」→ /lookup/givecat 只把那份的 cat.pet 放進現在的 F，sid=restored。需部署。
- (16:53 主委「舊存檔內容沒有貓，身上有什麼才有，但沒有補回去按鈕」) → 貓還在她現在的存檔裡，是沒出現。貓咪救援原本只要畫面上沒有貓就說「沒有帶貓咪出門」；改成：住院→說住院幾天、跑去愛心媽媽→叫她去找、其他→catSync 重新叫出來。身上有什麼的貓咪後面加狀態（住院中/跑去愛心媽媽那裡/生病了/在貓窩/跟在身邊）。只改頁面。
- (17:26 玩家「重開後精力還是只有 100，吃了三顆大還丹」) 程式測過吃了會加上限；重開不會補精力，換日才補滿到上限。身上有什麼多一行「精力 目前/上限・吃過大還丹 N 顆・背包裡還有 N 顆」讓主委查。
- (20:59 主委「家具可以旋轉 不要只能九十度／家裡沒有頭飾／家裡要能用表情符號跟講話」) 地上家具：↺15° ↻15° 按鈕＋「方向」0–359° 滑桿（存成 t[3] 四分之一圈＋t[5] 微調，存檔/代碼格式不變）。房間裡的自己 setAcc(myEq())＋accTick；房間裡其他人也戴頭飾。房間右上 💬 😊 圓鈕開聊天／表情；自己說的話、表情同時出現在房間裡的人物（ROOMX.av）；別人在同一間房說話、表情也顯示（peerTick 讀 pr.c/pr.m/pr.e）。氣泡、名字在房間改用房間畫（layer 0，放大 2.4 倍）。截圖確認。
- (21:01 主委「左下右下轉方向的按鈕放進設定 玩家可以選擇開啟」) 設定多「轉視角按鈕 顯示/不顯示」（mz.rotBtn，預設不顯示），body.rotOn。
- (21:05 主委「所有店面營業時間都延長到02:30」) HOURS 每家關門改 26.5（02:30），開門時間不變；hrs() 顯示分鐘。
- (21:36 主委「歌仔戲台不要限制八個字」) 歌仔戲團名改 20 字（頁面＋worker），紅布字最小縮到 30px，16 字截圖確認放得下。需部署（worker）。
- (21:37 主委「每間店如果沒有營業 玩家點了會顯示營業時間」) 店休時原本只跳 3 秒提示；改成卡片「🕒 XX休息中／營業時間 10:00–02:30／現在幾點・幾小時幾分後開門」。截圖確認。
- (22:51 主委「泡麵床人物會睡到蓋子上」) bedInfo 用往下打的光找床墊高度，泡麵床的蓋子蓋在中間被當成床墊（1.74）。加 BEDFIX={bed01:{M:.76,hw:.55,zf:.8}} 手動指定。截圖確認睡在麵上、頭在蓋子下。RM.hmap 測試用高度表。
- (01:22 主委「歌仔戲的布條 要把所有字放進去 自動縮放字體大小」) ptBannerTex：一行字小於 70px 就分兩行，字一直縮到全部放得下（最小 8px）；團名上限 40 字（頁面＋worker）。9/18/40 字截圖確認。需部署（worker）。
- (01:41 主委「團名為什麼更新不了 按更新了會跳回原本的團名」) 原因 1：lobby 的 POST /stage 還是 clean(b.name, 8)（之前只改到 hall），超過 8 字被切。原因 2：GET /stage 在路上有 5 秒快取，按完馬上被 opFetch 拿到舊的蓋回去。修：clean 40；主委按更新後 20 秒內 opFetch 不覆蓋。需部署（worker）。
- (01:45 主委「歌仔戲NPC不用撐傘 布袋戲也不用」) 戲台演員 av.noUmb=1，umbTick 跳過。只改頁面。
- (08:38 玩家豆腐「昨晚 12 點後玩的（夜市、賣南瓜、買屋子、扭蛋、每日功課、打工）早上都不見」) 找到會讓存檔整段停掉、玩家不知道的地方：① fullSave 存檔超過 118 KB 直接 return（伺服器也擋 120 KB）→ 背包多、買了房子後可能一直沒存；改成 1.5 MB（伺服器 1.6 MB，這個 DO 是 SQLite，一筆可到 2 MB）。② 第一次交接（migrate）連線失敗的話 SAVE.migrate 一直 true，整次都不存；改成 fullSave 每 15 秒重試 migrateGo。③ 存檔連續失敗 3 次跳提示，並送一筆 crash 紀錄 k=save。也可能是她在兩個不同瀏覽器玩（兩個角色），主委查名字看有幾筆、最後存檔時間。需部署。
- (08:40 主委「讓我能直接複製遊戲裡面的留言 玩家遊戲名稱」) 香客留言每則多「📋 複製名字」「📋 複製留言」，留言文字也可以長按選取。
- (08:52 主委「他十二點上傳失敗是為什麼」) 最可能：Cloudflare 免費額度半夜用完（台灣早上 8 點重置），伺服器回 503。開遊戲那一下 GET /save 不是 200 就 return，當成測試頁照玩、完全不存；早上 8 點後再開，伺服器的舊存檔蓋回來。修：開遊戲收到 5xx 就擋住（503 顯示「今天的免費額度用完了，早上 8 點後恢復」）；玩到一半 503 跳提醒。省額度：fullSave 10 秒→60 秒（離開時照存），profSave 45 秒→5 分鐘。無法直接證實，請主委看 Cloudflare 儀表板昨晚有沒有超額。
- (09:01 主委「我又不是免費方案 不要每十秒存一次…之前角色碼加造型碼的方式才是對的」) 我錯估成免費方案；503 原因不明（看 Cloudflare 紀錄）。提示文字拿掉「免費額度、早上 8 點」。主委在考慮改回舊方式，等決定。
- (09:10 玩家「溪釣竿海釣竿魚餌不見」「家具疊成一團」) 原因查不到資料；身上有什麼／以前的存檔看內容多顯示釣竿、魚餌，主委可找有釣具的那份還原或用送禮補。
- (09:10 「泡麵床頭穿過蓋子、電腦版還睡上面」) BEDFIX 加 zr:-.02 往外躺，截圖確認頭在蓋子外；電腦版睡上面應是沒重新整理（舊版）。
- (09:10 「超商打工 20 一班，每日功課還寫 33」) QB 文字改 20。
- (09:12 主委「主委可以送所有道具 幫我分類」) 送禮多「釣具・家具・其他」：溪釣竿/海釣竿/溪釣餌/海釣餌/家具（依 FCAT 分 11 類）/其他（大還丹）。kind:"x" k="rod3/bait12/furn16/dht0"，worker 放行。截圖＋實際套用確認。需部署。
- (09:15 主委「主委有所有道具 包含家具等」) 主委：家具每種 99、所有釣竿、每種魚餌補到 99。

## 11/24 團隊總檢查・第一優先四項（主委 10:08「先確認最新版本 把第一優先的四項先處理好」）
- 按鈕疊在一起：小鎮每格的 L.tick2…tick10 原本是一個接一個呼叫，房屋那段（tick9）沒有房子就 return → 後面 tick10（廚房、actStack）都沒跑。改成 L.tick 依序各自呼叫 tick2–10，每段各自 try，第一次出錯用 crOnce 寫進閃退紀錄（LIFE.tkErr() 看哪段出過錯）；SHOPX/TOWNX/LIFE.tick 的空 catch 也改成記一次（crOnce，同一訊息只記一次，不會每格塞 CRB.errs）。sim：沒房子到女神泉，釣魚/泉水兩顆按鈕上下排開。
- 手機逐區 renderer.compile（11/23 為電腦卡頓加的）改成只有電腦跑（!Q.phone）。sim Q.phone=true 走進小鎮：compile 0 次。
- 舊取回碼錯位：小潘 11/21 加入時沒升版本。v≤6 只讀 10 個鎮民；v7 先讀 10 個，readCode 檢查讀完剛好在碼的結尾（剩 0–7 位），不對就倒回去用 11 個再讀。sim：v8、v7(11人)、v7(10人) 三種碼都讀回 星砂5/石3/釣竿1/女神1。
- 女神泉：roll() 在沒有可釣的魚（傍晚、沒流星的夜、只剩錦鯉且今天已釣）時回 null（以前回第一條＝錦鯉，或整個拋竿停掉）。startFish 在扣精力前 canBite() 檢查，沒魚就說「現在沒有魚」或「泉之錦鯉今天已經釣過了」，不扣精力；換餌重抽沒魚時保留原本的魚。
- 開遊戲讀存檔：另一個帳號已做 5xx 擋住；補上 4xx（例如 429 太多請求）也擋住（只有 404＝測試頁／sim 照舊單機），並且 "server …" 這個錯誤以前被外層 catch 吞掉、遊戲在提示後面照跑沒存檔 → 現在一起丟出去停住。fix1/t3run.py：429、503 都出現擋住畫面、遊戲沒有啟動。

## 11/24 數值調整（主委 10:08 對提案的決定）
- 主委決定：賣魚賣蟲維持每天 10 隻；房價不動；五家店打工合計上限、洗碗加班上限、漢堡/冰淇淋收費、禮物盒家具機率主委沒回 → 沒動。
- 農作物：SEEDS 售價 ÷3（向日葵 150、鬱金香 200、番茄 65、草莓 95、高麗菜 335、玫瑰 470、南瓜 670）；花店＋雜貨店合計每天收 CROP_CAP=1500（LF().crS={d,e}），cropPlan 先賣貴的，放不下的留著明天賣。sim：南瓜 6＋向日葵 3 → 賣 1490，剩南瓜 4、向日葵 2，再按一次 0。
- 鹹粥：每天第一次洗好碗送 1 碗（LF().cgD），一碗一樣回 100 精力；之後顯示「今天的鹹粥已經包給你了」。
- 貓挖寶：次數不變，CAT_DIG 1000 幣、10 扭蛋幣 2%→0.5%，500 幣 7%→4%，5 扭蛋幣 7%→3%，多的給 50 幣。
- 夾娃娃扭蛋球：頭飾那層 .03→.1（在 30% 那層裡），總共 3%。
- 小鎮指引（TG，LF().tg.m 位元）：挖一次寶（digN）、釣一條魚（lfFish）、送鎮民禮物（新 statInc("npcGift")）、走到女神泉（85,-250 16 公尺內），各 200 幣，順序不限；#tgBtn 只在小鎮（out-temple 且 TOWNX.on）、做完就消失，點開 tgOpen 列四項。主委看不到（me.sp）。
- 每日功課：不另開一組，QB 多「小鎮釣一條魚」「小鎮挖一次寶」、QC 多「送鎮民一樣禮物」「一粥七天洗 3 個碗」（STATMAP lfFish/digN/npcGift/dish）。換了題庫長度，部署當天的三題會換。順便「到左上領獎」改「到右上「📅 今日」領獎」。
- 照相館：KEEP["tw:photo"].soon=1（11/21 主委要求），主委自己 me.sp 進得去所以看起來開著，一般玩家點會說「照相館還在準備中」。
- 測試頁 v167（只換 index.html、emo20.webp，拿掉 emoji.webp）。

## 11/24 10:43 主委回覆
- 花和菜：花店、雜貨店各自每天收 1,500（LF().crS={d,f,g}，L.cropSell("f"/"g")，lfCropSell 的 data-v 是哪家店）。sim：南瓜 6＋向日葵 3 → 花店 1490、再按 0、雜貨店再 1490。
- 照相館打開：拿掉 KEEP["tw:photo"].soon=1，阿光出現、一般玩家可以進去接任務。sim：openStation("tw:photo") → 阿光開場故事。
- 夾娃娃神秘禮物盒：同一個亂數 gr，<.03 頭飾、.03–.08 家具（5%），其他照舊。
- 廚房：主委「不要做廚房 就讓玩家回家做」→ 阿嬤料理委託不動。
- 跑腿劇情：主委「不要把照相館任務打亂」→ 沒做，等主委決定要不要當成獨立的小委託。

## 11/24 11:00 花菜分店、滑翔傘、跑腿
- 主委「對分開」：花店只收花（sun/tulip/rose，CROP_FLW），雜貨店只收菜，各 1,500/天；身上只有另一種時顯示「花店只收花…菜拿去雜貨店」。sim：南瓜 6＋向日葵 3＋玫瑰 1 → 花店 920、雜貨店 1340（剩南瓜 4）。
- 主委「滑翔傘速度加５０％」：CHUTE dur 42→28 秒（同一條路線）。
- 主委「跑腿可以做」：ERR 四段（許伯桂圓→冰淇淋奶奶、小安烏龍奶茶→文雄、Kevin 卡片→雅琪、美雲小木椅→玲姊），就是 GOSSIP 裡那些「隱藏任務」，跟照相館相簿無關。進那家店（KA 天數 ≥3，主委不限）店員講完話、要開店面板前（L.keeper 的 go）跳出跑腿；一次只帶一件；送到對方店時跳「送到了」，250/300 幣、兩家店 KA 和店員 NR 好感 +5。LF().er[id] 1＝送貨中 2＝完成。sim：中藥行接→冰店交，+250、er={lg:2}。沒放進取回碼（只在伺服器存檔）。

## 11/24 12:20 腳踏車（主委「你做一台 上山騎腳踏車可以 但騎一段會停下來喘氣三秒再繼續 收藏家任務取得」「廟裡不能騎」）
- 取得：收藏家小潘的收購單多「🚲 小潘的請託」(L.bikeBox)：5 種不同昆蟲＋1 件化石（GI 的 bug:* 與 giInfo().cat==="fossil"），交出後 LF().bike=1。
- 騎：#bikeChip（收進 #actStack）「🚲 騎腳踏車／下車」，只有 body.out-temple 且不在滑翔、沒坐著；回到廟牆內自動下車並提示。速度 bkSpd()=4.97×2×(1+疾走之書%)；別的東西改掉速度時 bikeTick 會拉回。
- 程式做的車（bikeMesh）：紅車架、黑輪胎、鍍鉻輪框和把手、米色前籃、鈴鐺；bikePose：身體抬 .2、往後 .12，腳踩踏板（相位跟輪子、曲柄一起轉），手握把手。
- 上坡：每幀往上的高度（水平移動 <8 m、上升 <6 m 才算）累加 BK.climb，下坡減半；滿 BK_CLIMB=5 m 停 BK_PANT=3 秒（喘氣身體起伏、頭上「呼……呼……」，前兩次提示），之後接著往原本的目的地騎。sim：天后山路 y 6→13 停下喘氣、3 秒後繼續。
- 其他玩家看得到：presence bk:1 → 對方的 av 用 MZ_BIKESET(av,on)（custPose＝自己的 bikePose）。
- 沒放進取回碼（只在伺服器存檔），跟跑腿一樣。

## 11/24 15:10 腳踏車上山停三次（主委「爬山大概停三次就好」）
- 天后山山腳約 y 6、山頂約 34（sim 量地形最高 34 @ 60,-214），BK_CLIMB 5→8 m：一路騎上去大約停三次。sim：y 6→26 停了 2 次，照比例到頂是第 3 次。

## 11/24 15:50 部署（主委「部署」）
- main 06a3177 → d9e4a03（含今天：第一優先四項、數值、小鎮指引、照相館開放、花菜分店、滑翔傘、跑腿、腳踏車）。worker（src/worker.js）沒改，不用另外部署。Cloudflare「Workers Builds: mazu-temple」07:50:10Z 開始，success。

## 11/24 16:40 主委貼正式站閃退紀錄（12:28–15:49，約 150 筆）
- 電腦 Chrome 在禪房門口一帶（20–29, −23…−54，狀態「溫泉」）一格卡 2.5–15 秒、新著色程式 30–75，時間都算在「其他玩家」那段：其實是 fwUpdate 裡的 innTick——離溫泉旅館池子 34 m 內第一次拍水面倒影（六面 cubemap，每面把整個場景含小鎮從新角度畫一次，沒畫過的東西當場編著色）。手機 11/21 就關了，這次電腦也關（INN.cube 不再建立）。sim：(28,−30) INN.cube=false。
- Android 在溫室（商店:garden）卡幾百秒、長任務 800 ms×446：gardenOpen 每 5 秒把每一格（大溫室 600 格）的植物 sprite 和材質全部丟掉重建 → 改成 B.pk 記「種子:階段:澆水」，沒變的格子不動。
- 「生活 NPC」2–4 秒一格（森林、山上、女神泉）：npcTick 同一格可能建好幾個鎮民＋每個重新選路最多試 14 條路（planPath）→ 一格最多建 1 個、最多 1 個鎮民選路（其他 0.15–0.55 秒後再選）、每次最多試 5 條。sim：小鎮 36 個鎮民照常走動。
- profSave/fullSave 離開頁面時的 keepalive fetch 沒接 catch → 「(promise) Failed to fetch」寫進閃退紀錄；加 .catch。
- 沒動：iPhone 的「kill」多數最後一格很短（上一格 5–40 ms），像是關 App／被系統收掉，不是卡住；「最久一格」裡偶爾出現的「商店 14–46 秒」是開場那一次，還沒查。

## 11/24 17:00 主委腳踏車測試、新角色隨機造型
- 主委工具（tm 面板）新增「腳踏車」：🚲 給我腳踏車並騎上（在廟裡會先送到小鎮）、🏔️ 到山腳騎上天后山（60,−178 → 60,−212）、📦 試小潘的請託（收回車、給 5 種昆蟲＋菊石，開收藏家單）、↩️ 收回腳踏車。HANDLERS.tmBike。sim 四顆都跑過。
- 主委「玩家創角色時 會自動隨機造型 不要每個都長一樣」：沒有 mz.me 的新玩家 me.fresh=1，建 meAv 前用 randomLook()，規則跟「隨機一套」一樣（不戴頭飾、髮型 1–24、l[7]<15、l[9]<4、l[13]=0、不用商店款式）。sim：清空 localStorage 重開三次，三套造型都不同。舊玩家不受影響。

## 11/24 16:56 部署（主委「部署」）
- main d9e4a03 → da19853（閃退紀錄修正、主委腳踏車測試、新角色隨機造型）。worker 沒改。Cloudflare 08:56:21Z 開始，success。

## 11/24 21:30 精力提示卡＋QA 修正、小鎮巡禮集章冊（主委 20:34 勾選）
- ⚡ 精力提示卡（LIFE，enCard/enHas）：enPay 不夠時不再一律「吃點東西、泡溫泉」，改開一張卡：背包有鹹粥 → 喝一碗（lfEatCongee）；今天還能恢復（SHOPX.recLeft()>0）→ 帶我去溫泉／禪堂；今天恢復已滿 → 「今天辛苦了，明天 0:00 補滿」＋不用精力的事（店家小遊戲、廟裡拜拜、山頂滑翔傘、有車就騎腳踏車）；今天還沒領鹹粥就多一個「到一粥七天洗碗」。45 秒內只出一次，其他時候短 toast。HANDLERS.enGo 傳送。L.encR() 重置（測試用）。
- QA 修正：startFish/bugSwing/digStart 最前面先 enHas（精力 0 不會先叫你去買竿子、網子、鏟子）；禪房櫃台通鋪、套房說明加「睡覺不回精力」。
- 📮 小鎮巡禮集章冊：MSPOT 12 點，廟牆外（out-temple）走到 7 m 內自動蓋章（紅色章彈出＋當地一句話 STP_LINE），LF().stp.m 位元；圖鑑多「📮 集章」頁（stpBook）。蓋滿：bag.clo 第 9 位（style 27）＋bag.ttlX=50。
- 稱號：DQ 新 XTITLES={50:"小鎮旅人"}，D.title() 有 ttlX 就顯示它（presence tl 也帶 50；舊版用戶端看不到字，不會壞）。
- 小鎮旅人裝（STYLES[27]、STYLEX[9] reward:1，服飾店不賣：STYLEX_SHOP=9）：米色格紋麻襯衫、墨綠敞襟背心金邊、墨綠短斗篷金色下襬、紅領結、皮帶銅扣、斜背皮帶＋小章本皮包（紅印）、捲邊卡其褲、棕短靴，袖口墨綠捲邊。sim 正面、背面截圖看過。
- 主委工具「任務」多：📮 集章冊蓋到剩一格（送到女神泉旁）、↩️ 重置集章冊。
- 主委決定：洗碗加班不設上限、觀察模式不做。

## 11/24 21:50 小鎮旅人裝背帶（主委「背包沒有背在肩膀上 包包也太低」）
- 斜背帶改成從左肩頂（越過斗篷）往下斜到右腰，背後也有一小段；章本包移到腰帶高度（y .085）。sim 正面、斜面、側面看過。
- 主委 21:42 新方向（無人島生存、每人一張圖、聊天消失、信傳不出去但主委收得到；阿土伯講古圍繞小島；狐狸廟通往動物人的地下世界；媽祖心事 8 題×10 句）→ 團隊第四輪企劃中（/home/claude/team/r4/）。

## 11/24 22:40 台灣用字＋背帶背面
- 主委規定：**遊戲裡不能有簡體字或對岸用語**。新增 `tools/test/zhcheck.py`（需 `pip install opencc-python-reimplemented`），每次改文字後都要跑；聊天過濾禁字表刻意含簡體，會自動跳過。台灣正常字（台、吃、天后、子丑寅、划船、在線上）已列白名單。
- 改字：真實在線→真實線上人數、最高同時在線→最高同時上線、在線總分鐘→線上總分鐘、在線分→線上分鐘、小夥伴→好夥伴、閨蜜→好姊妹、截圖保存→截圖存下。
- 小鎮旅人裝：後背帶原本藏在披肩下、只到背中間；改為貼披肩表面、斜過背後、繞右側接到小包。

## 11/24 23:00 跟媽祖說心事＋通鋪做夢日記
- **跟媽祖說心事**：供桌（openAltar）持香向媽祖拜過後出現「🙏 跟媽祖說說話」→ 8 個題目（不打字、不存）→ 暗畫面＋香煙「香煙輕輕晃了一下，你心裡好像聽到……」＋一句。台詞在 `MZT`（來自 team/r4/mazu_lines.json）。規則 mzPick：今天第 3 次說 → third；初一十五第一次 → newmoon（60%）；累計 30 次以上 → faithful（12%）；雨天 45% 用雨天句、晚上（真實 21–5 點或遊戲夜晚）45% 用晚上句；一般句同題最近 5 句不重複。存 `mz.mzt`（只有次數）。statInc("mzTalk")。
- **做夢＋日記**：`mz.dy` 是今天的小紀錄（window.MZ_DY(k,n,x)；statInc 透過 DYK 自動記打工/抓蟲/挖寶/煮菜/貓挖/滑翔傘/送禮/拜拜/夾娃娃/拍照/腳踏車；另外直接記：最稀有的魚、跑腿、抽籤號、最後一位聊天鎮民說的話）。在通鋪躺滿 10 秒 → dyShow()：當天第一次先出「💤 你做了一個夢……」（依今天做過的事挑夢），點一下翻成「📖 今天的日記」，最後一句「今天也辛苦了。」＋「睡覺不會恢復精力，明天 0:00 就會補滿。」之後再睡只看日記。不給任何東西。
- 主委工具新增「做夢＋日記・媽祖心事」：現在做夢、只看日記、免參拜跟媽祖說說話。
- 夢見島決定已寫入企劃（一半大小、體力分開、首次全部帶回／之後每趟 10 隻、只有第一次孤立、船費 300、狐燈坊先不做）。

## 11/25 00:30 三隻貓、聊天看得到前一小時、線上名單
- **貓咪最多養 3 隻**（44c32e8）：bag.cat.pets（陣列，CAT_MAX=3）；C.pet 改成不存檔的 getter（＝第一隻），舊存檔的 pet 自動搬進 pets。每隻各自吃飯、心情、生病、住院、跑去愛心媽媽；貓砂盆共用（清一次全部乾淨）；**挖寶全部貓合計一個遊戲天一次**（C.dg / C.ak，一次只有一隻在挖）。跟著走時排成一列（e.fi）。點貓開面板，上方可切換三隻。愛心媽媽列出每隻跑來的貓。取回碼最後面多存第 2、3 隻（舊碼讀不到就當沒有）。其他玩家看到的只有第一隻跟著你出門的貓；房子裡也只有第一隻。
- **聊天看得到前一小時**（worker + 前端）：worker 每一殿把聊天（presence 的 c 換新 id 時）存進 storage "chat"（一小時內、最多 150 句），新連線時送 {t:"chatlog"}。前端 chatHist() 放在聊天最上面，灰色＋「幾分鐘前」，中間「— 現在 —」。⚠️ 要部署 worker 才有作用；測試頁沒有伺服器（已用 wrangler dev 兩個瀏覽器測過）。
- **👥 線上名單**：聊天面板上方分頁。這一殿的真人（主委隱身不列）＋有名字的假香客混在一起，依距離排，寫在哪裡（天后宮・正殿／廟埕…、天后小鎮、某某家裡）和距離，近的可以「📍 走過去」。
- 主委問送禮少了衣服、家具：測試頁家具分類都在；衣服（商店服裝）本來就沒有做成可以送。等主委截圖。
- 主委說廟裡假人有隱形人：模擬器看不到，等主委截圖（哪一殿、正式站或測試頁、只看到名字還是完全看不到）。

## 11/25 08:10 其他玩家看到三隻貓、家裡三隻貓
- presence 多 pc3（跟著你出門的貓花色，最多 3 個；pc 照舊給舊版）。別人那邊 av.pcTs → RCAT 一位玩家最多 3 隻（key "<peer>#<i>"），一隻比一隻遠一點排成一列；全畫面最多 12 隻別人的貓。
- 房間：HCAT 改成 HCATS，每隻沒住院、沒跑走的貓都在家，各自走動、跳上家具（同一件家具一次一隻）。

## 11/25 09:40 主委清單：鹹粥、名單、貓動作、集章提示、捕蟲網、無頭假人
- 精力提示卡：鹹粥不再有「喝一碗」按鈕，只提醒背包有幾碗（玩家自己開背包喝）。
- 👥 線上名單人數＝「殿內 N 人」：看不到的人補成在地圖別處的香客（小鎮、新村、天后山、森林、某某家裡；名字用 npcName，位置每 3–9 分鐘換），沒有「假」的標記。WHO_V 存這些人。
- 貓：新姿勢 groom 舔手、stretch 伸懶腰、yawn 打哈欠、belly 仰躺、curl 蜷著睡（CAT_ANIM）；睡姿從 loaf/side/belly/curl 隨機（catSleepPose）。跟著你時站著不動會隨機舔手、伸懶腰、打哈欠、趴著，25 秒後睡。跟隨速度上限 3.6→6、起步更快；每 0.25 秒看一下前面 30 個腳印點，有直線能走（catClear：沿線每 0.4 m walkable）就直接抄過去。catSpread：貓互相不靠近 .62 m（自己的、別人的、家裡的都有）。家裡的貓也會舔手、打哈欠，睡姿隨機、睡著閉眼。
- 集章提示：地圖・導航多「📮 集章」分頁（還沒蓋的點，點了走過去）；小鎮指引最下面多集章冊一列＋「看集章冊」；第一次到小鎮跳一次提示（LF().stpH）。
- 捕蟲網全部保留：NETD().st 存其他網子的次數，N.t/N.u 是手上那支；買新網子放背包（手上沒網子才直接拿）；背包每支一格，按「換這支」；雜貨店也能換；手上的用完自動換最好的那支。
- 無頭假人：新髮型（hr25–45）的假人在髮型還沒下載時就合併（bakeAvatar），下載好重建時舊的合併身體沒清，綁在丟掉的骨頭上 → 沒頭的身體。_setLook 先清掉 skinBake，再依 av._baked 重新合併。模擬器確認沒有殘留。

## 11/25 10:10 集章：小胖發集章冊、集章桌
- 主委：「小胖問你們有去集章嗎 然後說一下整個內容」「集章處要放個桌子跟印章」「我不想要小地圖直接過去」。
- 地圖的「📮 集章」分頁拿掉。集章冊要先跟小胖拿（STP().got；舊存檔已經蓋過章的自動算有）。小胖對話多「📮 小胖的集章冊」：沒拿過 → 解說＋「拿集章冊」；拿了 → 進度＋一個還沒蓋地點的提示（STP_HINT，「再問一個」換下一個）；蓋滿 → 稱讚。
- 12 個 MSPOT 各一張集章桌（stpTableMesh：木桌紅布、紅印章、印泥、地名牌），70 m 內才顯示、高度用 groundAt。不再自動蓋章：走到桌子 2.4 m 內出「📮 蓋章」按鈕（#stpChip），或點桌子（stpT: hit，遠的話先走過去）；蓋章時印章會壓一下。沒集章冊的人按了會叫他去找小胖。
- 小鎮指引那列改成「去找小胖」；第一次到小鎮的提示改成「聽說小胖在找人一起去集章」。

## 11/25 10:50 集章：不說獎品、桌子移開
- 小胖、集章冊、小鎮指引不再寫會拿到「小鎮旅人」稱號和衣服，改成「聽說蓋滿好像會有紀念禮物」（蓋滿時的卡片照舊）。
- 集章桌位置改用 STP_XY（MSPOT 不動，流星點也用它）：河濱公園原本在涼亭裡跟長椅疊 → (12,−127.6) 河邊草地；噴水池廣場在大樹下 → (64,−74) 人行道；女神泉貼著石燈 → (83.1,−250.7)；天后新村卡房子牆角 → (−59,−82.1) 馬路邊人行道。其餘 8 張模擬器逐張看過沒擋到。window.MZ_STB 給測試用。

## 11/25 稱號自選＋稱號顏色
- 功德簿「名字前的稱號」：列出全部稱號（位階 1–8＋小鎮旅人 50），已拿到的可點選，沒拿到的灰色並寫取得方式；另有「不顯示」。
- bag.ttlX = 選的稱號（0 = 自動最高位階，會自己升級）；ttlOwn(i) 檢查有沒有拿到（50 看小鎮旅人裝 bit）。HANDLERS.dqTtlPick。
- TTL_COL 每個稱號的顏色；textSprite 新增 o.pre/o.preColor，名字標籤前綴上色（ttlPre 拆字），其他玩家看到同樣顏色（pr.tl 沿用，不用動 worker）。

## 11/25 13:05 部署（main 32557c5，Cloudflare 建置 success，含 worker 聊天記錄）
11/24 16:56 之後的全部上線：台灣用字、旅人裝背帶、媽祖心事、做夢日記、三隻貓、聊天前一小時（worker）、線上名單、鹹粥不自動喝、捕蟲網保留、無頭假人、集章冊（小胖、集章桌）、稱號自選＋顏色。

## 11/25 夢見島第一期 1a＋1b：島、上島、回小鎮（測試頁，未部署）
- 島放在同一個世界的遠方：ISL={cx:0,cz:-1700}（index.html 開頭 WORLD_BOX 旁），islIn(x,z) 判斷是否在島區。島約小鎮一半大（海岸半徑 63–90 m，Rc(角度)）。
- TOWNX 裡的 IS 模組（return TW 前）：九個 64 m 區塊推進 CH（id isl00–isl22，d.isl=1），用現有 terrain()、LPT 樹、主委的 palm 模型、propsScatter；水（海、水潭、小溪）和沉船木板共用一個頂點色 Lambert 材質（跟森林道具同一種著色程式，不加燈）。包了 TW.ground/walk/water/camOK/route（島上 A*，1.5 m 格）。手機樹 150、椰子樹 36；電腦 260／70。
- ISLE（return TW 後）：enter({first})／leave()；第一次「海上起霧了……雷聲很近。……船翻了。」，在沉船灘醒來說「這裡……沒有人。」；第一次孤立（body.isl-solo 藏聊天、跑馬燈、殿、線上名單），每次上島都 presence u:0、不畫別人；島上不放小鎮音樂（bgmHush），改用 WebAudio 海浪聲。HUD「🛶 睡一覺，回小鎮」→ 回釣魚碼頭。
- 碼頭老王 npcSheet 多「🛶 出海」：第一次免費，之後 300 幣（主委不扣）。bag.isl={n:上島次數}。
- 主委工具「夢見島」：第一次上島／再去一次／回碼頭／清空紀錄。
- 小鎮的抓蟲、挖裂縫在島上停（inTown 加 !ISL.on）；地圖邊界提示在島上不跳；換區讀取畫面在島上寫「夢見島」。
- 模擬器：電腦上島約 83 萬三角形、217 次繪製（廟 143 萬、小鎮 70 萬）；來回兩趟貼圖、模型沒有一直漲（325→338→339）。

- 11/25 15:50 主委：第一次上島要做完船才能回來。拿掉「睡一覺，回小鎮」；bag.isl.raft 有了才出現「🛶 划木筏回小鎮」（木筏在 1d 做）。bag.isl.on/at：關掉遊戲再開會回到島上原位置（每 4 秒記位置，20 秒存一次）。主委工具「回碼頭」照樣能強制回去。

## 11/25 17:05 集章：山頂、海邊蓋不了章
- 原因：「📮 蓋章」鈕沒收進動作按鈕欄（#actStack），跟其他「點我：…」鈕疊在同一個位置被蓋住（山頂被「點我：滑翔傘起飛台」蓋、海邊被釣魚等按鈕蓋）。stpChip 加進 actStack 清單。
- 山頂集章桌原本離起飛台 1 m，移到東邊步道旁 (72.8,−204.4)。
- 17:10 主委「放在望遠鏡旁不行嗎」：山頂集章桌改放望遠鏡西邊草地 (59.3,−209.6)。
- 17:12 部署前：夢見島還沒做完（第一次上島回不來），老王「🛶 出海」先只給主委（me.sp）看到；做完再開放。

## 11/25 17:15 部署（main ac87cb0，Cloudflare 建置 success）
集章蓋章鈕不再被蓋住、山頂集章桌移到望遠鏡旁。夢見島程式也在裡面，但老王「出海」只有主委看得到。

## 11/25 19:55 腳踏車、呱呱鈕移到右邊
- 主委：「🚲 騎腳踏車」和青蛙帽「🐸 跳」在畫面正中間，擋到跟 NPC 說話、任務的按鈕。兩個都移到畫面右緣（class side-act：right 12px；腳踏車 bottom 204px、跳 bottom 262px），腳踏車不再排進中間的動作欄。

## 11/25 20:35 主委活動工具（測試頁；worker 有改，要部署 worker）
- 主委工具 →「活動」→「🎉 活動控制台」：釣魚熱門時間（稀有、傳說的魚 fishW ×2）、昆蟲大量出現（可選種類，不選＝隨機；小鎮哪裡都會出、每秒一隻、上限 +6）、挖寶熱門時間（裂縫每 10–20 秒、上限 7）、在主委腳下放昆蟲（1/3/5/10 隻）、放活動地洞（粉紅光；每人一次、不扣鏟子次數、不算每天次數、只抽好東西）、收回放置、結束全部。時間 15/30/60/120 分。
- 伺服器：worker /evt（GET 大家讀；POST 要主委密碼 x-key；存 lobby "evt"；推給每一殿 t:"evt"）。用戶端 EVT／window.MZ_EVT、evtSet（開始時跳通知）、evtPoll 每 90 秒、畫面上方「🎉 活動中」小條。測試頁沒有伺服器時只在本機生效。
- 從島上回小鎮改成在老王的木板碼頭 (28,−129.6) 醒來（原本座標錯）。

## 11/25 21:25 — 全服禮物「只有線上的人」送家具變平安幣 1
- 原因：ws `giftnow` 處理只認 item/acc，其他（x 家具・釣具・大還丹、gacha 扭蛋幣）都被當成 coins，數量變成平安幣。
- 修正：kind 是 item/acc/x/gacha 就照原樣，其他才當平安幣（fa83fc3）。「所有玩家（14 天內）」那條路本來就對。
- 已經用「只有線上」送錯的那一次，玩家拿到的是平安幣，不會自動補家具；要補就再送一次。

## 11/25 21:50 部署（main fb1afb0）— Cloudflare 建置回報 failure
- 主委：「除了夢見島之外都部署」。夢見島本來就只有主委看得到（老王出海鈕 me.sp），沒動。
- push f879d3e、再重跑 fb1afb0，兩次 Workers Builds 都是 failure（GitHub 看不到原因，Chrome 沒登入 Cloudflare）。
- 實測正式站：index.html 是新的（禮物修正、活動條都在），但 GET /evt 回 {cap,counts}＝Lobby 還是舊程式。本機 wrangler 4.40 dry-run、wrangler dev 都正常（/evt 回 {fish,bug,dig,drops}）。
- 等主委看 Cloudflare 建置紀錄的錯誤訊息。活動控制台要等 worker 上去才能全服生效。

## 11/25 22:20 房間內聊天、表情不能用（未部署）
- 原因：房間右上 💬 😊 開的聊天／表情面板 z-index 8，被房間畫面（shx）蓋住，看不到也點不到（訊息其實送得出去）。
- 修正：按 💬 😊 時加 body.sheet-top（面板 z-index 80，跟廚房同一招），離開房間時本來就會拿掉。自己房間、參觀別人家都一樣。模擬器截圖確認面板在房間上面、說話氣泡和表情出現在房間裡的人物頭上。
- 全服送家具：部署前就開著的玩家還跑舊程式（沒有自動換新版），「只有線上的人」仍變平安幣。已請主委改用「所有玩家」補送＋公告請大家重新整理。

## 11/25 23:20 UI 總檢查、翻船過場、女神泉集章桌（未部署）
- 主委：「嚴格查不要有任何 UI 重疊擋住，腳踏車又擋住聊天視窗，電腦版手機版都徹查」。
  - 做了檢查工具 /home/claude/team/qa/ui.py＋run3v.py（MZ_VP 尺寸、MZ_MOB 手機、MZ_PORT）：每個看得到的按鈕檢查中心點是不是自己在最上面、開著的面板上有沒有東西蓋著、浮動按鈕兩兩重疊、超出畫面。跑 390×844 手機、1366×768 電腦：廟裡、聊天／表情／背包、小鎮碼頭、騎車、騎車開聊天、山頂、主委工具、換造型。
  - 找到並修：面板（.sheet）z-index 8 → 12，所有浮動按鈕（腳踏車、呱呱、說話、釣魚、蓋章…都是 9）都在面板下面；提示 toast 9 → 13 仍在面板上。山頂「點我：望遠鏡」和「📮 集章桌」疊在一起：動作欄改成 MutationObserver，晶片一出現就排進欄（ACT_IDS）。參拜列 ▾（actFold）按不到：.actions pointer-events:none，▾ 沒有拿回來 → 加 pointer-events:auto。
  - 修完兩種尺寸全部 0 個問題。
- 翻船過場（capsize，在 ISLE 裡）：主委 5 張圖 public/isl/cs1–5.webp（1280×720，進 img-pack，PACK_DIRS 加 "isl"）。出港 → 起霧（霧層、輕晃、遠雷）→ 雷雨（雨、兩次閃電＋雷聲、搖晃）→ 翻船（三連閃、重雷、大晃）→ 黑 → 島搭好 → 清晨沙灘「……這裡是哪裡？」→ 遊戲「這裡……沒有人。」約 29 秒，右上「跳過 ▸」。聲音全用 WebAudio 雜訊做（浪、雨、雷）。直立手機看整張圖、上下用模糊同一張補。只有第一次出海才播。
- 女神泉集章桌擋在泥土步道上 → STP_XY[5]=[80.5,-259]，步道北邊草地。
- 23:25 主委：西側巷弄其實在東邊、南岸森林提示很多人找不到。小地圖是北上（−z 往上、+x 往右）。STP_HINT[0]「小鎮北邊，過了河上那座拱橋，橋頭就是森林的入口」（拱橋 x≈61.5、z −131～−143）；STP_HINT[8]「讓你變美的地方：理髮廳和美容院那條小巷子裡」；地名西側巷弄→東側巷弄（MSPOT、換造型提示、鎮民台詞）。蓋章紀錄用索引，不受改名影響。

## 11/26 00:40 夢見島生存、小屋加蓋、雜項（未部署；worker 有改）
- 商店裡（body.inshop）主畫面不吃滑鼠：拖曳、滾輪、點地走路都擋（viewLocked）。
- 翻船過場字幕改成約 46 秒、每兩三秒一句。
- 夢見島：湖面用湖岸最低點定高度（PONDY）；天空 shader 加 isl uniform，島上不畫遠山、地平線下是海色；椰子樹（treeModel 名稱含 palm）不自發光、顏色降飽和 ×.5。mainHide 仍在（藏遠方的本島物件，主要是保險）。
- 夢見島生存（ISLE 裡，isl_survive 那段）：S.inv/S.tool/S.b/S.cut/S.hp/S.q。依站的位置出 1–3 顆動作鈕（#islAct）：撿樹枝、砍樹（要石斧，動畫＋木屑＋樹倒下＋樹樁，40 分鐘長回來，TOWNX.isl.setCut/reload 重建區塊）、搖椰子（每棵 4 分鐘）、割椰葉（要貝殼刀）、叉魚（要魚叉，55%）、撿貝殼／石頭（沙灘、水邊）、拔草纖維（草地）、鑽木取火（點 8 下）、烤魚、草屋睡覺（體力滿）。同一格 6 m 五分鐘內三次。「🎒 背包・製作」：東西、工具、火把開關（點光跟著人）、吃椰子 +12／烤魚 +30、10 種配方（繩子、營火、火把、魚叉、工作台、貝殼刀、石錘、石斧、草屋、木筏）。左上島上工具列：目標＋體力。待辦 10 步：椰子→樹枝石頭纖維→營火生火→火把→魚叉烤魚吃→工作台→三樣工具→木頭 10→草屋睡覺→木筏（S.raft，出現划回小鎮）。體力每 2 分鐘 −1。
- 照相館：完成後阿光的畫面直接有「🎞️ 再看一次完成動畫」（原本只在相簿最下面）。
- 主委看魚模型（tmFish）多「▶ 下一隻」「✖ 關掉」（#fvBar）。
- 小屋加蓋：自己的小屋面板「⬆️ 加蓋成兩層樓」，價錢 = 同位置大間差價 + 2,000（約 2 萬），付完馬上完成：TW.lotUp(i) 把 TOWNB 那間 fl=2、重建附近區塊；屋裡用 lotK(i)="M" 10×8；賣掉多退一半加蓋費。worker /house op "up"（HS[l].up），/houses 清單帶 up，每個玩家讀到就把那間畫成兩層樓 → 要部署 worker 才大家看得到（正式站 worker 建置目前失敗中）。
- 島上 UI 總檢查（手機）：工具列原本跟右上「今日」重疊 → 移到左上。

## 11/26 01:10 遊戲時間、地圖座標、跟隨、主委拉人、聊天室（未部署；worker 有改）
- 21:50 那次部署其實成功了：GitHub check 後來變 success，正式站 /evt 已是新程式。
- 遊戲時間：小地圖右上角 #mmClock（MZ_CLOCK：一天 24 分鐘，p=0 是早上 8 點），每 2 秒更新。
- 大地圖左下 #mmXY：你在 (x,z)・游標／手指那點的座標（px/pz 反算）。
- 點玩家（giftTap 改成大家都能點，主委不能點主委）→ peerMenu：🚶 跟隨（每 0.4 s planPath 走到他身邊 1.6 m；自己按方向鍵／搖桿／點地就停；右側「⏹ 停止跟隨」#followChip bottom 320）。主委多 🎁 送禮、🧲 拉過來／✋ 放開。
- 主委拉人：POST /pull（x-key）{to,on,by=主委 mz.id,slot,x,z} → lobby → 各 hall /h1 送給 tag=to 的連線 {t:"pull"}。被拉的人：pullMsg 立刻到主委身後，MZ_PULLTICK（meAv.update 後）每幀跟在主委後方 (slot+1)×1.4 m、高度跟主委（飛也跟），MZ_HOLD 鎖操作；放開就停在原地。放開一個時，後面的人重排 slot。測試頁沒伺服器只會提示。
- 聊天室（RO 風）：主委工具「聊天室・帶人」→ 💬 聊天室：打標題開房／改標題／關房／看紀錄。lobby /croom：GET 目前房間＋最近 150 句；POST op open/close（要 key）、join/leave、say（0.9 秒一句、主委的字標金色）。廣播 hall /hb {t:"croom"}/{t:"crmsg"}。主委頭上有標題牌（textSprite，別人看得到在 av.sp 的人頭上），右側「💬 加入聊天室」#crChip bottom 378。測試頁存在 localStorage mz.croomL。
- UI 總檢查（手機、電腦）新按鈕 0 問題。

## 11/26 14:50 部署（只上五個功能）
- 主委：「先部署這五個 荒島相關先不上」。main 從 fb1afb0 → e8b0b49（Cloudflare Workers Builds success）。
- 做法：從 origin/main 開 deploy5，cherry-pick 6e3ee0c（房間聊天表情）、c8abb1a（UI 總檢查，面板層級 12，新浮動鈕才不會蓋住面板）、47cbc18（時間、座標、跟隨、拉人、聊天室＋worker /croom /pull）。c8abb1a 裡混進的翻船過場 capsize 已剔掉，enter() 還原成 main 的版本。
- 正式站還沒上的：集章提示與女神泉桌（02b4bdd／72be7ae 的桌子部分）、商店禁轉畫面（23dfa67）、夢見島翻船過場與生存、小屋加蓋＋照相館再看一次＋看魚關掉鈕（ba0e4c4，跟島的工具列混在同一批）。
- 下次部署 audio-fix 全部時，main 和 audio-fix 已分岔，直接把 audio-fix 合進 main（內容是 main 的超集，衝突只會在剔掉 capsize 那段，取 audio-fix 版本）。

## 11/26 16:30 拉過來對方沒過來（未部署；worker 有改）
- 主委回報正式站「拉過來對方沒過來」。本機 wrangler dev＋兩個瀏覽器實測：伺服器有送到、對方被傳到主委身後、放開也正常 → 最可能是對方開著部署前的舊網頁（跟送家具變平安幣同一原因）。
- 修改：presence 多 vr（MZ_VER=261126）；主委點玩家時對方 vr 比較舊會出現「⚠️ 他開的還是舊版網頁…請他重新整理」。worker /h1 回傳送到幾個連線、/pull 回 n，0＝離線，主委看到「他已經離線了」。
- 新版自動更新 verWatch()：只在正式站（initCF）啟動，記住 index.html 的 ETag，每 3 分鐘 HEAD 一次，變了就等閒著（沒開面板、沒打字、沒換造型、不在店裡、MZ_HOLD 沒開、沒過場）存檔後重新整理。本機用假 ETag 測過會重新整理。
- 部署時：main 跟 audio-fix 分岔，要把這個 commit cherry-pick 到 main（不要整包 audio-fix，荒島還不上）。

## 11/26 17:30 飛行火車、財神假人（5ef2f6d，未部署；worker 有改）
- 主委：「飛起來的時候他們也能踩著雲…像火車一樣一個接一個…不要他在飛但我看他是在地上跑」。trainStep()：每個人跟前一個人（第一個跟主委）1.4 m，高度跟主委一樣、自己腳下有雲。被拉的人 presence 送 fl＋pl，別人看到他在飛（收端 flyGoal 接受 pl===1）。主委畫面每幀直接把帶著的人排在後面（不等網路）。/pull 多傳 ah（前面那個人的 id），worker 轉送；前面的人不在畫面上時改用 slot 從主委往後數。放開後落地。
- 主委：財神假人穿牆、走同一條路、搶同一包、太快、走一起、「不要那麼多 三、四個就好」。hbFakes 改 3～4 個，從四周不同方向、不同時間進場，速度 1.9～3；hbGo 用 planPath 走路；每人選不同的紅包（前三近隨機），玩家 4.5 m 內的紅包不碰；會先看 1～5 秒、會漏接（說「差一點！」）；最多 1 包（25% 2 包）。模擬 28 秒：4 人 0 次在牆裡、30 包拿走 5 包。

## 11/26 23:10 家具疊起來、隱藏玩家看得到聊天（未部署；worker 沒改）
- 主委：「有人家具隔天一直疊起來」。原因：lfLotPeek（樣品屋）、lfLotVisit（參觀）先呼叫 ROOMX.size(別人房子大小) 才 open()；size() 當下 RM.visit 還沒設，ST() 是自己的 bag.room → 自己的家具被 clampIt 擠進別人房間的牆內並存檔（兩層樓 10×8 的人看一次小屋樣品屋就全擠到 6×5 的邊上）。模擬器重現確認。修：size() 只設大小；open() 只在顯示的房間是「參觀的那間」或「自己現在住的家（LIFE.homeLot()===RM.lot）」時才 clampIt。修後看樣品屋、參觀小屋，自己的家具座標不變。已經被擠的家具不會自動回原位，要玩家自己擺。
- 主委：「隱藏玩家 不要連聊天內容一起隱藏了」。對話泡泡掛在人物身上，人藏起來泡泡也不見。bubbleOut()：被 👁 隱藏（_ohid）時把泡泡移到場景上、放在原位置浮著，顯示回來再掛回身上；在房子裡、另一區照舊不顯示。泡泡到期、dispose 都從實際的 parent 拿掉，不會殘留。聊天面板的紀錄本來就有。

## 11/26 23:40 美食廣場旁六間兩層樓（未部署；worker 不用改）
- 主委回 11/18 的待決定：「六間 兩層樓」。TOWNB 在 hS2 後面加 row hN3（z −105，面南）、hS3（z −111，面北），各三間固定的兩層樓（a=67/73.8/80.6，寬 5.8、深 6.2、fl 2 → M 房 10×8），新 chunk laneE2（c 77,−108）蓋延伸的巷子 66→86.4（end1 移過來）、兩盞路燈、兩側磁磚地。laneE 的巷子拿掉 end1。
- 新房子是 lot 57–62（住宅巷 18–23 號），價錢 27,000–32,000；因為加在所有 row 最後面，原本 0–56 號的號碼、位置、價錢模擬器比對完全一樣（伺服器上屋主是用號碼存的）。worker /house buy 上限 80、presence hm 上限 80，不用改。

## 11/27 01:15 部署（main e8b0b49 → ab74f0e，Cloudflare 建置 success，worker 一起上）
- 主委：「佈署」。從 origin/main 開 deploy6，cherry-pick d8c5200（拉人回報、舊版提醒、新版自動更新）、5ef2f6d（飛行火車、財神假人 3～4 個）、baa4105（家具疊起來、隱藏玩家看得到聊天）、38b437d（六間兩層樓）。四個都沒衝突。
- 部署前檢查：沒有夢見島程式；模擬器比對 0–56 號房子跟正式站完全一樣、總數 63；手機 UI 17 個畫面 0 問題；財神假人 0 次在牆裡。
- 正式站仍沒上：集章提示與女神泉桌、商店禁轉畫面、夢見島（翻船過場、生存）、小屋加蓋、照相館再看一次、看魚關掉鈕。main 跟 audio-fix 仍分岔。
- 這次起正式站有新版自動更新；但部署前就開著的玩家（舊網頁沒有這功能）還要手動重新整理一次。

## 11/27 02:40 夢見島生存 v2（ca84c75，未部署；worker 沒改）
- 主委：「收集東西互動體驗很差 動作也沒做出來 感覺只是按了 過幾秒有獲得物品 為什麼一開始能收集樹枝 那斧頭作用是啥 槌子要幹嘛…魚叉…很不符合邏輯」「請參考生存遊戲」。照 Stranded Deep / The Forest / Don't Starve / Raft 重做 ISLE 生存段（IT/TOOLS/REC/Q 之後到 enter 之前整段換掉）。
- 地上撿拾物：pkList() 固定清單（沉船旁先放幾個；樹下枯枝、椰子樹下落椰子、沙灘貝殼、草地石頭草叢），每種一個 InstancedMesh（PKG），S.pk 記撿走時間、會重生；動態掉落 S.gd（木頭、石片、搖下的椰子，30 分鐘消失）。走近出「✋ 撿起…」、腳下光圈；點地上的東西會走過去撿（window.MZ_ISLTAP，在 onTap 裡 hbTap 之後）。蹲下撿、東西飛進手裡。
- 資源點：樹 HP 4+2×大小，一下一下砍（石斧，有耐久），倒下 fall() 後散成 3 段木頭＋2 枯枝；大岩石 IS.ROCKS（新加，沉船旁 2 塊＋全島，有碰撞），石錘敲 4 下掉 2 石片＋1 石頭，10 分鐘後才能再敲；椰子樹搖 3 下椰子掉下來滾到地上（5 分鐘冷卻）；椰葉要石刀。
- 工具鏈：石錘（手做）→ 石片 → 石刀、木矛（手做）；工作台 → 石斧、簡易釣竿。DUR 耐久（錘 40、刀 30、斧 30、矛 15），用完會壞。工具做好拿在右手（hold()）。
- 飽足／水分（舊存檔 hp 轉換、S.v2）：椰子要石頭或石錘敲開（水 +25、飽 +8、留空椰殼）；空椰殼到水潭／小溪裝水 → 營火煮開才安全；生水 50%、生魚 70% 肚子痛 3 分鐘（消耗加快）；海水不能喝。
- 營火：擺位置、敲 3 下、鑽木取火連點小遊戲（每下 +8、每 0.1 秒 −1.2）；燒 5 分鐘、添柴 +2 分（最多 10 分），熄了要再生（要一根枯枝）。火把燒 8 分鐘。天黑（LIFE.slot()===3）沒火把或不在營火旁不能砍、敲、刺、割。
- 蓋東西：placeStart 半透明預覽跟著人走（綠＝可以、紅＝不行；木筏要沙灘、草屋要工作台 14 m 內），「🔨 蓋在這裡」扣材料後一下一下敲（火 3、台 5、屋 8、筏 10，台屋筏要石錘、會磨損）。
- 釣魚：木矛刺魚小遊戲（水面俯視圓、魚影、中間圈圈按「刺！」，撲空魚嚇跑、三次就散）；第一次上島（S.n≤1 且沒做釣竿）window.MZ_ISLNOFISH 藏小鎮的「🎣 釣魚」；做了簡易釣竿 rodFor/baitFor 在島上給 ISLROD/ISLBAIT（貝肉，不扣釣餌）。
- 修到的舊問題：work() 動作用真實時間（模擬器／慢手機上「打中」那一下以前會被跳過）；fishTick 每幀把 MZ_HOLD 蓋掉 → 加 MZ_ISLBUSY；#islAct 有 inline display:flex，hidden 屬性根本藏不起來 → CSS #islAct[hidden]；小遊戲時 body.isl-mini 把其他按鈕藏起來。
- 測過：模擬器從撿東西→敲椰子→繩子石錘→敲石片→營火鑽木→石刀木矛→刺魚畫面→剖魚烤魚→裝水煮水→工作台→石斧砍樹倒成木頭→草屋→木筏都跑通；島上 UI 手機、電腦 6 個畫面 0 重疊。待辦 Q 12 步。

## 11/27 17:30 刺魚魚影修正（未部署）
- 主委：「魚影一直不進中間圈圈 叉不了 還有魚為什麼是橫著游」。原因：spearGame 的魚繞中心固定距離（40–130，圈只有 34）轉圈，幾乎進不去；畫的角度差 90 度。改成每條魚游向一個又一個目的地（pickWP：一半在圈內 26 以內、一半在外圈），到了 45% 會停 0.6–2 秒，轉向平滑，頭朝前進方向（rotate(h+π/2)），尾巴擺動；撲空時往外逃。刺中範圍 R+10×魚大小。box._f 給模擬器讀魚的位置。
- 模擬器：50 次取樣 29–36 次有魚在圈裡或旁邊；等魚進圈按「刺！」刺到一條。

## 11/27 18:10 夢見島卡頓、砍樹閃白（未部署；只有島上程式）
- 主委：「我之前玩電腦完全不會卡 現在好卡 … 砍樹畫面會閃白色 加上卡頓 做完東西也會卡頓」。模擬器量著色器程式數（renderer.info.programs）找原因：
  1. 樹倒下時 `I().reload()` 把整塊 64 m 島地丟掉重建；電腦版 load() 會 renderer.compile 整個場景、新地塊藏 450 ms 再顯示 → 地面消失＝閃白，加上重新準備著色器＝卡。改成 IS.fell(u,v,s)：RTREE.build 每個 InstancedMesh 記住每棵樹的 xz（userData.xz），只把那棵的樹幹、樹冠縮成 0，放一個樹樁（Lambert）。不再 reload。
  2. 每敲一下的木屑用新的 MeshStandardMaterial、0.9 秒後 dispose → 那種著色器最後一個用的人沒了，下一下又重新準備（每敲一下 programs +1）。改成每個顏色一個共用 Lambert／Basic 材質（MAT），幾何也共用，不丟；落下的椰子、飛起來的撿拾物同樣；手上的工具每種做一次重複用（TG）；建物、擺位置的影子只丟幾何。倒下的樹改 Lambert。
  3. 營火、火把的 PointLight 是點著時才加、熄了拿掉 → 燈數改變＝畫面上所有著色器重準備（做火把、生火、火熄時大卡）。改成 lightsUp()：上島就把兩盞燈放好（火的燈在場景、火把的燈在自己身上），沒燒時 intensity 0；離島時拿掉。電腦版 warm()：上島過場時把這些材質、工具先 compile 一次（手機不做，同 load() 的規則）。
- 結果（模擬器，電腦、手機都跑）：砍 7 下到樹倒、做石刀、做火把，著色器程式數完全不變；reload 0 次；燈數固定 7p3s；被砍的樹的 instance 矩陣縮成 1e-12，樹樁出現。zhcheck OK。
- 靜態畫面本身沒有比 v2 之前重（同一個地點比較，三角形還少一些），卡的感覺是這些瞬間的停頓。

## 11/27 20:05 部署 2345（main ab74f0e → f88c79c，Cloudflare 建置 success，worker 一起上）
- 主委：「部屬2345」。從 origin/main 開 deploy7，cherry-pick 02b4bdd（集章提示照小地圖方位、東側巷弄）、23dfa67（商店裡滑鼠不轉畫面；同 commit 的島上遠景/湖面/椰子樹一起進來，島只有主委看得到；翻船過場 capsize 衝突那段丟掉）、ba0e4c4（小屋加蓋＋worker op up、照相館再看一次結局、看魚關掉鈕、椰子樹不發光；島上工具列那段丟掉）。女神泉集章桌（80.5,−259）早就在 main。
- 模擬器開機：TOWNX.lotUp、HANDLERS.lfLotUp、viewLocked 都在，0 錯誤。
- 正式站仍沒上：夢見島翻船過場、生存 v1/v2、刺魚、島上卡頓修正。
- 主委問聊天室在哪：11/26 14:50 就上了，在 主委工具 → 🧪 測試模式 →「聊天室・帶人」→ 💬 聊天室（開房、關房、看紀錄）；開了以後玩家右邊才出現「💬 加入聊天室」。
- (20:12 玩家「手機平板不小心點兩下畫面就放大 變不回來」) html{touch-action:manipulation}（全頁不再雙擊放大）、viewport 加 user-scalable=no、擋 gesturestart；萬一還是放大（visualViewport.scale>1.02），改一下 viewport meta 讓它彈回 1。未部署。
- (20:08 主委「電腦變很卡」) 模擬器 1 分鐘只畫 6 幀，量不到；新版自動更新只用 HEAD，不是原因。請主委貼電腦上最近的「卡住」紀錄（斷線紀錄裡有分段時間）。
- (20:15 主委貼閃退紀錄) 電腦卡 13–27 秒的紀錄都是「新著色程式 40–107」＋卡在「畫／其他玩家／小鎮」。模擬器實驗：場景多一盞 SpotLight → 71 個著色程式全部重準備（Standard×42 Basic×18…），跟紀錄同一個量級＝燈的數量一變，所有材質重編。找到會變的：歌仔戲台 3 盞、布袋戲台 2 盞聚光燈（戲開演才 build 加進來、戲停 root.visible=false 又少掉）。修：STAGE_PH 開場先放 5 盞暗的聚光燈，戲台做燈時拿掉一盞換上（數量不變），燈放在 scene 不跟 root 藏，戲停把亮度設 0；手機和省電（STAGE_LIT=false）完全不做舞台聚光燈也不放替身。模擬器 opSet 開關前後燈數都 P5S8D1H1。
- 卡住紀錄加診斷：新著色程式 ≥8 時多寫「新程式 Standard×42…・差 -22:3→4（新舊程式 cacheKey 不同處）・燈 P5S4D1H1影0霧・燈變（最近 4 次燈數變化時間）」。worker /crash msg 上限 160→420。都要部署。
- (21:05 主委「部署」) main f88c79c → 33987ff（deploy8：ae60964 雙擊放大、8fd5aae 舞台聚光燈＋卡住診斷＋worker msg 420），Cloudflare success。模擬器開關歌仔戲燈數不變。
- (21:08 主委「我在（103.0, -92.8） 把這一塊未開發地圖蓋滿住宅 一二樓都有」) 那塊是 brook chunk 的「密林」（x 86.5–135、z −120～−43.5，走不進去）。改成「天后東村」：valleyH 在這塊回 0（平地）、NT.walkOpen 在 x 86.8–133.6、z −118.2～−45.6 可以走（房子靠 bfoot 擋）；brook build 換成平地＋三條巷（住宅巷延伸 z −108、老街延伸 z −77、新巷 z −58，都到 x 133 收尾）＋大道 x 110–116、路燈、兩塊小公園（樹、長椅）、草；laneE2、oldE2 的 street 拿掉 end1 讓路接過去。TOWNB 在最後加 12 個 row（eA/eAs/eB/eBs/eC/eCs 各分西段 88.6–109.6、東段 116.6–133，固定位置 88.8/95.6/102.4/116.8/123.6），共 30 間，一層、兩層混（約 1/3 兩層＝M 大間）→ lots 63–92「天后東村 N 號」；原本 0–62 號不變。房子上限 80→200（worker /house buy、presence hm）。模擬器俯視、斜視截圖確認，30 間、大道上沒房子、走得到。要部署（worker）。小地圖是主委畫的路，這區還沒畫。
- (21:49 主委「部署」) main 33987ff → 09fc390（deploy9：0e3379e 天后東村＋worker 房子上限 200）。模擬器：93 間、天后東村 1–30 號、走得到、0 錯誤。
- (22:39 主委「還是很卡」＋閃退紀錄) 新診斷有用了：電腦 22 秒、新程式 40 的那幾筆都寫「差 -23:5→7 / 7→9」＝點光源數量變了（P5→P7→P9，一次 +2），舞台燈不是唯一原因；來源在模擬器重現不出來。做法改成通用的：LK「燈數守門」——renderer.render/compile 畫主場景前都先 lightKeep()：記得場景裡每一盞點光源/聚光燈（Object3D.add 攔截＋第一次整個掃一遍），算看得到的有幾盞，不夠預算就補暗的替身燈、多了就拿掉替身；預算開場＝當下＋電腦 4 點 1 聚、手機 2 點 0 聚，只會變大。模擬器：加兩盞點光源 133 個新程式 → 7 個；藏起來 1 個；開歌仔戲 1 個。卡住紀錄多「預留 P9S9」和「燈:」看得到的燈（顏色＜上層）。
- (22:38 玩家「手機登一次，電腦一直顯示已經在另一個裝置登入」) 新版自動更新會讓開在背景的手機自己重新整理→重新拿走角色。改成畫面看不到（document.hidden）或這台已經停止存檔（SAVE.dead）時不自動更新。
- (22:41 主委「(86.0,-108.4) 有隱形的牆壁」) 天后東村可走範圍從 x 86.8 放寬到 85.4（住宅巷接過來那段 86–86.8 原本被當密林）。
- (22:38 「挖到特別一點的東西就會跳掉」) 模擬器挖家具、頭飾、藍寶石、恐龍蛋、錢都正常、沒錯誤；加了 LIFE.digTest(id) 測試用。等主委問是哪一種、哪台手機。
- (23:28 主委「部署」) main 09fc390 → 272f6fd（deploy10：3095c02 燈數守門、背景頁不自動更新、天后東村入口）。模擬器：(86,-108.4) 可走、燈數 P9S9、0 錯誤。
- (00:43 主委「A 機率25% 另外修正一下住宅區的路 請連貫起來」) 中藥對對碰：贏了拿大還丹時另外 25% 多一包藥材包（滿 100 顆後照舊錢或藥材包各半）。天后東村：大道改一整條 z −118～−46（兩端收尾），三條巷各切成大道兩側兩段，XSTREETS 加 6 段讓大道人行道在路口打開；俯視截圖確認十字路口接起來。
- (00:49 主委 夢見島清單) ① 島上自己的時間：bag.isl.tod（跟本島一樣 24 分一天、自己的鐘），在島上 window.MZ_TOD=島的時間，離開還原；② 草屋：「🛖 進草屋」→ 走進去 → 草屋裡面板「😴 睡覺／🚪 出去」，睡醒 tod=.95（早上）；③ 小溪沒水：溪的水面是朝下的（從上面看不到）→ 雙面材質，截圖確認看得到；④ 蓋東西：擺位置時點地上就把半透明預覽放到那裡（PL.fix，方向固定），↻ 轉、選好就蓋；⑤ 營火：火焰、火星、煙柱改粒子（每幀，煙不受霧影響、飄到十幾公尺高，遠遠看得到），原本的錐體拿掉；⑥ 岩石：改用森林的有紋路石頭（mossRock，不長苔），敲破後消失、不擋路，30 分鐘後回來。截圖確認火、溪、石頭。卡：燈數守門已在正式站（deploy10）。未部署。
- (01:45 主委「除了夢見島 其他部屬」) main 272f6fd → d15840a（deploy11：藥材包 25%、天后東村路口）。夢見島 b8765b9 沒上。
- (11/29 12:48 主委貼閃退紀錄) 燈數已經固定（預留 P9S9）。剩下兩大類：① 電腦「其他玩家」13–23 秒、新程式 60、差 -71:3001→3000（輸出色彩空間：畫到 render target 時是 Linear，螢幕是 sRGB → 每個材質多一份）→ 濕地板 cube、廟前湖倒影 LAKE.rt、禪院／旅館 cube 的 render target 都設 sRGBEncoding。② 手機電腦「生活・NPC」2–17 秒：鎮民找路 tpath 的 A* 每步線性掃整個 open list（O(n²)），天后東村讓格子變大更慢 → 改二元堆積、上限 24000 步、陣列重用、平滑只往前看 48 格。模擬器（慢 CPU）：同樣路線 245→38、691→111、770→127、到不了的 358→4 ms。③ 11/29 12:16 err「reading 'face'」：nearChip 的 nearKey 不在 stations 裡 → 加判斷。

## 11/29 下午（audio-fix，測試頁）
- 扭蛋幣上限 255→999（GACHA_MAX，含主委贈送一次 999、worker gift 999）；房內家具 MAXIT 24→50（隨機擺放仍 24，舊代碼格式：數量 ≥31 時多 5 位元）。
- 「精力」全部改「體力」（119 處）。主委在查玩家「現在身上」可輸入加/減體力上限 → /lookup/enmax 改伺服器存檔 bag.lf.enX（無上限），enMax=100+min(100,dht)+enX；玩家開著的遊戲會重新載入。
- 床：bedInfo 多找床頭真正的位置 zh（模型比方框短的床），躺的位置 = 床頭 + .86（原 -L/2+.73）。模擬器 17 張床截圖檢查，頭都在床內（香蕉床頭靠在彎起來的地方）。
- 卡頓總檢查（tools: work/runsweep.py + t/jwrap.js 記錄每格 JS 時間、每個動作新增的 shader）：
  - lanternPools 每次 0.37 s（四次）→ 燈沒變就不重算，地板高度記住。
  - 花窗後面的牆在開場準備之後才換 shader，第一次看到時一次 7 個 → 換完馬上排 warmUp。
  - 剩下：傍晚、白天各會新增 1–2 個 shader（新出現的東西），進自己房間 15 個（有載入時間，先不處理）。遊戲本身 JS 沒有重的地方（模擬器 98% 時間在畫圖）。

## deploy13 (11/29 20:5x) → main 50b9d05
從 origin/main 起，cherry-pick 0849b2d f89e914（deploy12 內容）+ 2cfd3f5 b8387fa b24ba2b c0121ef，HANDOFF 用 main 的。夢見島（b8765b9）沒上。Workers Builds 成功。

## 11/29 晚（audio-fix，測試頁）
- 「贊助者」稱號：XTITLES 51（金色 #ffc531），ttlOwn 看 bag.lf.spn。主委查玩家「現在身上」→ 頒／收回 → worker /lookup/sponsor（頒了直接戴上 ttlX=51）。
- 夜行昆蟲：bugSpawn 把 L.slot()===0（清晨）當晚上，螢火蟲、獨角仙等只在清晨 2.5 分鐘出現；改成夜晚(3)＋清晨(0)。螢火蟲發光同。
- 溪谷（valley）昆蟲區現在就是天后東村範圍。
- 音樂卡在前面一小段一直重播：看門狗每 7 秒 load() 後馬上設 currentTime 會失效→從頭播；改成只在真的載入失敗才重載，並等 loadedmetadata 再回到原位置；小推 +.05 只在 readyState>=3。
- 點山頂營火直線衝上山：tpath guard 24000 太少（deploy12 改的），找不到就走直線；改成整張圖都可以找（N）。模擬：從小鎮、天后東村、廟前、森林走到營火都有 29–56 個轉折點，約 110 ms。

## deploy14 (11/29 22:5x) → main c1dcf0e：829fbad + e2302ec，HANDOFF 用 main 的，夢見島沒上。
- 線上玩家每列多「🏅 贊助」：先看他的體力／上限（/lookup/enmax add:0 偷看），可加體力上限、頒／收回贊助者稱號；worker 兩個端點都接受 pid（I:pid → uid）。

## deploy15 (11/29 23:1x) → main 1efb189：6f384b6。
- 線上玩家「🏅 贊助」找不到玩家：worker ownerOfPid() 找不到 I:pid 時翻 P: 找 P.id 並補寫；錯誤訊息分清楚（密碼不對／找不到 ID／沒存檔／連不上）。
- 贊助者稱號金色微光（textSprite preGlow）。
- 昆蟲／魚找不到：螃蟹、寄居蟹在小鎮東邊河灘 x137–150（不是廟前海邊，廟前沒有昆蟲系統）；溪谷昆蟲在天后東村；溪谷魚只剩女神谷山上溪流（村裡的溪被鋪平）。圖鑑文字改成這些地點。
- 11/30 凌晨：東村小溪 VB（天后東村東邊，北端起往南再往東流進東邊大河），eastH 挖溪床、vbMesh 水面、z -58/-77 兩座木板橋（inVBB 可走、TW.ground 拱高），TW.water→b 魚；NT.walkOpen 村子東緣放寬到 134.6（原本 133.6–134.5 隱形牆）。
- 昆蟲：懸停型（螢火蟲、蜜蜂、熊蜂、紅蜻蜓、豆娘）出生時位置在地圖中心→距離>45m 立刻被收走，所以從來沒人看過；改成出生就在定點。地點只要求不是水（飛的不必在步道上；地上的仍要可走）。螢火蟲只在森林、權重×4。螃蟹寄居蟹改到廟前沙灘（bugWalk/bugSand、FRONT.h 高度、bugTick 在沙灘也開）。溪谷昆蟲改到東村小溪邊。圖鑑：東村小溪、廟前沙灘；魚 b＝東村小溪、女神谷溪流。BG2.why 測試用。

## deploy16 (11/30 10:5x) → main e682ce9：fedc67e + 740b021。
- 報紙：paper-gen top()／紀錄／土地公 500 排除主委（天后宮主委、主委99），人物新聞不再都是主委；每份報紙保留 1 則小鎮／森林、2 則趣聞神蹟（townFun/forestFun 加進 FRESH，標籤一致）。今天已出的報紙存著，要主委按「換報紙內容」或等明天。

## 11/30 工作室：夢見島企劃（tools/team/isl/plan.md＋review-code.md＋review-qa.md）、拍照任務美術清單（tools/team/quests-photo.md：靈異照片 10 張 G1–G10＋G0/G11/G12、奇奇怪怪世界 24 張 W1–W24）。企劃本 artifact 74ff82c6。
- 11/30 下午 靈異照片任務（LIFE 裡 GHS／GH()／ghqTick／ghPre／ghGot；bag.lf.gh {st,got,done}）：照相館阿光開場（有相機才觸發）→ st1 晚上 10 個點有停在空中的東西（ghMarker），相機對準按快門時把阿飄（public/ghq/g1..10.png，沒有就用 ghostpet 模型放大半透明）放進場景拍一格再拿掉 → 十張回阿光 st2 → 收驚阿嬤 st3 → 地藏王「👻 白影的照片」→ 有小幽靈就團圓、給 ghosthead（頭飾，ghostpet 放大取代整顆頭）＋1000；沒有就請你先拼完。拼圖每完成一段多一句小幽靈心聲 DZ_HEART。相機在相簿完成後若任務進行中仍保留。模擬器：拍到觀音噴泉、天公爐兩張；頭飾截圖確認。
- 阿飄可擺姿勢（ghPosed：ghostpet 解量化後把兩邊手臂 |x|>.29、y .3–.6 繞肩膀 (±.31,.45) 舉起/往前並拉長；比 YA 是兩根手指），主委「🛠 擺阿飄 N」面板：左右前後高低、轉向前傾側傾、大小、兩手舉/往前、比 YA、換姿勢（7 種）、儲存 → worker /ghq（lobby）存 {i:cfg}，玩家任務開始時讀。PNG 不再用。
- 阿飄嘴巴上色（半球深色嘴＋粉紅舌頭）。
- 房間多張地毯：V.r 是正在調的那張，其他在 V.ru（最多 8 張），rugExtras 畫，「＋ 再放一張／⇄ 換一張調整／🗑 拿掉這張」。
- 扭蛋幣被打回 255：舊版頁面（11/29 前）每贏一次就 min(255)。新版存檔帶 v:2；worker /save 收到沒有 v 的存檔時，原本 >255 的扭蛋幣不會被降到 ≤255。

## deploy17 (11/30 20:5x) → main：5bf3045 ba1a6c8 8794a9e cfbe2cb 37ea648 c258a81 239de58 f1a153c 4f3dff6（bf6478d 島上工具沒上）。

## deploy18 (11/30 21:1x)：3c63316 靈異照片藏起來（/ghq 第 40 格 v=1 才開放；主委永遠看得到）。

## 12/1 night (test v218)
- 貓咪溫泉毛巾: Head_1 is the neck, so the towel now sits on the top of the head (catHeadTop: middle of the highest head vertices, in the bone's frame).
- 阿飄任務漂浮物件 = the chair's models: public/ghprops.glb (split from the chair's Tripo pack: duck, boat, icecream, ghost, snow, bubble, star=telescope; each centred, base at y 0). ghPropSwap swaps the drawn markers once it loads (after ghostpet; on the test page it rides in ghostpet(-lite)-model.js). The pack ghost's yellow smudge on its left hand painted out. lqPri 0. Not yet seen in the sim (model queue too slow) — check on the test page.

## 12/1 深夜 冬天版 (主委：自動允許，先做冬天聖誕小鎮；只上測試頁)
- WINTER (top of the game script): when on, MeshStandard/Physical/Lambert/Phong are subclassed so every material gets snow in its shader (onBeforeCompile/customProgramCacheKey wrapped with snapshots — code that chains the old hook works; inject is idempotent). Snow = up-facing AND open to the sky (SNOWC: top-down ortho depth picture 96 m round the player, every 6 s / 14 m, DoubleSide depth material; not taken indoors), plus green things whiten (grass, leaves). Transparent (opacity<.95) materials skipped (water, glass). m.userData.noSnow=1 turns it off per material.
- Falling snow: snowPts (Points) like the rain; in winter the rain lines, wet sheen, thunder and rain sound are off; fog a little cooler.
- Switch: 設定 → ❄️ 冬天雪景 自動/開/關 (localStorage mz.winter; auto = Dec–Feb). Off = nothing patched.
- Verified in a small standalone scene (work/snowt): roof white, floor under the roof dry, paving white, tree white, water untouched, pillars red. The full game sim can't run on this machine now (2 cores; even the old build doesn't render in time) — check on the test page.
- 聖誕小鎮 (XMAS, after solHit): public/xmas.glb = the chair's 7 packs split into 42 named nodes (tools/xmas/build_xmas.py; float positions — r128's Box3 reads raw attribute values). xmPlan places: big tree 8.6 m in 美食廣場 (47.2,-93.4) with gifts, figures, stockings on the stalls, things on counters, cocoa on tables (tables moved: XMAS_TABLES); nutcrackers at the town gate; wreath+poinsettia+candy cane at every shop door (from TOWNB); snow park in 西公園 (east park has the greenhouses). xmLights: strings from the tree top to the backs of the buildings round the court + lamp posts, zigzags across 老街, a garland of bulbs wound round the tree (radius from the model's own silhouette); bulbs twinkle (instanceColor), brighter at night. Instanced per kind per 40 m square; SOLS.xmas collisions. Materials snowTop (snow only on top, no green whitening). On the test page xmas rides in mazu(-lite)-model.js; xmStart waits for GLB_XMAS.
- Verified in a standalone harness (work/snowt/xt.html: real TOWNB + boxes for buildings): plaza day/night, 老街, gate, park.
- 12/1 02:35 主委「不夠白 草地還綠綠的 也沒看到聖誕樹 屋頂也沒有很白 磁磚還是磁磚」: (1) the snow-cover capture saw the sky dome (a back-faced ShaderMaterial sphere) over everything, so nothing counted as open — capture now hides ShaderMaterial / BackSide / depthWrite:false meshes; (2) snow is stronger: up-facing from 0.16 (steep roofs too), full white, matte, the tiles' normal-map grooves smoothed away; green turns white 85–100%; (3) the Christmas town never started: XMAS lives inside the town code and wxTick could not see it — now window.__xm. Seen in the game sim (small 720×420 window runs on this 2-core machine: runcon_sm.py): white courtyard, white town, the big tree with its gifts and figures in 美食廣場.
- 12/1 10:51–10:55 主委 round 2 (test v222): snow one flat white everywhere it lies (no tile pattern: map, bump/normal map smoothed, matte; grass the same white); edges soft (5 looks at the cover map, .42 m apart); cover only from roofs over rooms — trees, leaf cards, instanced and small things (<2.6 m) don't keep snow off; snow patch split: world position before a material's own patch (leaf sway replaces project_vertex), colour after it (wet sheen etc. paint at the same place); leaf cards (ALPHATEST) and RTREE crowns (snowAll) all white except pink; no snow below y −.47 (river/sea beds under see-through water looked like a pale broken river). Statue: unlit baked material, so snow baked per vertex (snowK attribute, faces up) — not yet seen in the sim. Footprints in the snow (SNFT, 420 newest; the old FOOT is the paw-print accessory). More Christmas: hangings on every street wall corner, a minitree by every third building, warm lights on one tree in three in town and forest (from RTREE crowns via window.__xmQ, OctahedronGeometry, up to 5000), all bulbs brighter. Telescope: chair's winter picture (view/telescope-winter.webp, packed) in winter; the summit telescope is the ghprops "star" model.
- The "second river" from the summit is the 西山 stream (SPATH, since 11/17); it looked pale because the snow under the see-through water showed through. Asked the chair whether to keep it.
- 12/1 11:26–11:32 主委 round 3 (test v223): cover only deep under a roof (open if any of 9 looks within 2.4 m sees sky); footprints lit (Lambert, noSnow, darker than snow) and gone after 5 s; town tiles' emissiveMap glow off under snow (tileLike Phong); hangings and minitrees on shops only; lights are glowing points now (xmGlow: ShaderMaterial points, each pulsing on its own, halo stronger at night) — the strings, the big trees' garlands, and every tree's crown (all but sakura, 34 a crown) in town and forest; zigzag strings across every street between facing rows; second big tree on the summit (MT.cx−.8, MT.cz−5, 6 m); a glowing turning star on both big trees; summit telescope: only the ghprops model, tube turned to the town; wind petals are snow in winter and neither they nor the falling snow show when you are indoors; newspaper: winter weather stories (snowstorm/snowday/snowwind/snowcalm), December 聖誕 stories, winter weather names (小雪…暴風雪), no rain busker story in winter. ROAD.z1 12.6 → 58.4: the road past the 服飾店 goes on to the beach road; sakura kept off it (free()).
- 12/1 12:56 主委 (test v224): indoors no snow at all — the capture also builds the game's indoor map (wxOutdoor per .75 m cell, a DataTexture uSnowIn); indoors only the very top (the roof) takes snow, no green whitening either. The ALPHATEST rule is gone (it whitened the 禪堂 scrolls); leaf cards are marked snowAll in mkLeaf. Air wall by the 服飾店: walkable() / frontWalk() let you along x 25.8–36.9 from z 11.5 to the beach. Telescope turned by the model's own lens axis (+.72,+.69) to the town (−.19,+.98). Snow drifts: soft noise in the normals (standard/phong) or shading (lambert) where the snow lies flat; heaps of snow (xmMounds) at the building corners, the court balustrade, the food court edges. Christmas music: xmassong.mp3 (the chair's two songs, concatenated, 80 kbps) is the "out" track in winter (packed in img-pack on the test page). West stream question sent to the chair with a map.
- 12/1 13:45 主委「城鎮往森林的橋的河 他本來是草地 但某些角度他會破圖變成河 遠一點也會變成河」: the town river's water sheet ran 9 m under the grass on both banks (mirrorPlane's default for E-W rivers); wherever that grass was not drawn (a far district not built yet, the lawn's hole) the water showed as a second river beside the first. Default now 1.2 m for E-W sheets; the 西山 stream mouth on riverW has its own small sheet. N-S sheets unchanged. Test v225.
- 12/1 14:45–14:49 (test v226): plan doc answered and updated (winter fish/bugs/dig lists, huskies sled, no 報佳音, no skates, async gift box, meteors without the telescope, 雜貨店). Skates taken out of the park. 聖誕老公公裝 = style 28 (STYLEX k 10, reward-only): red coat, white fur front/hem/collar/cuffs, black belt gold buckle, red trousers, black boots with fur; test panel 🎄 聖誕（測試）: try it on, go to the two big trees. Lawn: no longer drawn under the new road (x 25.8–37.3) or under the 禪房 (x 36.6–61.6, z −40.6…−14.4) — it showed through from afar like the river. Sakura closer to the road (free() margin ×0.3).

## 12/1 batch: sled dogs fixed, winter dig items, winter night sky
- Sled: huskies were invisible — `S.t` was undefined so the head rotation became NaN and the whole skinned dog vanished. Fixed (`t:0`).
- Sled glide: lands on the nearest walkable spot within 6 m (mountain slopes aren't walkable, only the path).
- People don't get a snow cap: avNoSnow marks avatar materials noSnow (also rechecked every 4 s for late-loading hats).
- 12 winter dig items (chair's pictures, public/dig/w_*.webp), tag "winter", only dug up when WINTER.on.
- Winter night sky: 3× stars, a few big twinkling ones, faint milky band, green→violet aurora low in the −z sky.
- Plan doc: 枯葉蝶 → 雪跳蟲; the ice-fishing stocking is a ~3% catch, not the first catch.

## 12/1 16:00 batch: sled feedback, night sky v2, forest music
- Sled speed = the bike's (was 1.5×). Huskies gallop (phase 19/s, bigger swing, body bob).
- On the sled: no human footprints; two runner lines + husky paw prints (snPool/snPut/sledPrints, fade like footprints).
- Glide rewritten: free flight (sledFly) at 9.5 m/s, 1:3 descent, steer by stick/keys (MZ_GLIDE.dir) or tapping the ground (walkTo → MZ_GLIDE.tap), 100°/s turn, bank.
  Still-downhill ground → slides along the slope; first 1.2 s always slides. Lands only on walkable, dry (above RIVER_Y+.15), open (walkable 1.2 m on 4 sides) ground; otherwise nearest such within 8 m, else the last such spot flown over.
- Camera: MZ_CAMSNAP while on the sled → focus and camera follow tightly (player stays centred).
- Night sky: normal star count, steady with varied brightness; 1 in ~3000 twinkle irregularly; Milky Way glow + dust + dense faint stars; aurora kept.
- Forest music → Christmas songs in winter.
- L.sledStep(dt) exported for sim tests.

## 12/1 17:00 batch: winter fish + bugs, ice fishing, glide camera, night tree glow, lamp pools
- Winter fish (chair's 2 tripo sheets → tools/fish/mk3.py → public/fish3.glb, rides in fish-model.js; icons rendered in the sim → public/fish/<id>.webp):
  ice pond (k "i", 西公園 pond at 22,-127.6, r≈2 m, model enlarged to h 2.3): 西太公魚, 冰魚, 北極紅點鮭, 冰之錦鯉 (wsnow = WX.r>.3);
  sea: 柳葉魚, 鱈魚, 寒鰤, 鮟鱇魚 (night), 松葉蟹, 帝王蟹 (wstorm = WX.r>.6). need "winter" = WINTER.on. Appended to FISH (order matters).
- Winter bugs (chair's 2 pictures → public/bugs/*.webp): 雪跳蟲 冬尺蛾 冬石蠅 雪蠍蛉 紫斑蝶 霜葉蝶(picture of a leaf butterfly; 枯葉蝶 already exists) 霜翅蜉蝣 (new area "pond") 雪花蛾 冰晶金龜 聖誕光螢 (new area "plaza", 12% gate, warm glow). 11th field "w" = winter only.
- Glide camera: focus uses MZ_GLIDEY; camLimit bypassed in glide (kept 2.2 m above the ground); camYaw swings behind the sleigh.
- Night: snowAll crowns get a soft warm emissive (uSnowNt = _dn.night).
- Winter lamp pools: NormalBlending orange (additive vanished on white snow).
- Aurora brighter (×1.35).
- L.fishPool(k) exported for sim.
- 17:15: 鮟鱇魚 lure glows (anglerLure: object-space spot at (-.471,.103), pulsing emissive; icon has a painted glow). 霜葉蝶 → 雪花跳蟲 (id frostleaf kept; chair's new picture; walks, park/forest, rare).
- 17:25: winter bugs are 9 (主委): first 雪跳蟲 (snowflea) removed; frostleaf is now named 雪跳蟲 (the later picture).

## 12/1 18:00 batch: 42 Christmas furniture + 聖誕任務 book
- FD appended xmas01…xmas42 (order = XNODE, never reorder), category 聖誕 (FCAT first), src "x" (not sold). Models come straight from xmas.glb (model(): own geometry/material copy, shared map kept via userData.xm, noSnow). Thumbs: public/room/f/thumb-xmas.webp (sim-rendered, 8×6 of 96 px) → IMG_PACK; fThumb() for CSS backgrounds.
- 聖誕任務 (LIFE, end): XQT table (node, how, counter, needed, level); bag.lf.xq {c counters, d given}. xqAdd(k,v,set) / xqGive(node). Live now: 熱可可 (first winter visit), 聖誕襪 (3% on an ice-pond catch), 彩球 (5 winter bugs), 企鵝 (all 4 ice fish), 結冰池塘 (30 ice fish). Others show 「準備中」. 溜冰鞋 hidden (x).
- Bag: 「🎄 聖誕任務」 entry → xqBook sheet. Grants go through ROOMX.grantId (RM is not global — ROOMX is).
- Verified in sim: cocoa granted on load, bauble at 5 bugs, book sheet renders, xmas pieces show in the room.

## 12/1 18:40 batch: snow heaps, snowballs, elf bells, winter meteors, more quests
- SNW (LIFE end): daily (seeded by today()) 10 snow heaps + 6 elf bells in SNW_AREA rects (walkable, dry, low ground). Per-day taken lists in bag.lf.xq.sp/.bl; xq.sb snowballs; chips 「❄️ 挖雪堆 / 🔔 撿鈴鐺」 and 「⛄ 丟雪球 ×n」 (arc to the nearest avatar in front within 12 m, or 8 m ahead; puff; local only).
  Bells jingle (nearest within 16 m, louder when closer). Counters pile, bell, bellday, bellstreak.
- XMET: winter nights on high ground (y>18), a shooting star every 25–60 s; 「🌠 許願」 for 3.2 s → counter wish.
- statInc wrapped in winter: cvsWork→cvs (燈泡串), phShot→photo (水晶球), clawWin→25% 小熊.
- plantAt: 天公爐 → 蠟燭; 12/24 night at 媽祖爐 → 天使.
- Book exchanges (XQX): 薑餅人 (egg×3 + flour×1), 花圈/小聖誕樹/小雪山/雪人/小雪屋 for snowballs (+ required pieces).
- Live tasks now: 熱可可 聖誕襪 彩球 企鵝 結冰池塘 拐杖糖 冬青 鈴鐺 小精靈 花圈 小聖誕樹 小雪山 雪人 小雪屋 薑餅人 蠟燭 天使 星星 燈泡串 小熊 水晶球 (21).

## 12/1 19:10 batch: winter townsfolk and errands
- XN (LIFE end): talk chips by 叮噹 (elf model, plaza), 大白 (polar bear, park), the big tree, the nutcracker gate (night); four Avatars spawned in winter: 郵差阿明 (29.2,-79.5), 點燈阿伯 (36,-76.5, dusk/night), 花店的小芬 (43.5,-79.6), 廣場的小豆 (39.6,-88.6).
- Errands (one at a time, in-session): beams + icon at target spots, chip at each. post (5 spots/day → giftbox), flow (3 → poinsettia), lamp (5 on the shop street → lantern), ice (3 near the pond → snowpine), cocoa (3 shivering avatars/day → mitten; 21 total → toysleigh).
- Timing mini-game xnTiming: 陀螺 (2 of 3 → spintop), 節拍 (8 of 8 → drum).
- Tree: one bulb change a day → bigtree at 10. Guard: 30 s between the nutcrackers at night, once a night → soldier 5 / nutcracker 10.
- Snow heaps give 木頭 25% → train for 5.

## 12/1 19:40 batch: the two big quests; snowballs seen by others
- 北極熊的雪屋 (IG, bag.lf.xq.ig, one chapter a day, talk to 大白): 30 snowballs → 5 ice-pond fish counted from that day → borrow tools (grocer + furniture shop spots) → night timing game 6/5 → igloo + polarbear.
- 聖誕老公公的雪橇 (SG): santa + crooked toy sleigh appear on the summit (loadShared xmas). ch1 talk → ch2 two huskies (forest 60,-162 / temple beach 18,82), feed with the chip → reindeer → ch3 3 wood + rope (tackle) + oil (grocer), then 擲筊 in the temple (3 聖筊 in a row, chip anywhere inside), bell at the east brook (140,-60) → santa → ch4 (talk to the plaza santa 34.6,-95.6) 10 gift spots in 4 minutes → bag.lf.sled=1 (the sled mount).
- Snowball throws ride in presence (sbt "seq|x|y|z"); remotes animate the ball from the thrower (MZ_SNOWTHROW) and tell you when you are hit. Worker unchanged (relays p as-is).

## 12/1 20:10 batch: 裝飾門, 聖誕交換 (server), every quest live
- 裝飾門: 🏠 my-home sheet gets 「🎄 裝飾門」 (winter). Pick one owned piece from DOOR_AT (12 kinds) → HMD().dd; lobby /house op "door" stores HS[l].dd, /houses returns dd. doorDecoAll() hangs it at the house's real door (window.MZ_HDOOR recorded by kbld for every house) — refresh every 10 s and in lotRefreshAll.
- 聖誕交換: /xbox (PROFILE path, lobby storage "XB": last 300 gifts, one per uid per day, Santa's when none). Client: big tree sheet 「🎁 聖誕交換」, 3 snowballs → random gift (snowballs/coins/wood); a real player's gift → 槲寄生, 5 different givers → 木馬.
- 禮物袋 / 聖誕小屋 now snowball swaps with required pieces. All 41 tasks have a way.
- WORKER CHANGED (src/worker.js): /xbox, door op, dd in /houses — deploy the worker together with the page.
- 20:30: elf / penguins / polar bear are their own meshes (XMAS.anim), animated in xmTick (waddle, breathe, hop) within 70 m.

## 12/1 20:40 batch: 叮噹 quest, penguins follow, igloo party, player fixes
- 📜 叮噹的遺失清單 (LD, bag.lf.xq.ld): talk to 叮噹 → 3 page spots a day for 3 days (LDP: snow heap, cat 30 coins, tackle net / 老街 lights, summit telescope, beach / forest lantern, east brook, ice pond; blue beams, the xn chip) → day 4 check 3 wishes with 阿明 / 點燈阿伯 / 小芬 (button added to their talk) → 叮噹: page 12 has your name → 聖誕老公公裝 (bag.clo bit 28-STYLEX0) + LF().xhat=1 (hat model to come).
- Penguins follow you (within 3.5 m, up to 7 m from home); igloo party lights at night once the igloo quest is done (window.MZ_IGPARTY); sled puffs are sand-gold out of winter; half-done errands come back after a reload the same day (bag.lf.xq.er); a snowball leaves a white mark for 3.5 s.
- Server clock: Date.now() is now the server's time (HEAD /halls or the page, Date header, ±0.5 s; mz.toff cached; resync every 15 min) — fixes computers running ahead (day/night, meteors).
- acctId(): per-character id (hash of mz.u, never the raw value) for /rank, /rankclaim, /meteor, /hbclaim, /lb — two characters on one device each get their own prizes.
- Meteor badge on the minimap (#metPill): 「🌠 流星 N 分」 while a meteor is down and not yet taken; tap → where.

## 12/1 21:00 batch: winter test section first; 10 Christmas hats
- 🧪 測試模式: new section 「🎄 冬天・聖誕（最新）」 right under the on/off switch: teleports (plaza, park, summit, gate, shop street, forest/beach huskies, brook), snowballs/wood/ingredients/all 42 pieces/10 hats/suit/sled, book, bells reset, wish meteor, falling meteor + badge, finish errand, night/day, door, xbox again, big-quest chapter skips, reset all.
- Hats: the chair's 150 MB tripo file (4.8 M tris, 10 hats in 2×5) → tools/hats4/mk.py (cut by grid cell, grid-merge thinning GRID=32 within UV islands, base colour 1024 jpg) → public/hats4.glb 2.6 MB (~4–14 k tris each). Icons sim-rendered → public/hat4-icons.webp (IMG_PACK).
  HAT4 + ACC entries added LAST (saved-code order). Rewards via XHAT (reindeer→麋鹿角, bigtree→聖誕樹帽, igloo→雪人毛帽, poinsettia→貝雷, gingerman→薑餅人髮箍, giftbox→禮物盒帽, candycane→拐杖糖毛帽, wreath→花圈髮箍, elf→小精靈帽); 聖誕帽 with 叮噹's quest. Catch-up at load for pieces won earlier.
  Test page: hats4 rides in hats3-model.js; loadRaw0 now loads the RIDE host's script for a riding model (RH map); lqPri: hats* priority 0.

## 12/1 21:50 batch: Christmas hat effects; fixes
- HFX for the 10 hats + new F.fn hook in hfxTick (timed tricks) + XRUN (little figures on their own rAF loop):
  聖誕帽 snow around + gifts from the tip; 麋鹿角 red nose pulse + glowing prints; 聖誕樹帽 blinking bulbs + star ring of gold stars; 雪人毛帽 orbiting snowballs + a mini snowman that melts;
  貝雷 bell glow + notes + soft bell tone; 薑餅人 crumbs + a gingerbread man running round you; 禮物盒 gold glow + confetti/gift burst; 拐杖糖 red/white orbit + red-white spiral trail when walking;
  花圈 golden sparks round + big flat rings at the feet; 小精靈帽 red/green dust + three mini clones that dance and vanish.
- Lamp pools back to additive (the orange normal-blend showed square patches), warmer and ×1.5 at night.
- No snow on living things: cats (buildCat own materials), the elf/penguins/bear/santa/reindeer figures (matLive).
- 節拍 game slower (needle 2.4 + .45/round).

## 12/1 22:15 batch (container was reset at 21:45: repo re-cloned, branch audio-fix checked out again; sim runner now tools/test/sim/run.py with /home/claude/work/t/shot.py)
- Plaza: santa moved under the big tree (50.1,-91.8), reindeer removed; the plaza santa is a 「人偶」 pointing to the summit. Summit Santa now really appears (MT is not visible in LIFE — that threw) with a red beam.
- Ice pond: own flat ice sheet + snowy rim (xmIcePond), water test an ellipse 2.3×2.1. Snow colour softer (.86,.88,.92). Corner snow heaps (xmMounds) off. Decorative igloos removed; each player's own big igloo (xmMyIgloo, warm door light, bear at the door, penguins inside) when THEIR igloo quest is done.
- Errands: cocoa / ice spots spread over the town (xnFar). Cat page needs a 肉泥 (bag.items.treat). Page props (ldProp): heap, cat, net+poles at 釣具行 (N row z≈-74 — the S row is 中藥行/雜貨店 at z≈-80), paper on lights/lantern/stone… Florist NPC moved to z -74.4.
- Borrowing: inside 家具行/雜貨店/釣具行 (openStation wrap → xqShopBtns): 鋸子, 冰塊機 (igloo ch3), 繩子, 油 (sled ch3, plus 3 wood → 「材料齊了」 at Santa).
- Removed: 水晶球/照相館 task, 小豆 + 陀螺, 叮噹節拍 (games' code kept). Exchanges: 聖誕小屋 8000, 小雪屋 6000, 小雪山 4000, 禮物袋 3000 coins (prereqs kept).
- Exchange box: if no real gift, a townsperson's (names of the fake givers who walk up to the tree every 1–2.5 min — xnGiverTick); counts as a player for 槲寄生/木馬.
- Bells use the chair's bell model; cocoa errand spots show the chair's cocoa cup. Bulb change → xnTreeGlow (sparkles over the crown + halo, 5 s). NPC talk babble (XVOICE pitches).
- Road junction flicker: road/markings/paving polygonOffset much stronger (po -6/-14, markings -10/-24, yard strip -6/-14).

## 12/1 22:50 雪橇往上衝、主委麋鹿雪橇＋丟禮物、假人像真人、聖誕老人移位、帽子破洞與特效
- 🚀 哈士奇雪橇「往上衝」（只在平地、雪橇沒在飛時出現）：直直上升 3 秒（約 7 m）＋狗狗噴汗水滴，然後直直落下＋雪花。sledHop / sledHopTick（LIFE，sledTick 包一層）。
- 🦌 主委麋鹿雪橇：主委工具「麋鹿雪橇」磚 → window.MZ_RSL＋雲朵飛行；雲朵藏起來，換成 sled.glb＋兩隻 reindeer.glb（跟哈士奇同骨架，奔跑）＋彩色發光粒子尾巴（MZ_RSLTICK，flyTick 裡呼叫）。別人透過 presence rd 看到。reindeer.glb 搭 mazu-model.js（RIDE）。
- 🎁 丟禮物（只在麋鹿雪橇上出現的按鈕）：POST /xgift（要主委密碼）→ lobby 廣播到每個廳 → 每個人看到禮物盒（xmas.glb giftbox）從空中掉下。走到 1.2 m 內 → POST /xgclaim，先到先得，伺服器抽：雪球 3–10、平安幣 50–1000、扭蛋幣 1–3、大還丹 1/2/3（越多越少見）、食物（鹹粥／肉泥／貓罐頭 1–3）、木頭 1–3。被撿走廣播 xgx 消失。⚠️ 要部署 worker 才會跨玩家；測試頁沒有伺服器時在本機抽。
- 🎅 樹下聖誕老公公人偶移到（44.1, −92.4），面向花店。
- 📶 假人走路（netFake）：假人的計畫走在一個看不見的「真身」上（玩家速度 4.97，有些 +5–15%），畫面上的人只照真人 presence 的節奏收到位置（約 0.8 秒一次、搖桿型往前 3 m／點地型走到轉角），每個假人網路好壞不同，偶爾卡 1.5–4 秒再衝過去追。廟裡的假人、搶紅包假人、聖誕樹交換禮物的假人都套用；外面的假人 30% 騎腳踏車（速度跟真人腳踏車一樣）。
- 🎩 帽子破洞：原因是 10 頂帽子用格子切開時，靠邊的面被分到隔壁那頂（雪人毛帽、拐杖糖、花圈缺一塊；禮物盒旁那塊就是拐杖糖的）。mk.py 改成整塊相連的面一起分 → 重做 hats4.glb。寬度變了的帽子已經把主委的定位（大小／位置）換算回原來的樣子。
- 主委 HATFIT 帽子定位併進 HAT_FIT_CHAIR（髮型、眼睛跟上次一樣）。
- 帽子特效：花圈光點變大、往上；拐杖糖背後紅白條紋光圈（keep cane）；禮物盒光更亮＋環繞彩點＋每 4.5 秒彩帶禮物噴發；聖誕樹帽繞一圈 20 顆燈泡閃爍＋頂端星星發光；雪人帽掉下來的雪人、薑餅人髮箍跑的薑餅人改用 xmas.glb 的 snowman／gingerman 模型；麋鹿角戴上走路變跑步（步伐快、腳邊揚塵和金光），速度＝腳踏車的 2/3（lfSpeed）。
- 沒驗到：雪人掉落那一下的畫面、禮物盒爆發的畫面、真實多人下禮物同步（要部署）。

## 12/2 00:20 往上衝修正、帽子特效、肩膀閃動
- 🚀 往上衝：繩子先衝上去的原因是繩子用「世界座標」對準狗，雪橇剛被拉高時那一格的位置還是舊的；改成在雪橇自己的座標裡算方向，整台一起上去。高度再高 1/3（約 9.4 m）。
- 🎅 聖誕帽噴出的禮物變大（.22–.28）。
- 🎩 聖誕紅貝雷帽：音符改成發光、沒有黑邊（XNOTEG，加亮混合），變大；拿掉叮叮音效。
- 🎄 聖誕花圈：光點改成直立的圈，在頭後面繞（o.vert，像背後光圈）。
- 主委 HATFIT 新的帽子定位併進 HAT_FIT_CHAIR。
- 🧍 肩膀閃動：手臂皮膚圓柱的頂面剛好跟袖子頂面在同一個平面，兩個面搶著畫 → 閃。手臂圓柱往下移 1.5 cm 藏進袖子。沒在模擬器看到閃動前後對比（靜態截圖看不出來），請主委實際走走看。

## 12/2 00:25 帽子定位
- 主委新的 HATFIT（聖誕帽、聖誕樹帽、雪人毛帽、貝雷帽、小精靈帽）併進 HAT_FIT_CHAIR；髮型、眼睛沒變。

## 12/2 01:15 一大批（測試頁 v244）
- 🐛 小精靈不動、城裡燈串變小不亮：xmTick 開頭用了後面才宣告的 `night`（雪屋派對那段），雪屋任務完成的人一進城 xmTick 就整個停掉 → 動物不動、燈泡大小/夜光的 uniform 不更新。改成自己算 nt0；myIg 那行 else-if 接錯的也拆開。
- 🐛 抓蟲、挖寶人物變隱形：跳一下的高度是從 0 算，在高一點的地面上就陷進地裡。改成從原本站的高度算，結束時放回原高度。
- 🐛 我自己差點弄壞整頁：eatAsk 的 HANDLERS 指定寫在 HANDLERS 宣告之前（TDZ，整個主程式停掉），已改成 setTimeout 之後再掛。sim 會報 `window.__ev is not a function` 就是這種情況。
- 🏗️ 建築模式可以動聖誕佈置：每個 XMAS.P 有 id「xm-種類-x_z」，平常是 instanced；進建築模式換成一個個替身（regEdit），離開時用替身位置重建 instanced。三隻會動的（小精靈、企鵝、北極熊）直接登記。燈串、樹上的燈不會跟著動。
- 🪜 老街名單：紙綁在老街燈串的中間（xmLights 記下 XMAS.ostr → window.MZ_XOSTR），下面立一個 A 字梯；按了會走到梯子前爬上去、伸手拿、爬下來（約 5 秒，custPose）。
- 🌠 流星：橫越天空 5 秒，又長又亮（亮頭＋藍色外光）；一晚最多一顆、四晚才一晚有。
- ⭐ 星星有亮核＋光暈；極光底線改成大 S 形彎曲、光柱跟著彎、有外光。
- ❄️ 雪地起伏只在平地（樹冠斜面不再有斜條紋），強度降到 1/3。房間、商店裡不積雪（SX.on 時 uSnow=0）。
- 🎩 帽子：禮物帽特效圖變大、拿掉音效；拐杖糖背後光圈、聖誕花圈光點圈變大；聖誕帽改成走路時雪花＋發光粒子往後飛；雪人帽改成小雪人跳著跟在後面；聖誕老公公裝顏色換成跟聖誕帽同一個紅。
- 🔔 鈴鐺聲：jingle() 合成一串小鈴鐺搖晃聲（不和諧泛音＋鈴核沙沙聲），找鈴鐺、撿到鈴鐺都換成它。
- 🎅 聖誕老公公聲音低沉（.36）；山頂聖誕老公公不積雪。會揮手的那個模型找不到（上傳的模型裡只有一個聖誕老人），等主委說明。
- 📋 任務清單：工具列多一個「📋 任務」，列出身上有的任務和下一步（叮噹名單、大白雪屋、聖誕老公公雪橇、今天的鈴鐺、女神泉、鎮民委託）。沒有導航。
- 對話裡拿掉「大任務一天一章」「第 N 章」這類字，只說「明天再來找我」。
- 🥤 海邊飲料：椰子汁 200（30 分鐘化石 2 倍）、芒果冰 300（30 分鐘稀有魚 ×1.2）、冰咖啡 500（+30 體力、上限 +30、30 分鐘、一天一杯）。說明寫在選單上。
- ⚡ 吃東西會超過上限時先問（零食、料理、鹹粥、飲料）。
- 🎣 冰池拋竿一定落在最近的冰洞（三個洞的位置照冰面圖算過，截圖對過）。
- 📦 郵差的包裹送到住宅或商店門口（MZ_DOORS，從 TOWNB 算門前 1.1 m）。
- 🐱 房間放了大雪屋（xmas02），貓（有養就是自己的貓）會跑進去捲起來睡。沒在模擬器驗證房間。
- 家具收不了、轉不了：還沒找到原因（大雪屋碰撞範圍很大可能擋住旋轉），等主委說是哪一件。

## 12/2 01:45（測試頁 v245）
- 🐛 房間家具轉不了、收不了、按不了擺好了：選到家具時沒有「隨機擺放」按鈕，`$r("#uRnd").onclick` 對 null 設定就丟錯，後面的按鈕全部沒接上；keepSl 讀不存在的清單 scrollLeft 也會丟錯。兩個都加了檢查。sim 驗證：擺、轉 15°、收起都正常。
- 🐛 大雪屋在房間裡顏色怪：上一版我把聖誕家具的法線「解壓」時沒注意它們是每 4 byte 一組（interleaved），讀成亂碼。改用 getX/Y/Z 讀。截圖正常了。
- 🐛 哈士奇看不到：站的高度用 groundAt 算成 0，森林地面、海灘沙地都不在 0；而且載入期間每一格都再生一對。改用 bugGround，每 2 秒重新貼地，載入只做一次；頭上加黃色光柱好找。
- 🏗️ 主委的 MZLAYOUT 寫進 BUILD_DEFAULT（v4，含小精靈、聖誕老公公人偶的位置）。
- 家具：移動、旋轉、調大小時不再檢查碰撞，放開時如果疊到別的家具只提醒；聖誕家具可以調大小；玩具雪橇大 1/3；小雪山、結冰池塘不再是家具；大雪屋、小雪屋、玩具雪橇都是貓窩（CATBED），貓會跑進去／跳上去捲起來睡。
- 🧊 西公園冰池改用主委的「結冰池塘」模型（xmas.glb pond，拉成 28×5×24），三個冰洞在冰面上，浮標高度改成 +.19。
- 🦌 麋鹿雪橇加上紅色韁繩；降落後不能再丟禮物（MZ_RSL 跟著關），彩色粒子降落後會繼續淡掉；丟禮物和往上衝的按鈕移到 540px，不再跟丟雪球、撿鈴鐺疊在一起。
- 🎄 自家門口的裝飾改掛在門的正中間（約 1.1 m 高）。
- 🌌 極光恢復上一版（v243 的）。

## 12/2 02:10（測試頁 v246）
- 🎅 山頂聖誕老公公換成「動作預覽」裡那個坐在雪橇上揮手的（tools/rig/santa.glb → public/santaw.glb，搭 mazu-model.js），前面兩隻麋鹿＋紅韁繩，跟預覽一樣的排法（放大 2.3 倍），手一直揮；都不積雪。
- 📋 聖誕任務冊：主委看得到每個任務旁邊「易／中／難」按鈕，按了就換組（存在這台裝置 mz.xqlv）；上面「📋 複製難度給 Claude」會複製 XQLV{…}，貼給我就寫進 XQLV0。任務冊上面也拿掉「大任務／第幾章」。
- 🏠 房間最上層多三個按鈕：🎲 隨機擺放、↶ 恢復原狀、📦 全部收起（不會被家具擋住；只在自己的房間）。sim 驗證：全部收起 → 0 件，恢復原狀 → 回來。

## 12/2 夜間檢查（主委睡前交代：每個人物能不能順利完成、缺不缺美術、哪些可上線、留住玩家）（測試頁 v247）
- sim 跑過：17 個計數型任務（xqAdd 到門檻）全部自動給家具 ✓；9 個交換：7 個 ✓，薑餅人要雞蛋麵粉、聖誕小屋要先有薑餅人（正常）；7 個聖誕 NPC 對話都打得開；5 種跑腿都產生得出地點；叮噹名單 3 天＋願望＋結局整條跑完 ✓；大白第 1、2 章 ✓。
- 🐛 修：借東西的按鈕會被晚一點才畫好的商店頁蓋掉（釣具行要繩子根本看不到、家具行有時看不到）→ 商店頁開著時每 0.25 秒檢查，不見就補回去。sim 驗證釣具行、雜貨店、家具行都在。
- 🐛 修：聖誕老公公第 3 章的雪橇鈴在東村沒有任何東西可看 → 小溪邊放鈴鐺模型＋金色光柱。任務清單文字也改清楚（哈士奇黃色光柱、雪橇鈴金色光柱、第 4 章在美食廣場大樹下）。
- 小雪山、結冰池塘不再是家具 → 這兩個任務先從任務冊拿掉（xqOff），不會給出看不到的家具；等主委決定換成什麼。
- 質感：郵差的包裹、小芬的聖誕紅、點燈阿伯的提燈，送到／點亮後真的留在那裡（errLeave，最多留 16 個）。
- 🎄 新：聖誕倒數月曆（12/1–12/25，每天開一格，只能當天開，週日、12/24、12/25 比較大）；任務冊上面有按鈕，任務清單會提醒今天還沒開。需要主委確認獎勵內容。

## 12/2 早上（測試頁 v248）
- 👥 鎮上的假玩家（TC，LIFE tcTick）：12 個，散在鎮上（從各店門口附近出生），每個輪流：進店／玩遊戲（站在店門口 30 秒–3 分鐘，跟真玩家進店時別人看到的一樣）、到處走走停留 15 秒–1.5 分鐘；用 planPath 走路，經過 netFake（真玩家速度、約 0.8 秒一次、往前 3 m，所以是一格一格的）；三分之一騎腳踏車。進廟或進店時收掉。netFake 全部改成搖桿型（joy:true）。
- 聖誕樹放禮物的假人：到了會停 10–45 秒才走，名字改成玩家名字（randomName）。
- 🐱 沙灘上的貓浮在半空：流浪貓從來沒貼地；寵物貓在海灘被夾在 0。都改成用 groundAt（> -6 才採用）。
- 🏠 玩家回報「擺家具被字遮住」：拖家具時下面選單淡掉、不擋手；右下多「▾ 收起選單／▴ 打開選單」，收起後整個房間看得到。上方三個按鈕改小、不換行（🎲 隨機、↶ 恢復原狀、📦 全收）。
- window.MZ_TWST（鎮上所有店／站點的位置）給假人用。

## 12/2 上午（測試頁 v249）— 主委要換帳號，這是交接點
### 這批做完的（都在測試頁，未部署）
- 🧊 房間冰箱（appl12 點了開冰箱，不再直接開廚房；冰箱裡可再進廚房的路要確認）：暗黑2式格子 15 寬 × 25 排，魚依長度佔格（fzDim：長 = round(cm/30)+1，最多 15；高依魚形），可 🔄 轉向，綠框放得下／紅框放不下，點已放的魚可搬位置或 ↩ 拿回背包（背包 40 上限）。擴大 5 次：+15/20/25/30/35 排，15000/20000/25000/30000/35000 幣。存在 lf.frz={lv,it:[[id,cm,x,y,r]]}。冰箱裡的魚賣魚時不會被放生。釣具行賣魚提示加了「或先放進冰箱」。
  - 主委問「魚價依大小影響最多 20%」：本來就有（price() 依大小 0.8–1.2 倍），沒改。
- 🦋 我的昆蟲園：花圃溫室那排第 4 間（x 71.5），同外型、黃綠色膜、門上有蝴蝶招牌。站點 tw:bugz（地圖小鎮清單也有）。裡面是迷你森林（松樹圈、灌木、小花、倒木、樹樁、小池），放進去的昆蟲會飛／爬，點牠會顯示名字。清單：「放進園 1 隻／全部」「拿回包包 1 隻／全部」。上限 15，擴 5 次每次 +7，15000/20000/25000/30000/35000。存在 lf.bz={lv,it:[id…]}。
- ☂️ 冬天（下雪）不撐傘（shadowTick 的 wet 加 !WINTER.on）。
- 🎄 大聖誕樹對話範圍 4.6 → 8.5。
- 🔔 找鈴鐺：每天 6 個 = 2 個地上、2 個掛房子正面門旁牆上（window.MZ_WALLS）、2 個掛老街燈串下（MZ_XOSTR，會晃）。16 公尺內直接點鈴鐺就撿到（onTap → MZ_BELLTAP），按鈕範圍 2.2 → 4.5。等燈串建好（最多 40 秒）才擺鈴鐺。
- 🌺 聖誕紅：送到的盆栽留在地上、只有自己看得到、存 xq.pot（當天），重新進來還在，隔天消失（potTick）。
- 🎁 聖誕交換：改成花 300 平安幣買禮物（不再用 3 顆雪球）。
- ☕ 送可可：3 個鎮民名字「好冷……🥶」、頭上 🥶、身體發抖、雙手抱胸、呼白氣；送到後變 ☕😊。
- 📅 任務上線排程：任務冊每個任務旁（主委才看得到）多「⚪ 上線？／🟢 上線」按鈕，跟難度一起存在 mz.xqlv，按「📋 複製難度給 Claude」一起複製（_on 清單）。Claude 收到後寫進 XQON0（上線清單）與 XQ_DAY {任務:"12-05"}：還沒到日子的顯示 🔒 12/5 開放、不會完成；當天新開的放在任務冊最上面「📅 今天新開放」。XQON0=null 時一切照舊。
- 📋 任務清單最上面加「🎄 看聖誕任務冊」。
- 測試用：LIFE.BUGS0、LIFE.bugzOpen、LIFE.fridge、window.MZ_FRIDGE。

### 主委 09:02 要求的總檢查「每種昆蟲、魚都能正常生成、被抓到／釣到，沒有地區錯誤」— 做到一半
- 🐟 魚（57 種）：每種在某個時段／天氣／流星夜／冬天組合下都進得了魚池（pool），水域 r b s g o i 全部真的存在於地圖上 ✅。模型：只有「龍王鯛 dragonbream」沒有主委的模型（用畫的圖代替，FMODEL 裡沒有它）——缺美術，不是錯誤。魚圖示、昆蟲圖片檔全部存在 ✅。
- 🐛 昆蟲（49 種）：模擬器把每種蟲在牠的每個地區強制生出來、走過去用黃金網抓。廣場、冰池、兩個公園、沙灘、山谷跑完（結果在被逾時砍掉前沒印出來）；山谷 15 種裡 13 種抓到，青斑蝶、天后鳳蝶 4 次都沒抓到（測試時牠們飛太快、按鈕沒出現／逃走，比較像測試手法問題，牠們山頂也有）；森林 37 中 28（未看完細節）；山頂沒跑完。腳本：/home/claude/work/t/t_aud3.py（AREAS=valley,forest,mount 環境變數選地區）。**下一位要接著跑完並看「nochip」是不是測試太快（700ms）造成。**
- 已知：生成條件看 BUG_AREA（pond/plaza/park/valley/forest/mount/beach），聖誕光螢在廣場只有 12% 機率、冬季蟲只在冬天、星光蝶只在流星夜。

### 還沒做／等主委
- 主委要用難度或「上線」按鈕告訴 Claude 哪些任務分批上 → 貼 XQLV{…} 後寫 XQON0、XQ_DAY。
- 冰池、小雪山兩個任務給什麼（目前隱藏）。
- 倒數月曆獎勵確認。
- 部署（worker 的 /xgift /xgclaim 也要部署才有禮物掉落）。
- 未用眼睛確認：鈴鐺掛牆／燈串的樣子、發抖鎮民、昆蟲園外觀白天的顏色差異（夜晚雪地看不太出來，可再調黃一點）、冰箱在小螢幕的格子高度（46vh）。

## 12/2 10:17 之後（測試頁 v250）
- 🔔 點鈴鐺距離 16 → 6 公尺（主委：只要按得到燈串高度就好）。
- 🐟 龍王鯛刪除：FBY.dragonbream.gone，FISHV＝看得到的魚；魚池、圖鑑、數量、鎮民消息、釣餌說明、博士喜好都拿掉了。FISH 陣列本身沒刪（存檔編碼靠順序）。
- 🎄 冰池（pond）、小雪山（snowhill）任務整個刪掉（XQT、XQX）。沒有其他任務以它們為前置，不影響別的任務；冰池釣魚的計數 ifish 還在但沒人用。「企鵝：冰池 4 種魚」照舊。
- 📖 圖鑑／鎮民說法對照資料修正：
  - 小朋友說「晚上公園有螢火蟲」→「晚上森林裡有螢火蟲」（螢火蟲只在森林）。
  - 「烤香魚…溪谷那邊」→「東村小溪那邊」。
  - 天后鳳蝶說明「只在天后宮附近」→ 白天在東村小溪和山上（照實際出生地）。
  - 黃金鍬形蟲只在森林（說明本來就這樣寫，出生地多了山上 → 拿掉）。竹節蟲只在森林（山上的松樹爬不上去，從來生不出來）。
  - 昆蟲圖鑑時段改成「白天和黃昏」「晚上和清晨」（遊戲裡夜行蟲清晨也算），冬天限定、流星夜也寫出來。
  - 魚圖鑑與鎮民消息：冬天／下大雪／暴風雪條件寫出來（NEEDN）。
- 🗣️ 鎮民「打聽消息」：一半講魚（地點＋時段＋天氣＋用什麼餌最好釣），一半講昆蟲（地點＋白天／晚上），全部從資料產生，不會亂講。
- 🐛 昆蟲實測（模擬器，每種在牠的每個地區強制生出來再用黃金網抓）：全部都生得出來、地點都在對的區域。沒抓到的都是「逃走」（稀有的本來兩次失誤就跑）或測試走過去時蟲已飛開；森林、山上地面的蟲只會生在走得到的路上，所以比較少。沒有發現生錯地方的。

## 12/2 11:49（測試頁 v251）主委貼了任務難度／上線清單
- XQLV0 寫入主委的難度（stocking 2、bell 1、star 3、lantern 1、lights 1、giftbox 1、penguin 2、soldier 1、nutcracker 2）。
- XQON0＝主委勾的 31 個任務。沒勾的：snowpine、polarbear、igloo（北極熊大白雪屋大任務）、santa、reindeer（聖誕老公公雪橇大任務）→ 這兩條大任務先不上：大白、山頂聖誕老公公只會打招呼，不開任務，任務冊與任務清單不顯示。主委本機（mz.xqlv 的 _on）優先。
- XQ_DAY 排程（之後要改直接改這張表）：
  - 一開始就開：cocoa candycane holly poinsettia mitten candle gingerman bell toysleigh bigtree（要很多天累積的先開）
  - 12/5：lights lantern giftbox soldier nutcracker elf mistletoe rockhorse
  - 12/7：stocking bauble penguin wreath teddy train
  - 12/9：star giftsack minitree snowman
  - 12/11：cottage miniigloo；12/20：angel（平安夜插香）
  - 還沒開的任務，玩家做的進度照樣累積；開放那天自動發獎（xnTick 每天檢查一次）。
- 🌺 送花的目的地上方改用主委的聖誕紅模型（之前是畫的圖示）。
- 🐱 貓咪（主委的骨架貓模型）不積雪。

## 12/2 13:30 冰箱重做、昆蟲方向、沒上線任務下掉（4103217，測試頁，未部署）
- 主委 12:16：「沒上的任務 相關NPC 佈置 都先下掉 等完成了再上」→ xqLive(k)（XQON0 或主委本機 mz.xqlv 的 _on；window.MZ_XQLIVE 給 XMAS 用）。沒上線就不放：大白（XNPC bear when、xmPut polarbear、xmMyIgloo）、雪松 4 棵（snowpine）、小雪山（snowhill，任務已刪）、山頂聖誕老公公雪橇＋麋鹿（sgProps need）、走失的哈士奇（sgDogs）、東村雪橇鈴（SGW.bell）。企鵝、雪人、冰池、美食廣場聖誕老人人偶照舊（任務有上或只是擺飾）。主委在任務冊把任務切 🟢 就會在自己畫面出現。
- 「昆蟲飛行方向修正一下 請不要倒著飛」：昆蟲園原本繞圈、一半倒著 → 每隻自己找點飛／爬、停花、側面圖翻面讓頭在前、俯視圖（螞蟻甲蟲等）平貼地面轉向前進方向。模擬器 6 次抽查 0 隻倒著。野外：柑橘鳳蝶圖頭朝左卻被列在 BUG_R → 拿掉；石蠅、冰晶甲蟲是俯視圖 → 改 flat。
- 冰箱：整個畫面（#fzUI z 85），格子清楚、從背包托盤拖進格子（綠框可放、紅框不行）、格子裡的魚拖動換位置、拖回托盤放回背包、點托盤的魚自動找位置、每條魚右下 🔄（原地轉不過就移到最近空位）、電腦按 R 轉拿著的魚。尺寸 fzDim：長 round(1.3√cm−.4)（最少 2、最多 15），寬依魚形 FZ_ASP（預設 .42）→ 孔雀魚 2×1、吳郭魚 6×3、鯉魚 9×4、鯊魚 15×5。模擬隨機漁獲塞 15×25：中位 14 條（10–19）。舊存檔（沒有 v:2）開冰箱時重新排一次，排不下的回背包。冰箱上方「🍳 下廚」進廚房（補上另一個帳號寫的待確認）。

## 12/2 14:30 昆蟲園轉頭、冰池魚量、冰箱 13 排、擺好家具切回、可可表情（測試頁，未部署）
- 「昆蟲還是倒著飛（往尾巴的方向飛）」：昆蟲園用 Sprite，three r128 的 Sprite 用 modelMatrix 欄長度當寬度 → 負的 scale.x 根本不會翻。改成換一張左右鏡射的貼圖（bugTexFlipOf：repeat −1、offset 1）。模擬器 4 次 0 隻倒著。野外昆蟲是 Mesh，負 scale 有效（上一批的柑橘鳳蝶修正照舊）。
- 「冰池釣四隻就沒魚正常嗎」：三個冰洞都在同一個 6 m 方格，整個冰池只有 2–4 條。冰池（key 開頭 i）改成 15 條、每 2 分鐘回一條（spotRegen）。
- 「冰箱給太大了 一開始給目前的一半長度就好 寬度維持１５」「後面冰箱一樣從原始長度往上加」：fzRows 13 起，擴大照舊 +15/20/25/30/35。超出 13 排的魚開冰箱時重新找位置，放不下回背包。模擬隨機漁獲約 9 條（6–13）。
- 「家具擺好怎麼切回一般房間狀態 擺好我點家具還是沒有互動」：家具分頁點家具是拿起來移動，只有其他分頁點了才是使用。房間上方（自己家）多一顆「🪑 擺家具／✅ 擺好了」切換；擺好了切回生活分頁、收起的選單打開；🎲 隨機、↶ 恢復原狀、📦 全收只在擺家具時出現。
- 「送到可可表情用遊戲內的 愛心眼 飛吻 感謝這三個就好」：送到後不再是 ☕😊，三個鎮民各用 showEmo 的愛心眼(2)／飛吻(11)／感謝(8)，每 7 秒再冒一次；發抖抱胸也停了。

## 12/2 14:40 紙條任務貓與魚網、假人不穿牆、雪堆提示（測試頁，未部署）
- 「小叮鈴 找紙條任務 貓咪用我們養的貓咪模型」：ldProp(1) 改用 catRigMake(CAT.src…)（玩家第一隻貓的毛色，沒養就隨機），坐著（catRigPose sit），紙條小張叼在嘴邊；CAT.src 還沒載好就每秒再試。L.ldProp 給測試用。
- 「漁網還是在元氣早餐店外」：LDP[2] 52.5,−74.3（早餐店）→ 39.7,−80.4（釣具行門口 37.9,−81.6 旁邊）。
- 「假人請不要穿牆 跟去不能去的地方 假人在未開放地圖」：TC（鎮上 12 個假玩家）原本 tcSpots 115 個站點裡 93 個是住宅門口（tw:lot:*），閒逛點在 x −60…130、z −200…90 的大方框隨便挑，planPath 找不到就走直線。改：TC_SHOP 只留商店／咖啡／溫室／昆蟲園；閒逛只在商店 2–11 m 內、TOWNX.walk、非水、zoneOf==="T"、非 colBlocked；路線每段 colClear 才走（6 次都不行就原地等 8–20 秒）。模擬器 5 次抽樣 19 人次 0 個離商店 >14 m 或在牆裡。
- 「雪團高一點」：snwPile 中間那團 y×1.25（約 70 cm）、旁邊 ×.95。
- 「雪團有點難找 小胖可以給提示」：MZ_SNWHINT，冬天跟小胖說話時多一段「❄️ 小胖說」：從今天還沒挖的雪堆裡挑離你近的三個之一，說座標（大地圖左下角的座標）。
- 「有乖孩子名單的雪團一樣要發藍光柱」：紙條光柱本來就有，但 #9ad0ff、透明 .3、6 m，在雪地上看不出來 → #2f8cff、.42、10 m、fog:false；紙條雪堆也加高。

## 12/2 14:50 好孩子名單先不上線（測試頁，未部署）
- 主委：「好孩子名單也先不要上線」。ldOn()=xqLive("ldlist")（XQON0 沒有 ldlist → 關）。關著時：叮噹只打招呼＋鈴鐺、送可可（xnElf 包裝）、ldBeams/ldTick 不放光柱和紙條、任務冊抬頭和任務清單不顯示、願望確認不跳。主委（me.sp）在任務冊抬頭有「⚪/🟢 好孩子名單上線？」按鈕（HANDLERS.xqOn，存 mz.xqlv._on），可自己打開測。正式上線時把 "ldlist" 加進 XQON0。

## 12/2 14:55 倒數月曆先不上、deploy19（main 0300833 → 2c6884b，Cloudflare 建置 success，worker 一起上）
- 主委：「倒數月曆也先別上 其他部署」。advOn()=xqLive("advent")：任務冊按鈕、任務清單提醒、advOpen、advDoor 都擋；主委任務冊有「⚪/🟢 倒數月曆上線？」。
- 部署方式：這次 47 批（11/30 21:00 之後兩個帳號的全部）都改同幾段程式，挑 commit 容易錯 → deploy19 從 origin/main 開、`git checkout origin/audio-fix -- .` 整份放上（main 跟 audio-fix 這時完全一樣；比對過 main 沒有 audio-fix 缺的檔、HANDOFF 只有新增）。夢見島程式跟著上，但老王「🛶 出海」照舊 me.sp 才有，玩家進不去。
- 上線：冬天雪景、聖誕小鎮、冬天玩法（冰釣、冬季昆蟲與挖寶、哈士奇雪橇、雪堆雪球、鈴鐺、冬天鎮民跑腿、送可可、聖誕家具與帽子、門口裝飾、聖誕交換）、聖誕任務冊（XQON0 31 個＋XQ_DAY 分批）、冰箱、昆蟲園、房間擺家具切換、鎮上假玩家、圖鑑地點、靈異照片修正（仍藏著）、主委麋鹿雪橇。
- 沒上（藏著）：大白雪屋、聖誕老公公雪橇、好孩子名單、倒數月曆、靈異照片、夢見島。
- 模擬器：手機開機 0 錯誤，任務冊看不到倒數月曆和名單。正式網址連不到，只看 Cloudflare 建置。

## 12/2 15:05 腳踏車輪胎痕（測試頁，未部署）
- 主委：「騎腳踏車腳印改成輪胎痕」。snowFootTick：av.bike 看得到時改 bikePrints → snPool("tire") 一條 7 cm 寬、有胎紋缺口的線，每段接著上一步（兩個輪子同一條線），跟腳印一樣 4 秒後縮掉。別人騎車（netFake、真玩家）也一樣。

## 12/2 19:30 冰箱直接賣、跟隨過門不卡（測試頁，未部署）
- 主委：「冰箱直接賣 6888」→ FD appl12 價 6888、來源 d→b（家具行有、美雲姐也能訂）。原本只能挖裂縫，約 0.06%／次。
- 玩家回報：跟隨別人經過廟前往海灘的門、往禪堂、往禪房的門會卡在門口來回。原因：每 0.4 秒都重新 planPath 到「他背後 1.6 m、往你這邊的直線上」那一點，在門口那一點會在牆兩邊跳，路線跟著翻。改：另開 100 ms 計時記他的足跡（每 0.5 m 一點、最多 120 點、跳超過 6 m 重來，PEER.crumbs），跟的人沿足跡走到他背後 1.6 m；離足跡超過 3.5 m 才 planPath 一次接上（1.5 秒內不重算）；足跡某段會穿牆時（fRoute，用 colClear）那段改 planPath。飛行照舊直線。
- 模擬器：假的對方（Avatar 放進 remotes）從廟埕走出海灘門、從廟埕穿三個門到禪院，跟的人一路過門，海灘 1 次（起步時）、禪院 0 次往回走。

## 12/2 21:40 正式站閃退紀錄修正（測試頁，未部署）
- 主委貼的 MZCRASH（17:48–21:18，150 筆）。四類：
  1. 「生活・NPC 3038」「前段 機器人 4931」這種 2–5 秒：小鎮第一次有人要找路（鎮民、假人、機器人、自己點地）時，tpath 的 1 公尺格子（284×250 ≈ 7 萬格、每格 TW.walk）在那一格畫面裡一次建完。模擬器電腦一次 531 ms。改：開機 6 秒後背景每 40 ms 建 6 ms，建完才算；還沒建完就有人要路才把剩下的一次補完。TW.gridSt() 看進度。
     另外 colDetour（點地繞過擺設）用一般陣列找最小值＋每格重問 walkable，一次 150 ms；改堆積＋每格只問一次 → 17 ms。
  2. 進商店／房間／小鎮店面卡 2–5 秒（iPhone 最多）：新著色程式 7–13 個，差在 numPointLights/numSpotLights/numDirLights 和 fog（cacheKey 倒數 -23/-22/-24/-36）。改：renderer.render 畫非主場景時 lkMatch(sc)：補 0 亮度的點燈／聚光燈／日光／半球光到跟世界一樣（LK.bud、LK.D、LK.H），世界有霧就給它一個 1e5 公尺外的霧；主場景開機時多一盞 0 亮度日光（房間本來 2 盞）。模擬器電腦進房間新程式 29 → 16，畫面一樣。
  3. 房間點家具「c.r.pts[0][0]」：已經站在那點時路線是空的 → 用目的點本身。
  4. ivLine「av._P」：IV.avs[who] 不存在 → filter(Boolean)。
- 「Maximum call stack size exceeded」（iPhone 26 Chrome，undefined:197:249、(promise) Na）：不是我們的程式（我們沒壓縮、沒有 Na 這種名字），像 iOS Chrome 自己注入的程式，沒改。

## 12/2 22:40 deploy20（main 2c6884b → 1960f87，Cloudflare 建置 success）
- 主委「先部署剛剛的」：deploy20 從 origin/main 開，整份 audio-fix 放上（輪胎痕、冰箱 6888、跟隨過門、閃退紀錄修正）。worker 這次沒變。

## 12/2 23:30 聯絡作者附圖片（測試頁，未部署；worker 有改）
- 主委：「有辦法讓玩家聯絡我可以加上圖片嗎」。聯絡作者多「📷 加圖片（最多 3 張）」：手機先縮（長邊 1280、JPEG，超過約 460 KB 降品質再縮），縮圖可 ✕ 拿掉；只有圖片沒有字也能送。
- worker /msg：imgs 最多 3 張、只收 data:image/jpeg base64、每張 ≤600 KB；每張存 "mi:<時間>-<n>"，留言多 im:[key]；同一人（id 或 IP）每天最多 9 張（miN:日期:人）；留言超過 1000 則被擠掉時圖片一起刪。/msgimg?k=… 要留言讀取密碼（checkKey）。
- 主委工具 → 香客留言：有圖的留言列縮圖，一張一張讀，點開全螢幕看。
- 「玩家 ID 跟取回碼混在一起」：玩家 ID 是裝置的 mz.id（同一台所有角色共用），伺服器 P.id 也被最後存檔的裝置蓋掉；修法（ID 固定跟角色、主委兩個帳號改回）等主委同意。
- 「家具移動旋轉被字遮住」：模擬器電腦版擺家具點床，下方 15 度／收起／方向列正常；等主委截圖。

## 12/2 23:50 玩家 ID 跟角色走、聖誕帽定位、留言圖片下載（測試頁，未部署；worker 有改）
- 主委：「玩家ID要跟腳色走」。worker Lobby.pidFor(uid,P,want)：P.pid 有就用；沒有時依序試 FIX_CODE（8C8UDML→zf8il2pzcq）、FIX_NAME（剛睡醒的上班族→r9cyivknp3）、P.id（舊的、最後存檔裝置的）、這次存檔裝置的 id；某個 id 只有在 I:id 指向別的角色而且那個角色 P.pid 就是它時才算被佔；都不行給新的 10 碼。設好 P.id=P.pid、I:pid=uid。/me POST 不再用存檔裝置的 id 蓋 P.id。/save GET、/me GET、/me POST、/me/claim 都回 pid，網頁存成 mz.id（玩家 ID 顯示、送禮、光明燈、連線 id 全部跟著角色）。ownerOfPid 先找 P.pid。node 模擬三個角色共用同一裝置 id：主委碼拿回 zf8…、第二個拿 r9cy…、第三個給新的。
- 主委貼 HATFIT：10 頂聖誕帽寫進 HAT4_FIT（不放進 HAT_FIT_CHAIR，免得進扭蛋池）；hr25–45、e25–72 跟內建一樣，沒動。
- 香客留言的圖片放大後多「⬇️ 下載圖片」（a download，檔名 香客圖片-時間-n.jpg）。

## 12/2 23:45 聖誕帽定位被伺服器舊值蓋掉（測試頁，未部署）
- 主委：「為什麼我的帽子還是沒修正位置」。正式站還沒部署新的 HAT4_FIT；而且 hatFitLoad 會把伺服器 /hatfit 存的（之前存的聖誕帽第一版）蓋在內建值上。改：伺服器那份 at 早於 2026-12-02 23:23（台灣）時，h_x* 的設定略過，用內建（主委 12/2 23:23 貼的）。之後主委在正式站按「💾 儲存給大家」就會以伺服器的為準。

## 12/2 23:45 deploy21（main 1960f87 → fe52bb1，Cloudflare 建置 success，worker 一起上）
- 主委「部屬」：deploy21 從 origin/main 開，整份 audio-fix 放上。上線：玩家 ID 跟角色走、聯絡作者附圖片與下載、聖誕帽定位（伺服器舊值略過）。main 跟 audio-fix 現在一樣。

## 12/2 23:55 聊天往上看不被拉下去（測試頁，未部署）
- 主委：「看聊天室我往上看之前聊天 不要有人一講話就強制拉下去」。renderChatLog（聊天）與 crRender（主委聊天室）改用 logKeep/logDone：重畫前離底部 60 px 內才跟到最下面；自己剛送出（3 秒內，聊天看 mine、聊天室看 CRM.mine）也拉到底；不然維持原位置，加一顆 sticky「⬇ 有新訊息」（.log-new），點了到底、捲到底自己消失。模擬器：往上看時別人講話 scrollTop 不變、出現按鈕；自己講話到底、按鈕消失。

## 12/2 23:59 主委密碼被鎖（worker，未部署）
- 主委：「訪客留言為什麼鎖住了 一開始要我輸入密碼 輸入了他說嘗試過多次鎖住」。checkKey 的錯誤次數是整台伺服器共用一個 "fails"（UTC 一天 10 次），任何人猜錯、甚至沒帶密碼的請求都算，滿 10 次全部主委功能鎖到台灣早上 8 點。網頁收到「密碼不對」會清掉記住的密碼（forgetKey），所以先叫你重新輸入。
- 改：次數按 IP 記（"fails:<ip>"），沒帶密碼不算一次。部署後舊的共用 "fails" 不再被讀，立刻解鎖。

## 12/3 00:00 deploy22（main fe52bb1 → f07371d，Cloudflare 建置 success，worker 一起上）
- 主委「部屬」：整份 audio-fix 放上。上線：主委密碼鎖改每個 IP、聊天往上看不被拉下去。main 跟 audio-fix 現在一樣。

## 12/3 00:05 密碼還是被鎖（worker，未部署）
- deploy22 後主委說還是「今天鎖住了」。checkKey 裡只有這一個鎖。推測：主委工具一打開會有好幾個面板同時用記住的密碼去問伺服器，記住的密碼若不對，一次就算好幾次，主委自己的 IP 很快滿 10。改：只有「不同的」錯密碼才算一次（存前 6 bytes 雜湊在 f.w），計數改存 "kf:<ip>"（部署後重新開始）。

## 12/3 00:15 主委設備記住，不用每次打密碼（測試頁，未部署；worker 有改）
- 主委：「難道沒辦法認定這幾台設備就是主委嗎 每次都要用密碼很煩」。主委工具密碼欄下面「📱 記住這台設備」：用密碼 POST /devtrust {name} → 伺服器給 48 hex 通行碼，只存 sha256("td|"+通行碼) 在 TD（最多 20 台）；網頁存 mz.td，ck() 沒打密碼時送 "dev:<通行碼>"，checkKey 先認 dev:（不算錯誤次數；不認得回 devbad，網頁清掉 mz.td 叫你重打）。新增設備一定要真密碼（dev 不能再發新的）。「管理設備」列出、移除（GET/POST op:del）。node 測：密碼 ok、dev ok、壞 dev → devbad、同一個錯密碼 15 次只算 1。

## 12/3 00:20 主委看不到玩家傳的圖片（調查中）
- 主委：「為什麼我看不到人家傳給我的圖片」。只有 readMsgs → msgImgsLoad 一條路；正式站從 deploy21（12/2 23:45）才收圖，之前送的留言本來就沒有圖；主委工具被密碼鎖時整個留言讀不到。圖片讀不到的格子原本一律寫「圖片已過期」→ 改成寫原因。等主委說看到的是什麼。

## 12/3 00:40 聊天室小視窗、右側按鈕自動排列（測試頁，未部署）
- 主委：「大家都喜歡現在的聊天室系統 覺得可以邊玩邊聊天 我打算把它取代舊的聊天 但是有手機玩家反應會擋住」「聊天室視窗也會跟丟雪球撿鈴鐺衝突 …新的按鈕會自動向下排列 如果超過畫面就會縮小」。
- crOpen（加入／回到聊天室）改開 #crPanel：手機在左邊 top 232px、寬 min(50vw−14, 300)、紀錄高 min(30vh, 100vh−500)；電腦左下 bottom 200px、寬 340。半透明、可縮成一行（－/＋）、✕ 關視窗（人還在聊天室，右邊鈕變「回到聊天室」）。視窗開著時新訊息直接進視窗，不跳 toast。商店／房間裡藏起來。主委看紀錄（crView）仍用原本面板。
- sideStack()：body 底下所有 .side-act 都搬進 #sideStack（右側、bottom 204px、column-reverse、gap 8，照出現順序往上疊），MutationObserver 隨時接新的，每 0.7 秒再檢查；往上碰到右上角 icon 那排就整欄 scale（最小 .45）。按鈕最寬 50vw−16，太長的字截掉。
- 模擬器：手機 3 顆＋聊天鈕排好；聊天室視窗在左邊不擋；再加 6 顆整欄縮到 .58 不碰 icon；電腦版左下視窗、右側一欄。
- 「取代舊的聊天」還沒做，等主委決定細節。

## 12/3 00:45 聊天室取代舊聊天（測試頁，未部署；worker 有改）
- 主委：「換新的版本也要有泡泡」「手機板聊天室關掉後會縮小成聊天三個點那個圖示」「全服都看的到 之後不用我開 聊天室會一直開著」「在裡面的人會折疊起來 點按才會打開」「縮太小了…右上多個大小可以讓他們自己選」。
- worker /croom：讀到沒開或沒標題就自動開（預設「天后宮聊天室」）；op close 只清空紀錄；open 只改標題、保留紀錄；crmsg 多帶 id。
- 網頁：#sayBtn（右上 💬）改開 crOpen；送出先走 sendChat（同舊聊天的過濾、洪水限制、頭上泡泡給同廳的人、機器人會回）再 crPost。視窗 #crPanel 預設「大」（底部整排、手機左右 8px、紀錄 28–44vh；電腦左下 440 寬），右上「小／大」切換存 mz.crBig；「－」收成一行；「✕」關掉後左邊出現圓形三點聊天圖示 #crIcon（top 236px，電腦 bottom 200px），有新訊息顯示紅色數字。在裡面的人改成「👥 N 人在聊天室 ▾」點開才列。右側「加入聊天室」鈕拿掉、主委頭上牌子拿掉。主委工具聊天室：改標題、看紀錄、🧹 清空聊天紀錄（按兩次）。舊的 openSay 還在但沒有入口。

## 12/3 01:00 關禁閉、小昆蟲放大（測試頁，未部署；worker 有改）
- 主委：「昆蟲小的有點太小了 幾乎看不到都是看影子在抓」→ BUG_SZ 下限 .035 → .068（實際畫出 ×2／×2.4，最小約 14–16 cm），大的不變；飛蟲影子原本固定 .8 m → 依蟲大小 .3–.8 m。
- 主委：「做一個關禁閉功能 可以點選玩家 把它做成消波塊…只剩頭露出來 然後會放在海邊 他不能動 登出回來一樣會在那裏示眾 下面會有個牌子讓我打字顯示在旁邊」。
  - worker /jail：GET 全部名單 {id:{s 位置, n 名字, t 罪狀, l 造型, at}}；POST（主委密碼）{id,on,t,n,l}，最多 27 個位置；改了就 /hb 廣播 {t:"jail",list} 到各廳。
  - 網頁：JAIL.list；jailSlot(i) 廟前海灘 z 93.5 一排 9 個（x −12.8…12.8，每 3.2 m），再往岸邊排。jailTet() 四腳水泥消波塊（一腳朝上、頭從上面出來），jailSign() 木柱＋罪狀牌（最多 48 字、4 行）。本人：位置鎖在格子、MZ_HOLD、離開商店、面向廟、鏡頭拉遠轉向看到自己；別人：在線上就把消波塊套在他身上，不在線上用存的造型做一個不會動的人像（名字後面「（禁閉中）」）。玩家選單主委多「🧱 關禁閉／🔓 解除禁閉」；主委工具「🧱 禁閉名單」可放不在線上的人。測試頁存在 mz.jailL。
  - 模擬器：兩個不在線上的人像＋牌子；自己被關 walkTo 走不動；解除後 MZ_HOLD 回 false。
- 12/3 01:05 主委「我想要消波塊是完整的 只是頂端露出一個頭」：jailTet 四腳等長 .95 m（腳底 .5、腳尖 .3），三腳站沙上、一腳朝上（頂端約 1.33 m）；被關的人 parts 抬高 JAIL_LIFT .6、手臂藏起來、名字牌跟著抬（jailPose），只有頭在頂端外面；放出來恢復。冬天雪景會讓朝上的面變白。

## 12/3 01:10 deploy23（main f07371d → b42a743，Cloudflare 建置 success，worker 一起上）
- 主委「部屬」：整份 audio-fix 放上。上線：密碼鎖只算不同錯密碼、主委記住設備、圖片讀不到原因、聊天室取代舊聊天、右側按鈕自動排列、小昆蟲放大、關禁閉。main 跟 audio-fix 現在一樣。

## 12/3 01:25 禁閉固定、冰箱捲動、召喚玩家（測試頁，未部署；worker 有改）
- 主委：「肉粽牌子遠一點…他們應該要完全不能動 我剛剛看他還能移動 只是會被拉回去…人物還掉下去 頭沉下去」→ jailFrame() 每一格畫面在 render 前（tick 裡 _f4 之前）把每個被關的人（自己、線上的人、人像）位置、沙上高度（F.gy 算一次）、面向、parts 抬高、手臂、腿都設死；原本 100 ms 一次才拉回，中間會被走路、跳、動畫動到。牌子 x+1.75、z+.35（旁邊後面）；格子間距 3.4。模擬器：被關時按住 W 4 秒＋點地，位置與高度完全沒變。
- 玩家：「手機板 冰箱不能往下滑動 只能選前三個」→ 手機橫放（.land）時背包清單 #fzTray 沒有 flex:1/min-height:0，整個長出畫面被切掉、不能捲；補上。模擬器 844×390：清單 271 高、內容 638，可以捲到底。
- 主委：「在線上玩家旁邊 新增一個召喚玩家 能把它拉過來我身邊」→ 線上玩家每列多「📍 召喚」（主委工具也多「召喚玩家」磚，開同一個名單）。走 /pull 帶 sm:1（worker 多傳 sm），對方 summonMsg：離開商店、停止跟隨、站到主委旁邊 1.6 m、面向主委，之後自己走；被關的人不會被召喚走。

## 12/3 01:40 雪球改點玩家、聊天室線上玩家、主委不列不跟、選網子（測試頁，未部署）
- 主委：「雪球改成點其他玩家才會出現丟他雪球的選項」→ 右邊 #snwThrow 一律藏；peerMenu 有雪球（window.MZ_SBN()>0、在廟外）時多「⛄ 丟他雪球（N 顆）」，HANDLERS.pSnow → window.MZ_SBTHROW(av)（snwThrow(at) 朝那個人丟、先轉身；14 m 內）。XQ 在 LIFE 裡面，所以多兩個 window 介面。
- 主委：「聊天室之前有看其他線上玩家 跟一鍵跑過去的功能 請移植到新聊天室」→ #crPanel 多分頁「💬 聊天｜👥 線上玩家（N）」，用 whoList()（含假香客），每列 📍 走過去（walkTo；在房子／店裡只說在哪）；分頁開著每 3 秒更新，手指在清單上 4 秒內不更新。舊 whoBack 改回新聊天室。
- 主委：「線上玩家不要有天后宮主委 我不要 我也不能被跟隨」→ whoList 跳過 pr.q===1；peerMenu 對主委不出現「跟隨」；pFollow 擋主委；跟隨中的對象是主委就停止。
- 主委：「如果玩家身上有三種網子 讓玩家可以自己選擇要使用哪個網子」→ 「🦋 抓」旁邊（actStack，ACT_IDS 加 netSw）有兩支以上網子時出現「🔁 普通網 20 次（換）」，點了換下一支（netUse，原本的次數各自保留）。背包與雜貨店原本就能換。

## 12/3 01:45 deploy24（main b42a743 → 8b33737，Cloudflare 建置 success，worker 一起上）
- 上線：禁閉固定、冰箱背包捲動、召喚玩家、丟雪球改點玩家、聊天室線上玩家分頁、主委不列不跟、換網子。main 跟 audio-fix 一樣。

## 12/3 01:55 畫面方向鎖、冬天雨天魚（測試頁，未部署）
- 主委：「手機玩家反應有時候不小心移動到 手機就變直屏 設定一個方法讓他們能鎖定住」→ 設定最上面「畫面方向」：不鎖定／🔒 鎖橫向／🔒 鎖直向（存 mz.orl）。orCan()：有 screen.orientation.lock＋requestFullscreen、而且不是 iPhone/iPad 才能鎖；鎖的時候 requestFullscreen 再 orientation.lock；瀏覽器只准點按時全螢幕，所以之後每次開遊戲第一次點畫面（pointerup）會自動鎖回。iPhone/iPad Safari、Chrome 都不支援網頁鎖方向 → 設定裡直接說明，請用手機的「螢幕方向鎖定」（iPhone 只能鎖直向）。
- 主委：「有一些下雨才會出現的東西 現在冬天沒下雨 增加一些冬天也能釣到的條件」→ 冬天天氣照算但下的是雪；pool() 的 rain 條件改成「在下雨，或冬天且天氣不是晴天（陰天、颳風、雨／雪、雷雨）」，大約 6 成的日子。泥鰍、鱔魚（夜）、鱘龍魚（夜）、皇帶魚（夜）的圖鑑說明加「冬天陰天、颳風、下雪的日子也會出現」。蟲和挖寶沒有要下雨的。

## 12/3 02:00 點消波塊解除禁閉（測試頁，未部署）
- 主委：「被關…我點不到他 解不開了」→ 不在線上的被關者是 JAIL.fx 的人像，不在 remotes，giftTap 點不到。新增 jailTap(rc)（giftTap 一開始先跑）：射線打到消波塊、牌子或人像 → 開「🧱 名字（禁閉中）」卡片，主委有「🔓 解除禁閉」，其他人只看罪狀。主委工具「🧱 禁閉名單」本來就能放人。

## 12/3 02:05 特效腳印、聊天室清單滑動（測試頁，未部署）
- 主委：「有貓腳印 就不會有人腳印了 其他腳印也是 有特效腳印就不會有人腳印」→ snowFootTick：頭飾的 HFX 有 foot（h_paw 貓掌帽、hat_catbell、hat_tiger）就不畫雪地鞋印。模擬器：沒戴走 6 m 留 4 個、戴貓掌帽 0 個。
- 玩家：「線上玩家可以看了 但不能滑動看下面的人」→ #crPanel 原本擋掉 touchstart 往上傳，頁面的 touchmove 守門（document，5399 行）拿不到起點，用舊座標判成橫向滑就 preventDefault；改成不擋 touchstart，#crLog/#crWho/#crMem 加 touch-action:pan-y、overscroll-behavior:contain。模擬器 CDP 觸控往上滑，清單 scrollTop 0 → 175。

## 12/3 02:15 deploy25（main 8b33737 → 9c04734，Cloudflare 建置 success）
- 主委「部署」：整份 audio-fix 放上。上線：畫面方向鎖、冬天雨天魚、點消波塊解除禁閉、特效腳印不疊鞋印、聊天室清單手機滑動。main 跟 audio-fix 一樣。

## 12/3 07:30 閃退紀錄 12/3 00:20–06:56（測試頁，未部署）
- 主委貼 140 筆。三個主因：
  1. 女神像（85,-250）、帳篷一帶 iPhone/Android/iPad 卡 5–12 秒，新程式 29–39 個，燈變 P7→P8、P9→P10（帳篷燈 #ff6608）。lightKeep 原本燈一超過預留就把預留加大（全世界的畫法重做）。改：預留不再加大；真的燈超過預留時，離鏡頭最遠的幾盞 visible=false（記在 LK.off），有空位再開回。模擬器多放 6 盞：仍是 P7、關掉 4 盞、LK.seen 0。
  2. 電腦一開遊戲「小鎮 2108/2734/1949/26408 ms」：鎮民／假人／機器人在背景格子建好前要路線，grid() 一次建完。改：tpath、TW.route 在 GRID 還沒好時，只有 walkTo（window.MZ_MEROUTE）會補建，其他人拿到 [] 下次再試。
  3. 「|snow1→|snow1crowd|snow1」：crowdMat（遠處人變淡紫）讓每個人的衣服帽子再編一份 crowd 版本，走進人多處 20–40 個新程式。手機平板（Q.phone||Q.lite）不再套這個效果。
- 還沒處理：大量 iPhone「kill」沒有卡住紀錄（多半是記憶體被系統關掉）；「其他玩家 5882 ms」（有人進來時建人物很重）。

## 12/3 08:00 手機記憶體：貼圖上限、記憶體走勢（測試頁，未部署）
- 主委：「為什麼網頁遊戲這麼容易沒記憶體 我看很多網頁遊戲畫面比我們好太多也不會這樣」。
- 量測（模擬器手機）：廟裡場景用到的貼圖約 358 張、估 356 MB；走一圈小鎮 436 張、約 498 MB。最大宗：模型（GLB，ImageBitmap）裡的 1024×1024 圖 54 張約 215 MB；文字招牌畫布 512×256 66 張約 44 MB。iPhone 正式站閃退前常見 tex 700–1000、geo 4000–5000（模擬器 340／2500），而且跟玩的分鐘數一起長。人物建了再丟掉不會漏（10 個 ×3 輪，貼圖 +21 只多一次）；離開小鎮區塊也會放掉。
- 改：手機平板（Q.phone||Q.lite）包住 gl.texImage2D：圖片／ImageBitmap 大於 512、畫布大於 1024 時，只把送進晶片的那份縮小（遊戲自己的圖不動，招牌重畫照常）；window.MZ_TEXCAP=[縮了幾張, 省多少 MB 未含 mipmap]。模擬器廟裡縮 14 張省 42 MB，到小鎮 21 張 63 MB（加 mipmap 約 84 MB）。畫面看起來差不多。
- 閃退紀錄：CRB.mt 每 2 分鐘記「分:貼圖/形狀@哪裡」（最多 9 筆），crInfo 帶 mt；crSend 時如果 msg 是空的（大部分 iPhone 記憶體閃退）就放「記憶體（分:貼圖/形狀@哪裡）…・最近新畫法 …」。下次主委貼紀錄就看得到是哪裡一直長。

## 12/3 09:20 房間聊天室、綁在原地、海邊瀑布、躺椅、陽傘、出廟收香（5acba28，worker 有改，未部署）
- 房間的 💬 改開新聊天室（body.cr-in 讓 #crPanel 在 .shx 之上；大視窗在房間裡改放上方，不擋下面選單）；離開房間移除 cr-in。
- 關禁閉多「🪢 綁在原地」：JAIL 項目 {k:"tie",x,z,r}，不占海邊 27 格；jailPos/jailRot/jailLift；jailRope() 木柱＋四圈繩子；worker /jail 收 k/x/z/r。
- 走路：站在不能走的地方時，搖桿原本完全不擋（所以有人一路走進海裡、爬上瀑布山頂）→ 只有往最近可走地面（offWalkTo，8 m 內）的方向才走；8 m 內都沒有就不擋。廟前海邊 shore−1.4 → −1.9。
- 躺椅：人在沙上（lift 沒套用），身體平躺 y .46、z .49，頭 rotation.x .6 靠斜背。
- 陽傘（廟前海邊咖啡桌、躺椅旁）傘面 noSnow：冬天傘頂被雪蓋白，花紋只剩傘下。
- 出廟（out-temple）自動放下香。
- 玩家雪橇（哈士奇雪橇 LF().sled）是「聖誕老公公的雪橇」大任務第 4 章送禮完成後才給，這個大任務還沒上線，所以目前玩家拿不到。

## 12/3 11:25 聊天篩選縮小、拿掉防洗頻、跑腿任務卡住（2908ce5，未部署）
- 玩家「撿流星可以換家具喔」被擋「殿內不聊政治」：原因是 fuzzyPolitics 同音比對（拼音）誤中人名。主委：只擋國民黨、民進黨、民眾黨、三黨人名、習近平、統一、台獨、髒話。FUZZY 清空、不再呼叫 fuzzyPolitics；BLOCK.politics 只剩三黨與三黨人名（拿掉選舉、總統、投票、川普等）；廣告詞清單不再檢查；加賴、電話、網址照擋；ALLOW 加統一超商、統一發票等。
- 防洗頻：floodCheck / peerFlood 不再擋同一句連發（只留 0.8 秒防連點、伺服器聊天室 0.9 秒）。
- 玩家 c9uj0veb7f「點燈阿伯第五盞當機、一直顯示任務未完成、阿伯不能再玩」：errAct 先存了第 5 站才結束任務，中間當掉重開後，xnTick 把任務接回來但已經沒有站可走，永遠做不完。改成接回來時如果全部完成就直接結束並給獎勵；放下的燈籠等物品延後 0.4 秒才放。模擬器：存 5/5 後重開 → e_lamp 記今天、任務結束。

## 12/3 12:45 小遊戲不積雪、開放前做到的聖誕任務記住（未部署）
- 主委「九天玄女八卦迷宮為什麼變白色的」：冬天的雪是所有 Standard/Lambert/Phong 材質共用的著色，小遊戲自己的畫面也被蓋白。uSnowK 在 miniOpen（小遊戲、商店、房間畫面開著）時為 0。
- 主委「一堆人能解還沒開放的任務 但任務好像不會成功」：XQ_DAY 還沒到的任務（點燈阿伯→提燈 12/05、第一次聖誕交換→槲寄生 12/05、冰釣聖誕襪 12/07、夾娃娃小熊 12/07…）做到時 xqGive 直接 return，等於白做。改成記在 xq.pd，跳提示「這個聖誕任務 12/05 開放，那天上線就會拿到」，開放那天第一次 xnTick 自動給；任務冊顯示「✅ 做到了，開放那天自動拿到」。累計型的（送包裹、打工…）本來就會在開放日自動給。

## 12/3 19:55 冰箱左右拉（未部署）
- 主委「冰箱還是很多人反映不能往左右拉」：全畫面的 touchmove（約 5414 行）遇到左右滑一律 preventDefault，只放行 input、.rm-list 等，冰箱背包魚清單 #fzTray 根本滑不動（模擬器手機滑 240 px：舊版 scrollLeft 0，新版 225）。改成能左右捲的元素（scrollerX）都放行。
- 電腦：沿著魚清單用滑鼠拖會捲動（FZS.pan），直的清單往上下、橫的往左右；滾輪在橫的清單上會左右捲。
- fzCell 原本少算外框，手機最右一欄被切掉、格子區 touch-action:pan-y 又拉不過去 → 改 gw−46，#fzScroll 改 pan-x pan-y。375／390／430 直式、844 橫式都放得下整排。

## 12/3 20:05 原地消波塊（未部署）
- 主委「原地的身上怎麼沒有消波塊」：k:"tie" 改成也用 jailTet()（JAIL_LIFT 一樣），只是位置是他當下站的地方；按鈕與名單文字改「🧱 原地消波塊」／「🧱 海邊消波塊」。jailRope() 留著沒用。

## 12/3 20:20 點名字互動、密語、定身（未部署，worker 有改）
- 主委「讓我能按聊天室人名 或是線上玩家人名 有互動功能 像是定身 拉過來那些 在外加一個密語…粉紅色…主委的千里傳音…只有該玩家看的到 他也能點密語對我私密回覆」。
- 聊天紀錄的名字（data-cid＝發話者 pid）、聊天室「線上玩家」的名字可點 → nameTap：在附近（remotes 有）開原本的 peerMenu；主委在 peerMenu 多 chairExtra（💌 密語、🧊 定身／🔥 解除定身）；不在附近時主委看到小卡（密語、定身、召喚）。卡片開在聊天視窗上面（body.sheet-top .sheet{z-index:80} 原本只有開過商店才有，現在一開始就有）。
- 密語：wspOpen → /wsp（主委帶密碼；對方 h1 收到 {t:"wsp",from,n,sp,x}）。聊天室裡粉紅色（CRM.wsp，只存在自己的頁面），玩家看到「💌 主委的千里傳音：…」點一下回覆；主委看到「💌 某某 的密語：…」。伺服器存 wsp:<玩家>={c:主委 pid,at}，玩家只能回給這位主委、6 小時內；1.5 秒一則。玩家回覆照聊天篩選。
- 定身：/pull 加 fz（1／0），被定的人 MZ_HOLD、不能走（重新整理就解除）。

## 12/3 21:00 煮好的菜看不到（未部署）
- 主委截圖：廚房「煮好的菜」每行是一大串「cook/ck0.webp」。COOK 的圖改成圖片檔後（c[1]=MZIMG(...)），這一列還把 giInfo(k).ic 當 emoji 文字放進 span → 改成是圖片路徑就用 <img>。

## 12/4 01:40 巨像旁蓋兩層樓住宅（未部署）
- 主委「把媽祖巨像旁的空地都蓋住宅 兩層樓的」。巨像在 (0,−65)、約 22 m 見方；巨像廣場 |x|<16、z −50…−84 留空。
- 新增 TOWNB 列（全部 fl:2，接在天后東村之後，舊房子號碼不變，新的是 lots 94–104）：gS（z −87.5 面向巨像，x −12.8／−6.5）、gN／gNs（住宅巷往西 x −13.9）、gV64n/s、gV84n/s、gV104s（天后新村巷子跨過大道 x −19.4）、gE1／gE2（巨像東邊 x 16.4，門朝廟）。新 district giantN、giantE 負責畫房子和門前步道。
- 北邊 z −117…−131 是西公園（冰池、涼亭、WALK 走道），沒蓋。模擬器走路圖：新房子都擋得住，巷子、步道可走。

## 12/4 11:55 巨像旁住宅重排（未部署）
- 主委「房子方向很怪 然後沒有路」。拿掉 gS／gV*／gE（門對著空地或別人的背面）。改成：西側巷弄往西延伸成真正的街（street −20…4，z −90…−84，有人行道，接天后新村大道），北邊 gRn（門朝街，背對巨像）、南邊 gRs 各 3 間（x −19.6／−12.6／−5.6，寬 5.4）；住宅巷 gN／gNs 往西到大道各 2 間（x −19.6／−13.4，寬 5.2）。共 10 間 lots 93–102。
- 注意：row() 的固定房子間距要 ≥ 寬＋0.9，不然中間會自動塞一間小房子。

## 12/4 13:50 閃退紀錄 12/4（未部署）
- 最多的一種：「pth[0][0]」／syncPeers 4914，iPhone、Android、電腦都有，幾乎都在 start。原因是 12/3 我把小鎮路線改成格子建好前回傳空陣列（TW.route/tpath），syncPeers 收到別的玩家位置時直接讀 pth[0][0]。planPath 回傳空的就改成 [[tx,tz]]（直接走過去）；其他呼叫 planPath 的地方也一起不會再拿到空的。
- iPhone 記憶體走勢：每進一家店（cvs-work、lfTackle、tw:drink、room）貼圖 +100 左右，離開不回來（店的畫面留著下次用）。SX.render 記下那次 o.render 畫過的場景，leaveMode 時手機平板（Q.phone||Q.lite）gpuFree：幾何、材質、貼圖都 dispose（CPU 那份留著，下次進去 three.js 自動重送），scene.environment／背景／render target 不動。window.MZ_GPUFREE 記放掉幾張。模擬器房間進出：每次放 22 張，再進去畫面正常。
- 還沒處理：別人進來時建人物很重（其他玩家 6–8 秒）、電腦進店第一次編著色程式 2–3 秒。

## 12/5 16:30 女神竿補發（未部署）
- 主委「LBH-ENCZ 這個玩家的女神釣魚竿為什麼沒出現？跟女神說話都是女神已經出現過了」。HANDLERS.lfGq 最後一步先存 gq.s=5、拿走和竿，女神升起→三句話（godSpeak）→ godGift 才給 rods|=32。中途關卡片／被殺就沒了；之後 goddess() 因 s>=GQ_N 直接走丟錢許願，一天一次「女神今天已經出現過了」。
- 新增 godOwed()/godOwe()：s>=GQ_N 且沒有 32 → 補 rods|=32、裝上（eqF 6）、跳卡片。goddess() 先檢查；LIFE 啟動 20 秒後也檢查（有卡片或商店開著就每 20 秒再試，最多 30 次）。模擬器：s=5、沒竿 → 自動補發。

## 12/7 17:40 聖誕三大任務補完上線（測試頁，未部署）
- 主委「完善聖誕節三大任務…讓任務能完整的讓玩家體驗 以及增加任務質感、流暢度」「把任務拉長一點」＋雪橇找麋鹿的新玩法、「聖誕老公公是找麋鹿不是哈士奇」、「一隻麋鹿在森林用蘿蔔引誘 另一隻在沙灘跟一隻哈士奇狗玩…哈士奇跟在後面也一起飛起來…玩家頭上會冒一個對話框「哈士奇..也會…飛嗎？」」。
- XQON0 加 polarbear、igloo、santa、reindeer、ldlist → 部署後三條大任務上線（倒數月曆 advent 還沒上）。主委本機 mz.xqlv 的 _on 仍優先。
- 新區塊（ldTick 掛上之後）：BQ（三條任務的步驟、獎勵）、bqNext（下一步一句話，任務冊／任務清單／卡片共用）、bqPills（步驟膠囊）、bqCard（每步完成卡）、bqFinale（三條結尾卡；名單的是 ldPage 畫自己名字的最後一頁）、bqBook（任務冊「🌟 聖誕大任務」）、bqOwe（做完沒拿到的獎勵補發，啟動 25 秒＋每 ~20 秒）、bqWho/bqMarkTick（NPC 頭上 ❗，黃＝找他、藍＝名單願望的鎮民；越遠越大）、igFin、sgFly（聖誕老公公雪橇＋兩隻麋鹿從玩家頭上飛走、星星尾巴，約 10 秒）。chDone 第 4 參數 {noCard,quiet}；xqGive 第 3 參數 quiet。各任務 S.tk＝這一步聽過了沒（❗ 用）。
- 雪橇第二步（sgablock，SGA）：S.dg 位元 1 麻糬、2 湯圓；S.cr 手上有蘿蔔；S.rp 麻糬停在哪；S.v=3（舊存檔第二步 dg 歸零）。東村小菜園 SGA_PATCH (133,−91) 橘色光柱、拔蘿蔔 → 手上有蘿蔔＋香味粒子；森林 (60,−162) 麻糬：5.5 m 內跟著走（沿你走過的點、3 m/s），離開 8 m 就停（記位置），走到山頂聖誕老公公 7 m 內就回來。沙灘：湯圓（SGA_RUN，11.5 m/s，固定的怪形狀路線，沙上有腳印）＋一隻哈士奇在後面追；離你 3.2 m 內 1.3 秒可按「💬 叫住湯圓！」→ 停下、鏡頭轉過去（window.MZ_CAMTURN：LIFE 裡的 camYaw 是另一個函式，不能直接改）、兩段對話 → 慢慢升空飛往山頂，哈士奇翻滾著被拉上去，玩家頭上冒「哈士奇..也會…飛嗎？」。山頂雪橇：回來一隻麋鹿就套上一隻，哈士奇坐在雪橇旁。兩隻都回來（且飛完）→ chDone 送麋鹿家具。舊的兩隻哈士奇＋肉乾（sgDogs）不再用。
- 其他：答應聖誕老公公後直接說下一步（不白等一天）；擲筊用真的筊杯 throwJiao；送禮 5 分鐘（EVE_S）、點上面是禮物盒；雪橇在最後一份禮物送到時就給。大白：交雪球後釣的魚就算、疊雪磚提示幾分鐘天黑（bqNightIn）、找冰塊一天一次改送 6 雪球、完成時雪屋噴雪。名單：/ 9、每天 3 頁一張卡、提醒點燈阿伯傍晚才出來。
- 模擬器（手機 390×844）：任務冊、大白頭上 ❗、大白完成卡、蘿蔔菜園＋手上蘿蔔、麻糬跟隨／走失／回山頂、湯圓＋哈士奇跑、叫住對話、升空＋頭上對話框、山頂麋鹿一隻／兩隻、擲筊三聖筊卡、送禮禮物盒、雪橇飛走後完成卡、名單每日卡與結尾名單頁、任務清單 都看過。視窗是深色，卡片用半透明底。

## 12/7 19:45 聖誕大任務測試面板（測試頁，未部署）
- 主委「製作測試模式讓我測次這三個任務」。入口（只有 me.sp）：任務清單「🧪 大任務測試」、任務冊「🌟 聖誕大任務 🧪 測試」、主委工具「聖誕任務 → 大任務測試」。HANDLERS.bqTest。
- 面板（bqTest，BQT_ST／BQT_GO／bqtGives）：三條任務切換；目前步驟（bqPills＋bqNext）；跳到任何一步（bqtJump：設 ch/st/dg/pg… 和 day=昨天，雪橇會清掉麻糬、菜園、沙灘跑者重建，取消送禮；名單重建光柱）；傳送（bqtGo：nearWalk 找站的地方、面向目標、MZ_CAMTURN；商店用 window.MZ_TWST）；直接給東西（bqtGive）。
- 設定 BQX（localStorage mz.bqtest，原本名稱 BQT 跟疊漢堡的 BQT=100 撞名才改）：skip＝不用等明天（chReady 多一個 bqtSkip()；ldElf、名單許願、ldTick、xqShopAsk 原本直接寫 day<today() 也改用 chReady）、sheng＝sgJiao 必定聖筊、k＝上次看哪一條。晚上／白天切 window.MZ_TOD（.7／.2／刪掉）。bqNightIn 改照 MZ_TOD 算。
- 第一次打開把 ig/sg/ld、雪球、木頭、雪橇存到 mz.bqbak；「恢復原本進度」放回、清掉 BQX 和 MZ_TOD。測試時拿到的家具、聖誕裝、聖誕帽不收回。
- 模擬器手機：面板三頁、跳步、傳送到菜園（可拔蘿蔔）、給蘿蔔後傳送到麻糬（會跟）、大白晚上有疊雪磚、名單第二批傳送到下一頁 1.7 m、擲筊必聖筊三次到找鈴鐺、恢復後三條回 0、沒有錯誤。

## 12/7 21:10 雪橇任務改版、大白疊雪磚改小遊戲、可愛聲音（測試頁，未部署）
- 主委 20:09「雪橇任務 胡蘿蔔 改成玩家自己要在花圃種…手上拿的蘿蔔模型長得很怪…麋鹿誘引範圍大一倍 在山路…離很近她也會往回跑…沙灘…路線在亂一點 還要能叫到的距離近一點…撿到雪橇鈴後應該要送回去給聖誕老公公 然後接下送禮任務 五分鐘倒數要出現再遊戲裡面 失敗的話要上去重接 成功後 回到山上聖誕老人那 他會慢慢的往上飛盤旋離開 並送任務獎勵…聖誕樹下是玩偶不會說話」、20:10「哈士奇雪橇 往上衝 再高１／３ 速度快三倍 降落慢1/2」、20:16「送禮物光柱 高一點」、20:38「北極熊聲音要可愛一點 小叮鈴也是」「借工具 冰塊改成跟60風飲料店」「疊雪磚任務改成像疊漢堡的任務…疊超過五十層就成功」（附背景圖、10 塊冰磚圖）。
- 蘿蔔：SB.xcarrot（SEEDS 外另加，花店不賣），圖 public/garden/xcarrot-0..3.webp（白蘿蔔圖改色＋第 3 階段閃光）。sgStep("dogs") 給種子（xcarSeed）；xcarState()＝hand/ripe/grow/seed/none；花圃收成 xcarrot → SG().cr=1。sgaPatch 不再出現。手上蘿蔔 sgaHand 掛 meAv.hands[1]。
- 麻糬：SGA_R 11、SGA_LOSE 16、hypot(d, dy×0.6)；跟隨時找身邊最新的足跡點切過去，5 m 內同高度且中間可走就直接走向玩家；遠於 9 m 走 4.2 m/s。
- 湯圓：SGA_RUN f 加 7t、9t 項，中心 (4,79)（模擬器 601 點全在可走沙上）；nearT 2.2 m／0.25 s。
- 雪橇鈴：撿到 S.st=3（sgAct），山頂對話「🔔 把雪橇鈴交給聖誕老公公」→ chDone(santa)。送禮：山頂 sgTalk ch3 → errStart("eve")；全部送到 → S.st=1 存檔；時間到 XN.err=null、Q.er=null、提示回山頂重接。山頂 ch3 st1 →「🎅 聖誕快樂！」(eveok) → chDone、LF().sled=1、sgFly：山頂那組雪橇（SGW.team）原地盤旋上升 16 秒（半徑 2→18、升 58 m、繞 1.2 圈、星星尾巴），MZ_CAMTURN(yaw,pitch) 讓鏡頭跟著；結束後 SGW.santa/team/top 清掉、bqFinale("sg")。sgProps 在 ch<4 都放山頂聖誕老公公。
- 送禮倒數框 #eveBtn（.guide，在小鎮指引下面）：eveHud() 每格更新，最後 60 秒 .hurry 紅色跳動、送完 .done 綠勾；按了開任務清單。errBeams 的 eve 光柱 24 m、寬 .5、fog:false。
- 人偶：sgTalk 只在 sgNearSanta()（山頂 4.2 m）時是聖誕老公公，其他地方是 sgDoll()（XVOICE 人偶 0＝不出聲）。側邊鈕「👀 聖誕老公公人偶」。
- 往上衝 sledHopTick：H×16/9、1 秒上升、下降係數 3.5。
- 聲音：babble(d,p,cute)、MZ_BABBLE 第三參數；XCUTE 大白、叮噹（大白音高 .62→1.12、叮噹 1.62）。
- 冰塊機：xqShopAsk tw:drink；xqShopBtns 等待改到 12 秒（飲料店角色先講一段話）。
- 疊雪磚 igsStart(win)（igloo/bg.webp、igloo/ice0..9.webp；放在 HANDLERS.igStep 後）：疊漢堡規則，左右晃、點按放下、偏離 > 磚寬 42% 滑掉；畫面跟著牆上下左右；天空隨高度變夜空、有雪；10/20/30/40/45 大白加油；50 塊成功 → chDone(igloo)＋北極熊＋igFin；失敗卡「再疊一次」。免費、不限次數。
- #tgBtn[hidden]、#eveBtn[hidden] 加 display:none!important（.guide 的 display:flex 蓋過 [hidden]，小鎮指引做完一直在）。
- 測試面板：sg 步驟多「送回雪橇鈴」「送完回山頂」；傳送多「我的花圃」；給「蘿蔔種子」「花圃蘿蔔馬上長好」；ig 傳送「60風飲料店」、給「直接玩疊雪磚」。
- 模擬器手機：花圃種／收成蘿蔔、手上蘿蔔、麻糬 9 m 會跟、湯圓叫住只在 0.5–2.2 m、雪橇鈴送回、送禮倒數框、送完回山頂、盤旋飛走、完成卡、飲料店借冰塊機、疊雪磚 50 塊成功／滑掉失敗、提示框隱藏，都看過。

## 12/7 22:30 閃退修正、雪屋舞台、企鵝造型、背包坐騎、好孩子名單修正（測試頁，未部署）
- **閃退**（主委 21:43 附 12/7 13:44–21:32 共 150 筆）：打彈珠那幾筆是同一台 iPad 玩 20 分鐘被 Safari 關掉、貼圖數穩定；走動被關的多是 iPhone、貼圖 600–800、線上 20–37 人。正式站仍是 12/4 的 deploy33，所以不是新程式造成，是人變多＋小遊戲時記憶體太滿。改了：
  - MINI3D／mini3d()（DRES 旁）：gameLayer 開著時 applyDPR 把 3D 解析度設 .25（關掉自動回來），frameCap 回 10（SHOPX 商店模式除外），perfSample 不量；保險：每 1.5 秒若沒有 body>div.mini 就歸零。
  - dprBudget()：Q.phone（含 iPad）3D 畫面 ≤ 170 萬像素（iPad 1.5× 原本 320 萬）。
  - gameLayer 畫布 ≤ 240 萬像素。
  - tone()／noiseBurst() 播完 onended 斷開節點；noiseBurst 的雜訊按長度只做一次（NOISEB）。打彈珠撞釘聲每顆珠 90 ms 一次（原本 30% 機率每次碰撞）。
  - FIG：iPhone/iPad 同畫面真人 14、全部 24（其他手機 20／32）。
- **雪屋**（主委 21:08）：xmMyIgloo 拿掉門口黃圈（inner 圓片＋warm）；xmIgStage 室內：暗紫內襯（開門的半球）、8×8 跳舞地板（畫布每拍換花樣）、鏡面球＋6 道彩色光錐＋落點光斑、彩帶 Points、舞者背光、門外雪地彩色光暈；xmIgStageTick 只在 45 m 內動。兩隻企鵝 A.ig 放進屋裡跳舞（xmPgDance：每 8 拍換彈跳／側步／轉圈／跳躍，左右對稱）；大白跟著點頭。window.MZ_BEAT（catsong 160 BPM、第一拍 .31 s）；musicTick 小鎮分支：MZ_IGPARTY 且離雪屋 10 m（離開 13 m）播 "cat"；trkPrime 22 m 內預備。
- **寵物企鵝造型**（主委「…貓咪的造型可以換成企鵝 在貓咪介面裡面可以切換 企鵝睡覺直接手打開趴在地上 挖東西動作你做一下」，21:42「企鵝請用於本就有的企鵝模型」）：p.pg；petSkin(p)＝PG_COAT(50) 當 pgOK()（雪屋任務完成）且模型好了；pgLoad 用 loadShared("xmas") 的 penguin mesh，pgBuild 自己算骨架權重（身體、頭、兩翅、兩腳），pgRigMake 做 SkinnedMesh（×3.4，跟貓的 rig 介面一樣：root/body/mesh/B.Head_1/P）。catRigPose/catRigApply 看 c.pg 走 PG_ANIM／pgApply。趴睡 PG_SPRAWL（loaf/side/belly/curl 都是）：肚子貼地、翅膀往兩邊張開；dig：前傾、兩翅輪流往前撥。catEnt／homeCat／iglooCat／遠端貓（pc3 送 51、收 51）都用 petRig；catReskin 換造型就地換身體。貓咪介面多一顆「🐧 換成企鵝造型／🐱 換回貓咪造型」（catPg）。iglooCat 隨機花色修成 0–10（沒有 cat-11）。
- **背包坐騎**（主委 21:27）：背包分頁「坐騎」（BAG_CAT lf:mt_*）；MOUNTS 腳踏車、哈士奇雪橇，沒有的灰掉並寫怎麼拿；LF().mt 選擇（mtCur：沒選時有雪橇用雪橇）；動作欄只出現選的那個按鈕（兩個都在 204px，滑翔鈕改 252px）；騎乘中換坐騎直接換上去。格子標籤 e.onTx（使用中／騎乘中）、e.lock 灰。分頁「任務物品」改「任務」放得下 6 個。
- **好孩子名單**（主委 21:31、21:42）：梯子改 A 字（兩半往內靠），i===3 只先放紙，按「🪜 爬梯子把紙拿下來」才 mkLadder 彈出來（0.45 秒長高）再爬；爬前 bikeSet(false)/sledSet(false)。第 7 頁石燈籠改到森林步道石燈籠 (55,−155)，光柱就在燈籠、紙夾在燈箱前後兩面。點燈阿伯拿掉 when（整天都能說話、確認願望；白天只說傍晚再來點燈，不給點燈跑腿），提示文字拿掉「傍晚才出來」。獎勵加姜太公護符：ACC.jtgfu（slot "charm"，加在 ACC 最後，取回碼位元順序不變）、jtgIcon() 畫黃符、jtgOn() 時 fishLeft 多 20；ldEnd、bqOwe 補發、BQ.ld.rw、完成提示都加上。
- 模擬器：iPad 1032×1376 開打彈珠 3D .25×、10 fps，關掉回 1×、60；雪屋門口近看／遠看（白天、晚上）；企鵝寵物跟著走、各姿勢、貓咪介面切換鈕；背包坐騎頁、動作欄只有雪橇鈕；梯子按之前沒有、按了出現 A 字且自動下腳踏車；石燈籠頁；點燈阿伯確認願望鈕；ldEnd 給護符。沒有錯誤。

## 12/7 23:15 姜太公護符圖示（測試頁，未部署）
- 主委 23:11 給一張 20 個飾品圖示（4×5），「左邊鈴鐺上面那個魚的是姜太公護符」＝第 3 排第 2 個紅鯉魚。裁出來（原圖就是透明底）存 public/acc/jtgfu.webp（160×160），bic("jtgfu") 改用它；畫的黃符 jtgIcon 拿掉。publish_prep PACK_FILES 加 acc/jtgfu.webp（測試頁檔數有上限，打包進 img-pack）。其他 19 個圖示還沒用，等主委說用途。

## 12/7 23:45 名單獎勵、護符防洗、聖誕套裝特效、名單分天、舞池球燈（測試頁，未部署）
- 主委 23:25：「聖誕帽留著 玩家如果有了 就送十枚扭蛋幣」→ ldEnd：已經有 h_xsanta 就 bag.gacha+10（toast），沒有才 giveAcc；BQ.ld.rw 註明。
- 「確保姜太公一天只會增加一次 20次釣魚次數 不要被重複洗次數」→ jtgBonus()：今天第一次戴著時寫 fishDay().jb=1，之後當天固定 +20（拿下、再戴都不會再加）；fd 每天換新。
- 「整套的聖誕裝穿上去後 聖誕帽特效會取消 改成移動時後面會有發光雪花特效飄散」→ hfxTick：頭飾 h_xsanta 且 look[3]===28 時改用 HFX.h_xset（只有 fn：走路時每 0.065 秒在身後 0.3 m、高 0.45–1.5 m 放 XFLAKEG 發光雪花＋光點，慢慢往後飄、往下落、散開 1.5–2.3 秒）；原本頭上下雪點、往後噴的雪花火花都不出。別人看也一樣（看 look）。
- 「好孩子名單是一天三張 要分三天才能完成」→ 一般玩家本來就是一天一批（chReady＝S.day<today()）；主委測試開著「不用等明天」（BQX.skip，存在 mz.bqtest）才會一天做完。ldBeams 多加 !chReady(S) 保險；測試開著時完成一批會跳提示說明。
- 「白熊任務再加上贈送一個家具 雪屋裡面的舞池球燈 會有光束特效」→ 家具 xmas37 改成「舞池球燈」（原本是已下架的結冰池塘，沿用它的編號，取回碼的家具位元順序不變；xqId("discoball")→xmas37、XQON0 加 discoball）。model() 用 discoLamp() 程式做：底座、桿子、鏡面球、6 道彩色光錐、球上閃光；房間 o.update 加 discoTick：光錐轉、擺動、跟 160 BPM 一起亮、地上 6 個彩色光斑（2.4 m 內）。thumb-xmas.webp 第 37 格換成畫的鏡面球圖。雪磚 50 塊成功時 xqGive("discoball")，bqOwe 補發，BQ.ig.rw 加。window.MZ_DISCO 測試用。
- 模擬器：房間擺舞池球燈（光束、地上光斑）、聖誕帽＋聖誕裝走路身後發光雪花、ldEnd 已有聖誕帽 200→210 扭蛋幣、名單 S.day 未到時沒有光柱／之後 3 根。

## 12/7 23:55 舞池球燈吊天花板、取回碼家具編號（測試頁，未部署）
- 主委 23:43「球燈是裝在天花板的 光束要大一點長一點」→ xmas37 改成小件（0.40×0.25×0.40、s：不擋路、可放桌上）；model() 不走 done() 的縮放置地，discoLamp 做成吊燈：金色吸頂盤、鏈條、鏡面球（dHang），discoTick 每格把 dHang 放到天花板下 0.62 m（扣掉疊放高度、大小縮放），6 道光錐每格拉長到剛好碰到地面（底半徑約 0.52 m、角度 0.12–0.72 擺動），地上光斑跟著變大。
- 「取回碼家具修正」：pack0 擺出來的家具編號原本 8 位元，聖誕家具（232 號以後、超過 255 的）都被截成 255。改成低 8 位照舊，lookCode 最後（第 2、3 隻貓後面）加：1 位元旗標＋件數 6 位元＋每件高 2 位元（只有有超過 255 的才寫）；readCode 讀到就補回並過濾。舊碼最後沒有這段，讀到 0 就不動。模擬器：床 8、大雪屋 233、舞池球燈 268 → 取回碼 → 讀回 [8,233,268]。家具持有數（inv）是照 FURN 順序 2 位元、沒有件數，所以 FURN 不能再往後加新家具（加了舊碼會錯位）；要加新家具時要先改格式。

## 12/8 00:10 玩家送禮：昆蟲、魚、挖到的東西，離線也收得到（測試頁，未部署；worker 也改了，部署才生效）
- 主委 23:47「新增贈送昆蟲 魚 及挖掘到的道具 並且增加離線也能贈送 玩家上線時會收到通知」。
- worker：Lobby 新端點 /pgift（PROFILE_PATHS 加上，有 x-uid）。peek:1 只查 ID 是誰（回 name）；送出：寄件人要有存檔（P:），收件人用 I:pid 找（找不到 nouser、自己 self）；it 最多 10 行：["b",蟲,n]、["d",挖到的,n]（n 1–20）、["f",魚,1,公分]；PGD:uid 每天（台灣日）20 次（limit）；收件人 G: 裡等著的玩家禮物最多 40 份（full）；寄件人名字從他的存檔讀（snapInfo），不信任前端；存進 G:owner {kind:"pk",it,from,fid}，giftping {to}（線上的人馬上收）。主委 /gift 的 G 保留改 80 筆。同一人 1.2 秒內再送回 slow。
- 前端（LIFE「🎁 玩家送禮」）：點玩家 → 🎁 送禮（主委仍是原本的主委送禮）；背包多一格「送禮給玩家」，每隻昆蟲、每種挖到的東西、每種魚的詳情都有「🎁 送給玩家」（帶著那樣東西進去）。選人：這一殿的玩家、最近遇到的玩家（mz.pgMet，每 45 秒記同殿的玩家、送過或收過禮的，最多 24 位）、輸入玩家 ID（先 peek 確認名字）。選東西：昆蟲／魚／挖到的三頁，點一下加一個（同一樣最多 20），魚一條一條選（顯示公分），最多 10 樣；伺服器回 ok 才從背包扣。挖到的 special（聖誕金鈕扣、聖誕卡）不能送。
- 收禮：giftFetch 把 kind "pk" 收集起來交給 LIFE.pgGot：每行再檢查一次（不認得的跳過）放進背包（魚可以超過 40 條，卡片會提醒要先賣才能再釣），排進禮物卡佇列，一張卡列出每個人送了什麼，不會自動關，只有一位寄件人時有「🎁 回禮」。上線時 ws 連上 3 秒後 giftFetch，所以離線時收到的會在上線時一起跳出來。
- 測試頁沒有伺服器（!USE_CF）：輸入 ID 直接過，送出＝從背包扣掉、1.2 秒後當成自己收到（看卡片）。
- 模擬器：背包入口、選人、輸入 ID、三頁選東西、送出扣掉、收到加回、兩人合併卡片（$coins、未知種類被擋掉）、回禮、玩家選單按鈕。worker 用 node 假 storage 測：peek、self、nouser、送出、slow、limit、nosave、/gifts 取回。

## 12/8 07:03 deploy34（main 0aef45d，Cloudflare 建置 success，worker 一起上）
- 主委 00:11「部屬」。整份 audio-fix（到 40a46c8）放上：閃退修正、聖誕三大任務上線＋測試面板、雪橇任務改版、疊雪磚、雪屋舞台、企鵝造型、背包坐騎、好孩子名單修正、姜太公護符、聖誕套裝特效、舞池球燈、取回碼家具編號、女神竿補發、玩家送禮（/pgift）。

## 12/8 07:40 地名：小地圖、大地圖、進入區域提示（測試頁，未部署）
- 主委「小地圖上標示一下什麼東部溪谷 公園等所有地名 並在進入該區域時短暫顯示區域名稱」。MMAP 裡加：
  - AREAS（照順序第一個符合的）：廟前沙灘、廟埕、正殿、後殿、禪院、商店街、禪房・溫泉（z > −50.5）；天后山頂、女神泉、天后山、西山、女神谷、南岸森林、大河、東村小溪、天后東村、天后新村、西公園、河濱公園、鎮口、巨像廣場、大街、住宅巷、美食廣場、老街。界線抓自舊程式：placeOf、BUG_AREA、MSPOT、TOWNX 註解（鎮口 z −52…−73、老街 −73…−81、小吃廣場 −90…−100、住宅巷 −105…−111、河堤公園 −117…−131）、天后東村 x 87–133、天后山圓心 (66,−212) 半徑 44。window.MZ_AREA(x,z)。遊戲裡沒有「東部溪谷」這個名字，東邊的溪用遊戲原本的「東村小溪」。
  - ALBL 地圖標籤位置；drawAreas 畫在小地圖（9px，避開下方「地圖・導航」和右上時鐘）和大地圖（12px，在地點圓點底下）。
  - 進入區域：每 0.4 秒看一次，同一個新區域連續兩次才算（邊界不閃）；同一個名字 30 秒內不再出現；載入後 9 秒內、「正在前往…」遮罩、商店／房間、開著面板時不出現。#areaBan：上面小字「天后宮／天后小鎮」，大字霞鶩文楷，左右金線，淡入淡出 2.7 秒。位置從畫面 30% 往下找，避開按鈕、卡片、toast 和自己的角色（角色腳到頭上 2.3 m 投影），手機直式長名字會在右側按鈕下方。
- 模擬器：區域分佈圖、小地圖四處、大地圖、手機和電腦的提示位置、走路跨正殿／後殿。

## 12/8 09:20 閃退調整卡合一、店家休息時間、黃金鍬形蟲／冰之錦鯉／聖誕襪（測試頁，未部署）
- 主委 08:28「統整一下因為閃退重登後 出現的降效能面板…全部統一成一個 並且小字寫上調整原因及調整後差別」。原本：#viewAsk（視野，DOM 好 3.5 秒、上方）＋ kqCard 或 cutCard（載入後）＋測試頁 #crashNote。改成 crashCard（載入完成後一張 .crc）：
  - CRUI {on,safe,view,prev,ctx} 在閃退分支記下（不再自己開面板）；KQ.say → 🎨 畫質（省電／低配／原本）、CUT.say → 👥 其他人物（減少一半／全部關掉／全部顯示）、ctx → 🖼️ 圖片大小（Q.safe 兩小時；「不用」＝ mz.crash 歸 0）、CRUI.view → 🔭 視野範圍（很近（建議）／近／不變；跟以前一樣 6 小時問一次）。每列：選項、「原因：」「調整後：」小字（依選的那個變）、會不會自動恢復。按「好」才套用，有改才重新載入（按鈕文字會說）。按鈕黏在卡片底部。測試頁（!USE_CF）把「上次關掉前的狀態」收在卡片最下面可展開。
  - 報紙等這張卡關掉才出來。kqCard、cutCard、viewAsk、crashNote 都拿掉了。
- 主委「很多NPC只有半夜才會下班出現…中午12-1300 下午17-1800 晚上20-2100 一個小時的休息時間 店家會休息 全部NPC會休息出來散步 時間快到時再走回去上班」：
  - BREAKS [[12,13],[17,18],[20,21]]（台灣時間，twHour，主委測試時鐘也吃）；isOpen：有 HOURS 的店（小鎮 11 間有店員的店）在休息時段一律關 → 店員照下班邏輯從店門口出來在鎮上散步、可以聊天送東西。brkHome()＝最後 4 分鐘：npcTick 讓外面的店員 o.go="work" 走回店門（npcGo，偶爾說「要回去上班了！」），到門口 1.3 m 或 75 秒就收掉，這段不再生出來。休息卡：「休息時間：每天 12:00–13:00、…」「現在 12:30・小安和阿哲出來散步了…30 分鐘後回來上班」。店員下班台詞第一組改成函式（休息時段說「休息時間，出來走走透透氣」），talk() 支援函式台詞。廟裡的服務處等不是 HOURS 的店不受影響（參拜指引不會卡）。
- 「黃金鍬形蟲一直抓不到」：森林晚上的蟲池裡權重 0.15／約 47 → 每 300 隻才 1 隻，普通網 8%、兩次機會。改：golden、goldcicada 生成權重 ×6（約 1/50）；NET_RATE 傳說欄 .08/.25/.5 → .18/.4/.65；森林步道外、附近 14 m 沒樹時爬樹類的蟲以前直接不生，現在找 30 m 內的樹（模擬器強制生 40 次成功 31）。
- 「冰池第四條魚」＝冰之錦鯉（傳說＋下雪才有，下雪天每 80 條冰池魚約 1 條）→ fishW 對 icekoi ×8（約 1/11）。「襪子」＝冰釣聖誕襪：每條冰池魚 3%（平均 33 條，超過一天上限）→ 10%，且累計第 12 條冰池魚（XQ().c.ifish ≥ 12）一定給。
- 模擬器：兩種閃退（3D 被收走、剛開就被關）各一張卡、切選項、按好寫入 mz.kq／mz.view、375×667 按鈕黏底；12:30 飲料店休息卡、店員外出、12:58 全部走回、13:06 開門；森林夜晚生黃金鍬形蟲。

## 12/8 09:35 機率再調（測試頁，未部署）
- 主委 09:06「六倍太高了吧 150隻出一隻就好」：bugSpawn 的 bw 改成 golden／goldcicada 的權重＝同一池其他蟲權重和 ÷149，不管季節、池子怎麼變都剛好 1/150（森林晚上原本 1/314、白天金蟬 1/513）。捕捉率 18/40/65% 沒動。
- 「冰之錦鯉 改大概30條出一條」：fishW icekoi ×2.86（基本釣竿下雪天 1/30；好釣竿的稀有加成會再高一點）。
- 「聖誕襪改成5% 累積超過25條沒釣到 下次就會釣到 更新後開始計算」：XQ().c.stk 從這版起每條冰池魚 +1（還沒拿到襪子時），5% 或 stk>25（第 26 條）給。之前的 ifish ≥ 12 保底拿掉。

## 12/8 09:22 deploy35（main fc3b160，Cloudflare 建置 success）
- 主委 09:18「部署」。整份 audio-fix（到 0678b2d）放上：小地圖地名＋進入區域提示、閃退調整卡合一、店家休息時間、黃金鍬形蟲／金蟬 1/150、傳說昆蟲捕捉率 18/40/65%、冰之錦鯉 1/30、聖誕襪 5%＋25 條保底（c.stk 從這版開始算）。worker 這次沒改。

## 12/8 09:50 假人也能送禮、收禮後掛機（測試頁，未部署）
- 主委 09:28「送禮物選項 假人也有嗎 不然人家很容易判斷是不是假人 如果玩家送禮物給假人 假人先假裝不動 5～10分鐘後再動」。原本只有真人（remotes）點得開，假人點了沒反應。
- MZ_FAKE（PEER 旁）：fakeList()＝廟裡有名字的 bot（npcs isBot、沒在離開）＋鎮上 LIFE.crowd.list；fakeId(av) 給 "fk"+8 碼並記在 FKP；peerAv(id) 先找 remotes 再找 FKP；isFake；fakeAfk(av)：gAfk＝現在＋300–600 秒，廟裡的 bot 停掉動作改走 {afk} 步驟，鎮上的在 tcTick 直接停住。
- giftTap 也對假人做點按判定 → peerMenu（改用 peerAv；假人：一般玩家看到的跟真人一樣：跟隨、🎁 送禮、丟雪球；主委看到標題「（假人）」、沒有主委送禮／拉過來／關禁閉、附一行說明）。跟隨、丟雪球、pPGift 都改 peerAv。
- 送禮：pgWho「這一殿的玩家」把假人混進去（依名字排序）；pgSend 對假人不打伺服器：0.5–1 秒後扣背包、toast「已送給 X」、fakeAfk；LF().pgN 每天計數（真人送成功也 +1），假人也受 20 次上限。假人不進「最近遇到的玩家」。
- 掛機中：廟裡的不會被系統叫走（人數調整跳過 gAfk）、不跟著放煙火。
- 模擬器：點畫面上的假人開卡片、送瓢蟲 3→2、gAfk 456 秒、15 秒內位置不動；送禮名單混著假人。

## 12/8 10:20 夢見島・遊戲小組評估（只寫文件，沒改程式）
- 主委 09:39「琢磨一下之前的夢見島 看一下操作模式 遊玩狀態 趣味性 帶入感」。實際在模擬器走一遍（翻船過場→上岸→採集→合成），寫成文件「夢見島・遊戲小組評估」：https://claude.ai/artifact/TmQiyhXGzucoheKbfDDc87
- 重點：翻船過場好；之後又跳一次廟的載入畫面、島上有冬天的雪和聖誕燈、鎮上按鈕和 999,999 金幣還在、沒有地圖、合成清單太長（木筏要約 60 纖維＋20 木頭）、飢渴沒有後果、沒有阿海／故事線／島上專屬魚蟲／瓶中信；效能約 35 萬三角形、156 張貼圖，超過企劃目標。
- 文件最後有 12 項改動（短期 1–6 約 4 天、中期 7–12 約 2 週）和 3 個待主委決定的勾選：島上要不要跟著冬天（小組建議不要）、短期項目先開給玩家還是等故事、第二次出海要不要先免費。

## 12/8 14:40 夢見島 v3（bb77e88、406db69、46ad251 之後，測試頁第 252 版，未部署）
- 主委 11:34 回評估文件：「不過冬天 故事做完才開 不用免費 其他依照你說的改 特有魚十種 特有蟲十種」。故事照主委 11/30 的決定（tools/team/isl/decisions.md：守燈人明叔、黑狗小黑、狗狗廟、小小黑、修燈塔點燈），不是評估文件裡較早的「阿海、香爐嶼」。
- 島上不過冬：WX 的雪、雷雨、雨聲、霧色、雨傘、snowCapture 都看 ISL.on；setOn 把 WINTER.uSnow 設 0（enWhy 那行也改成 SX.on||ISL.on）。島有自己的天氣（S.wx：晴 50／陰 30／雨 20%），放進 MZ_WX，每個島上早晨（tod 過 .97、或睡醒）換一次；晴天水分掉快 ×1.15、雨天 ×.8。
- 一個轉場：zoneVeil 在島上加 .isl（霧、海、漂流木板的載入畫面，標題「夢見島」）；翻船過場和 veil({waitZ}) 都等 zonePack 載完才掀開。
- 島上的樹：IS 裡 itGeo/itBuild（闊葉樹、榕樹〈氣根〉、芭蕉、蕨類，程式畫、頂點色、一種一個 instanced），取代小鎮的 LPT 圓樹；userData.xz 讓砍樹照舊。故事地點周圍（CLEAR）不長樹、椰子樹、岩石。
- 島上介面：body.isl-on 藏掉今日、任務、表情、換造型、背包（幣）、其他玩家、隱藏介面、收起、公告、騎車、雪橇、挖寶等；留目標、飽足水分天氣、背包・製作、🗺️ 地圖、聲音、設定、（非第一次）聊天。toast 在島上移到 268px（橫放手機改到右下），#islLine 在 40%（橫放在右上）。
- 少找少算：quickEat（低於 35 直接跳吃喝鈕）、ringsAll（9 m 內可撿的都有淡光圈）、nearHint（目標下面「附近：…」、大岩石／水潭給方位與距離）、ropeShort（繩子不夠自動先搓）、製作清單排序＋「📜 目標」標籤。草叢 3 纖維；草屋 6/8/3、木筏 8/6/4。歸零 3 分鐘昏倒（faint：醒在草屋前或沉船灘，掉兩樣材料）。
- LINES：第一次喝椰子、石錘、石片、生火、刺魚、吃烤魚、工作台、砍樹、睡醒「第一天。我還活著。」、木筏「你一個人，也可以過得很好。」（S.fl；第一次 lineTick 把已經做到的記起來不補播）。
- ISL2 模組（ISLE 後面）：聲音（風、白天鳥叫、晚上蟲鳴、營火劈啪、浪聲照離岸距離）、地圖（S.vis 25×25 格，走過才畫，山頂瞭望點一次全開，MARKS 標發現的地點）。
- 特有魚 10（FISH 最後，w:"isl"，第 13 欄 iw：sea/pond/fresh；夢見魚 need "lit"）：pool 對 isl 另外處理、findWater 設 MZ_ISLW。特有蟲 10（BUGS 最後，第 11 欄 "i"，區域 isle；燈塔蛾要點燈後）：bugSpawn/bugGround/bugTick 在島上可用；圖用 emoji 畫（bugPicOld），等主委的圖。椰葉捕蟲網（工作台，40 次）；島上抓蟲扣飽足水分。木矛刺到的魚會抽島上的種類記進圖鑑（MZ_ISLSPEAR）。FISHM/BUGM＝小鎮圖鑑，FISHI/BUGI＝「🏝️ 夢見島」分頁（islDex，含挖到的收藏和日記）。帶回：第一次全部，之後每趟 10 隻（MZ_ISLTAKE、S.tk）。回小鎮後（S.back）威利收島上的魚、小潘收島上的蟲，各每天 15 隻、一隻一隻賣，不會被放生；釣具行、小潘原本的賣法跳過島上的。
- 故事（ISL2）：燈塔（北岬 6,-70）、小黑的小廟（-9,-63）、明叔的舊屋（18,-61）、山頂瞭望點（22,-30）、山腳的洞（26,-13）、瀑布（5,-30→-4,-27，可接乾淨的水）、兩塊刻字石；九張日記（PAGES，七張在地點、一張小小黑挖、最後一張點燈後）；小小黑（husky 模型染黑、縮小；第一次生火後靠近燃燒的營火出現，餵魚後跟著你，聞到 DIGS 會跑去挖：三個燈塔零件、一張日記、六樣收藏）。廟可以放魚當供品（當天飽足水分 ×.9）。Q 加 5 步：找燈塔→敲開門口（5 下）→三個零件→椰子油（營火、椰子 6）＋燈芯（草纖維 6）→天黑點燈；燈室可「坐著等天黑」。點燈：鏡頭看燈塔、光束轉、小小黑叫、最後一頁、獎勵。
- 獎勵：稱號 52「守燈人」（islKeeper：點過燈或有迷你燈塔）、家具 isl01 迷你燈塔、isl02 慈航木匾（程式做，FCAT「夢見島」只給去過島的人看到）。家具存進取回碼：FURN0=274，之前的照舊在原位置，274 以後的件數放在碼的最後一段（RM.packX／readCode 最後）。
- 入口：阿土伯講古七段（MZ_TUBOX，在阿土伯的對話卡）：一天一段，前三段聽完老王才有「🛶 出海」（MZ_ISLBOAT），後四段跟島上進度（回來過、找到小廟、開了燈塔門／裝好零件、點燈）。ISL_OPEN=false：目前只有主委看得到；主委說開放就把 ISL2 裡 ISL_OPEN 改 true。第二次起船費 300 照舊。
- 主委工具「夢見島」多了故事測試：跳到木筏做好、小小黑出現、給零件、變晚上、傳送到燈塔、阿土伯重來。
- 效能（模擬器手機 390×844）：上島約 20–25 萬三角形（原本 35–44 萬）、125–160 次繪製；手機不放小鎮森林的道具（propsScatter）、椰子樹 22 棵、地面 1.6 m 格、海面 64 格；上島 6.5 秒後把藏起來的小鎮貼圖、形狀還給顯示晶片（relTown，約 250 張圖）。故事地點每處合成一個 draw（mergeG）。
- 模擬器：三種畫面（390×844、844×390、1366×768）島上介面 0 重疊；從出海、翻船、上岸、撿東西、刺魚、抓蟲、小小黑、挖零件、修燈塔到點燈都跑過，0 錯誤；取回碼來回家具 274/275 正確。

## 12/8 17:20 夢見島 地形 v4（主委 14:32 罵地形、14:38 燈塔上山頂＋破廟沉船模型可進入、14:52 島上的樹換模型）
- 山：照本島瀑布山做法重做（IS 模組 `MC/MH/cliffU/mount/natural`）。31 m 圓頂山，西側弧形懸崖包住湖，崖頂有凹口，南邊懸崖漸漸消失。山頂有一塊平地放燈塔（`PL.lh` 改到山頂，門朝步道上來的方向）。
- 步道 `TRAIL`：一開始就算好，每公尺升 45 cm，從山頂順時針繞東、南到湖南邊下山；寬 4.5 m 的平路＋外側木樁繩子。步道上坡度上限放寬到 .8。
- 湖＝瀑布的水潭（`POND=[5,-39.5,7.5]`），小溪從湖西邊出去到海（`BROOK`/`BW`，水面永遠不高於旁邊地面，溝是照水面挖的）。
- 所有水都改用本島的 waterMat（wMesh＋wFix 照深度淡出）：湖是比湖大的細格子，小溪是帶狀；海改成繞海岸的環狀網格＋海用 shader（淺的地方跟湖、溪同一套顏色公式，所以溪流進海沒有色差；遠處變深藍、不透明，有湧浪和白浪線）。舊的不透明 Lambert 水片全部刪掉。
- 瀑布 `islFall`：照 waterfallAt，從山頂凹口的源頭流到崖邊再往下掉約 24 m 進湖，fallMat＋fallFoot＋水霧，落點有漣漪。
- 山洞 `CV`：在瀑布南邊的崖壁挖進山裡 5.4 m（地形挖溝，上面蓋「山本身的地面」＋低拱頂＋洞口岩面），裡面暗、有鐘乳石、滴水小水窪、明叔的草蓆毯子木箱油燈。鏡頭不會跑進洞頂的石頭裡（`inCaveRock`）。洞口地面跟湖岸同高，走得進去。
- 島上的 A* 尋路原本 push(f,k) 參數寫反，除了直線以外都找不到路——修好了（小黑帶路、點地走路繞湖上山都靠它）。
- 小黑帶路（q12）改成沿尋路路線帶你走步道上山。結局站的位置改到燈塔前的山頂平地。
- 樹：主委給的 stylized_tree_set 前三種＋tree_collection 的椰子樹，拆開存成 `public/isltrees.glb`（t1/t2/t3/palm，各有手機用的 L 版 300–570 三角形）。芭蕉拿掉，蕨類保留。樹會長到山腰但不在懸崖、步道、洞裡。
- 破廟 `public/isltemple.glb`（主委模型，放大 8 倍，面向湖）＝小黑的小廟；沉船 `public/islship.glb`（放大 16 倍，躺在醒來的沙灘水邊），舊木板沉船刪掉。兩個都 RIDE 在 mazu 上（publish_prep）、LITE_SAME。
- 室內 `inside(kind)`（用 SHOPX 商店層，跟我的房間一樣）：🚪 走進小廟、🚢 爬進破船艙。點地板走路、拖曳轉視角、靠近東西會出按鈕：小廟裡拜拜（templeSheet）、撿供桌下的紙（tp 那頁現在在廟裡面）；船艙裡看桌上的海圖（開地圖）、打開船長的箱子（航海日誌：燈塔救了全船的人）。離開回到門口。
- 建築擋路 `setBlocks`（燈塔、廟牆和石獅、船身）。DIGS 的 gear、handle 搬離山和廟。島地圖等高線改每 4 m、懸崖灰色、步道顏色、水用 waterAt。
- 手機實測：島上 15–16 萬三角形；390×844 無重疊。

## 12/8 17:55 島上點地亂跑、模型畫質、擺放模式、主委免工具、10 頂新頭飾
- 主委「小島上點一個地方 人物會突然跑去很遠的地方 還會跑進海底」：點地面時，島上高過 3 m 的地被當成民宿二樓（tapGy），而且 clampSpot 把島上的點夾到小鎮邊界 z −137 → 島上不走這兩段。
- 「為什麼模型變這麼劣質 還有雜色」：上一批我把樹的貼圖縮到 512、模型簡化時 UV 接縫被拉壞，破廟、沉船也重新壓過 JPEG → 改回主委原檔：isltemple.glb、islship.glb 直接用原始檔；isltrees.glb 用原始貼圖、原始模型，手機版用鎖住接縫的簡化（738/600/916/800 三角形），手機島上樹 85 棵。
- 擺放模式（主委工具 → 夢見島 →「🏗️ 擺放模式」）：燈塔、小廟、沉船、舊屋、瞭望點、兩塊刻字石、接瀑布水的地方、山洞裡明叔的東西、6 張日記、小小黑挖的 10 個地方；選一樣 → 搬到我站的地方／照畫面方向移 50 cm／轉 15°／大小 ±5%／我過去看／這個還原／全部還原／複製擺放碼（"ISLLAY {...}"）。存在這台的 localStorage mz_isl_lay；主委給碼後貼進 ISL2 的 LAY_BAKED。小廟、沉船的擋路和進門點會跟著轉。注意：地形墊平（IS 的 PADS）還是舊位置，拿到碼後要一起改。
- 主委免工具：島上主委預設所有工具都有、不會壞（freeT，主委工具「🧰 主委免工具 開／關」）。
- 10 頂新頭飾 HAT5（hats5.glb、hat5-icons.webp，主委的 stylized_icon_set）：機甲頭盔、大俠頭套、賽車安全帽、太空頭盔、潛水頭盔、招財貓頭套、南瓜頭套、醒獅頭、外星人頭套、寶箱怪頭套。大俠頭套後腦勺補上藍色短髮，整片藍色改成同一個顏色（主委「藍色頭髮能平均點嗎 不要有深有淺」）。還沒決定怎麼拿（扭蛋／獎勵）；主委工具「🎩 給我 10 頂新頭飾」。
- 取回碼：飾品第 16–78 個照舊放 6 位元那段；第 79 個以後放在碼的最後一段（7 位元數量＋每個 1 位元），舊碼照讀。模擬器 80 個飾品來回一致。

## 12/8 18:10 大俠頭套藍髮不要超出髮際線
- 主委「藍色頭髮超出髮際線了啦 只要把原本變深藍的地方調一下就好 不用動到前面」：上一版把整片藍帶（含前面）都重塗、太陽穴的皮膚也被塗到。現在只塗耳朵後面（z < −0.005，到 −0.0075 完全藍），前面的藍帶、鬢角保留原始貼圖；上限 y .41 以下（不會塗到頭頂的髮髻）；陰影比較深的皮膚也一起塗（之前背後會留一條點點線）。腳本 /home/claude/work/models/hats5.py（參數 .29 0 .069 -.005 -.0075）。hat5-icons.webp 重畫。

## 12/8 18:25 大俠頭套：耳朵上色差、不塗耳後
- 主委「耳朵上還是有色差 還有你頭髮是不是塗到耳後了」：耳朵上方那塊是皮膚和藍色半透明混出來的淡粉藍 → 皮膚改成硬邊（不混色），藍色改成原本藍帶的中位色 (93,144,222)。髮際線在耳朵附近停在耳朵上緣（y .347），過了耳朵後面（z −.029 → −.045）才往下到後頸，耳朵後面留皮膚、耳朵本身不上色。UV 接縫外再補 3 px，後腦的線淡掉。hats5.py 參數 .29 0 .069 -.004 -.009。

## 12/8 21:05 全罩式頭飾拿掉人物的頭、主委送給自己、離線送禮入口
- 主委「全罩式頭飾戴上去時 把人物的頭消除掉 目前就這十頂」：HAT5 十頂 HAT_FIT 加 full:1 → buildAccHead 設 bald+full，setAcc 把頭的所有子物件（臉、眼睛、頭髮、耳朵、衣服的帽子）藏起來，拿下來就還原。別的玩家（烘焙過的人物）：_bakeTop 改成 0/1/2（2＝全罩），換到全罩或換回來都會重烘。模擬器：自己 0/7 個頭部網格可見、一般帽 6/7；烘焙人物戴全罩頂點 2064→1794。之後要加別的全罩頭飾，在 HAT_FIT 加 full:1 就好。
- 主委「送禮怎麼送給離線玩家? 還有主委要能送自己道具」：主委工具「送禮」清單多「🙋 送給自己」（正式站也有，直接放進背包，不經伺服器），下面多「不在線上的玩家」輸入玩家 ID 送禮（跟「線上玩家」上方那格一樣）。玩家送玩家：🎁 送禮給玩家 →「最近遇到的玩家」或「輸入玩家 ID」，不在線上也會收到。

## 12/9 01:05 頭飾定位碼、全罩頭飾特效、變身、主委收玩家禮物、假人不穿獎勵服
- 主委 00:23／00:26 貼 HATFIT：HAT5_FIT 換成主委的值；h_shades、h_devil、h_geisha 寫進 HAT_FIT_CHAIR；伺服器 12/8 16:23Z 以前存的這幾頂定位不再蓋過（同聖誕帽做法）。髮型、眼睛、聖誕帽的值跟程式裡一樣，沒動。
- 「機器人 南瓜 眼睛要發亮 其他的你想一下特效」：HAT5_GLOW＋h5GlowMat（著色器只把機甲的綠色、南瓜的黃色點亮，uGlow 呼吸／燭火閃），加上光暈貼片（外星人觸角、潛水燈也有）。HFX 十頂：機甲綠色光點、大俠繞身樹葉、賽車走路才冒的排氣（walk:1、at:"feet" back）、太空小行星＋星星、潛水泡泡、招財貓金幣＋「財」、南瓜火星＋兩隻小幽靈、醒獅彩紙＋「旺」、外星人綠色光圈往上、寶箱怪嘴巴噴金幣寶石。
- 變身（主委「把人變狗屎…煙霧…變回人物也一樣」「冰淇淋型大便 會反光」「肉粽＝之前做的防波堤（消波塊）」）：點玩家／名字卡片「🪄 變身」→ 💩 狗屎（蒼蠅、臭氣、旁人喊好臭）、🍦 冰淇淋便便（MeshPhysical 亮面＋眼睛＋閃光）、🪨 肉粽（消波塊，jailTet 縮小）、🙂 變回人。冒一大團煙＋星星＋「噗」聲，0.23 秒後換。主委工具「主委自己」多「🪄 變身」。走路時小跳。被變的人存在 mz.morph（重新整理不會變回），presence mo 讓大家看到。worker /pull 多 mo（要部署 worker）。測試頁沒有伺服器：按了會變在主委自己身上。
- 「玩家送我東西我收不到」：主委頁面不存角色（profSave 跳過 me.sp），所以玩家 ID 背後的存檔箱可能不是主委現在這個瀏覽器的 → /gifts?pid= 帶主委密碼時，連 ID 背後那一箱一起收（worker 有改）。確認：玩家送禮只能選背包裡有的（pgHave）、數量不超過持有、伺服器收下才扣（giAdd 不會變負）。
- 「假人為什麼已經穿聖誕服了」：randomLook 會抽到獎勵服（聖誕老公公裝、小鎮旅人裝）→ 抽到就換成服飾店賣的。
- zhcheck 加「粽」為台灣標準字。

## 12/9 02:30 閃退紀錄（150 筆，12/8 20:10–12/9 01:22）、冰箱、彈珠、主委送昆蟲魚、賽車殘影、招財貓
- 閃退紀錄：126 被系統關（iPhone 82、Android 25、電腦 16），20 畫面中斷。iPhone 的記憶體走勢在小鎮「走動」時貼圖一路漲（380→1596、307→1869），在模擬器繞小鎮 10 點一圈：每圈多約 38 張畫布圖、73 張顯示晶片貼圖。找到並修：
  - 小鎮人潮（tcSpawn）進出廟／商店時只拿掉沒 dispose（名牌、烘焙身體）→ dispose；聖誕名單店員、跑腿點的人也一樣。
  - signPic 換成店家招牌圖時，原本畫的字招牌沒放掉 → 換圖時 dispose；收街道時 material 標 gone，TW.SL 清掉收起來的招牌。收街道時 emissiveMap 也放。
  - 一粥七天推車的布簾沒標 own → 收街道時沒放。
  - faceCache 每張新臉永遠留著 → 超過 48（手機）／120 張時丟掉沒人在用的舊臉（faceTrim）。
  - 貓睡覺 Zz、生病圖示每次新做沒放 → relSprite。
  修完：畫布圖每圈持平（31→44→37→41），顯示晶片貼圖約等於場景裡用到的（沒有孤兒）；剩下的增加是遠處街區留著。Android／電腦的「卡住」（小鎮 2–4 秒、NPC 3 秒、第一次畫 4–12 秒）這批沒處理。
- 「冰箱擴大是不是不能擴大」：模擬器按擴大正常（扣錢、多排）。但冰箱等級和裡面的魚不在取回碼裡 → iPhone 清掉網站資料或換手機就回到 13 排、魚不見。現在放進取回碼最後一段（lv 3 bits、每條魚 32 bits，最多 255 條），還原時取大的；worker 取回碼長度上限 900 → 3000（要部署 worker）。
- 「打彈珠打到後面斷線不見了…一天重置一次」：彈珠存在 bag.pk（當天），關掉、重新整理、閃退都還在，過半夜歸零。斗姥元君三關進度當天也接得回來（bag.dmR）。其他小遊戲都是一局幾十秒。
- 「為什麼我還是不能送昆蟲 魚類 跟挖掘道具」：主委送禮多「昆蟲・魚・挖到的東西」（全部種類，不從主委背包扣），worker /gift kind pk（也能送全伺服器）；收到的卡片寫「收到主委的禮物！」。
- 賽車帽：走路時身後留半透明紅色殘影（每 0.1 秒一個、0.35 秒淡掉、最多 3 個），排氣變淡。
- 招財貓頭套：拿掉「財」字只剩金幣；戴著每一個真實小時 +100 平安幣（bag.lcS 累計，跨次進遊戲）。

## 12/9 11:10 聖誕頭飾從扭蛋機拿掉（測試頁，未部署）
- 主委 12/2 17:30「為什麼自動把頭飾放進扭蛋裡了 我沒有說要開放啊… 現在一堆人有了」。原因：扭蛋機的獎池＝HAT_FIT_CHAIR 裡所有頭飾（gachaPool）；12/2 凌晨把主委貼的聖誕帽定位併進 HAT_FIT_CHAIR，10 頂聖誕頭飾（h_xsanta h_xantler h_xtree h_xsanta2 h_xberet h_xwreath h_xgift h_xbeanie h_xholly h_xelf）就跟著進了獎池。12/2 23:50 那次只是新的定位改寫到 HAT4_FIT，舊的那 10 筆還留在 HAT_FIT_CHAIR，正式站（deploy35）到現在還抽得到（模擬器確認 gachaPool 有 54 頂、含這 10 頂）。
- 修：gachaPool 排除 GACHA_NOT（這 10 頂）→ 44 頂，跟 12/2 以前一樣。定位資料不動。
- 已經抽到的玩家：沒有收回（等主委決定）。

## 12/9 15:20 玩家回報兩件（測試頁沒換，未部署；worker 有改）
- 玩家 bfpqnw209c「換手機後平安幣變少、貓不見」：查取回碼原本只能用名字或 7 碼取回碼查，不能用 10 碼玩家 ID。worker /lookup：q 是 10 碼英數時用 ownerOfPid 找到那個角色（放在最前面）。部署 worker 後主委就能用 ID 查 → 看「身上有什麼」「以前的存檔」→ 還原那份或「把這隻貓補回去」。
- 玩家「胡桃鉗任務昨天開始站崗都沒有增加進度，右下角也沒出現任務按鈕」：
  - 胡桃鉗衛兵原本只在晚上出現（白天走過去沒有按鈕、也沒人說要等晚上）→ 改成整天都在，白天點他會說「天黑才站崗，大約再 N 分鐘」、今天站過了也會說，並說累計幾次。
  - 站崗 30 秒原本用畫面每格時間累加（每格最多 .05 秒），手機卡、每秒格數低時 30 秒會變成好幾分鐘，像沒在算 → 改成真實秒數（每格最多 1 秒）。
  - 站崗時按鈕顯示「💂 站崗中 12 / 30 秒」。
  - 模擬器：白天有「💬 胡桃鉗衛兵」、晚上「站崗中 11 / 30」、約 30 秒後累計 +1。

## 12/9 20:05 deploy36（main 91fc94b，Cloudflare 建置 success，worker 一起上）
- 主委 20:00「修問題的都上 6.7.8.9.10.11.12 這些都上 記得 頭飾不要再放扭蛋機了」→ 整份 audio-fix（到 75f6477）放上（跟之前一樣 `git checkout origin/audio-fix -- .`）：聖誕頭飾移出扭蛋機、胡桃鉗站崗、閃退修正、冰箱進取回碼、彈珠當天保留、假人點開送禮、假人不穿獎勵服、10 頂全罩頭飾、查取回碼用玩家 ID、主委送昆蟲魚挖到的／送自己／送離線、主委收玩家禮物、變身。
- 夢見島程式在裡面但 ISL_OPEN=false（只有主委看得到），主委沒說開。
- 上線前模擬器：扭蛋池 44 頂，沒有任何聖誕頭飾（h_x…，h_xlb 是小籠包）也沒有 HAT5；進小鎮 0 錯誤。
- **以後新頭飾的定位一律不要寫進 HAT_FIT_CHAIR**（那張表＝扭蛋機獎池）；任務／獎勵頭飾放自己的表（HAT4_FIT、HAT5_FIT），或加進 GACHA_NOT。

## 12/9 20:15 主委隱藏名字（未部署）
- 主委「幫我增加一個主委功能 我能隱藏主委名子」：主委工具（記住設備那行下面）「🙈 隱藏主委名字」：打一個名字（空白或含「主委」就隨機取名）→ 存 mz.sphide（只有這台設備）。
- 隱藏時（SPH()/pubName()）：presence 的 n 用那個名字、q=0（別人看到一般玩家、沒有主委樣子、背心被 sanitizeLook 換掉、會出現在一般玩家的線上名單）；聊天室 say/join/leave 用那個名字、sp:0（不顯示「主委」）；排行榜、冰池領獎用那個名字。自己頭上顯示「🙈 名字（你・隱藏主委）」。主委工具、密語（千里傳音）、主委送禮照舊是主委。
- 模擬器：開 → n「小明」q 0；關 → 「天后宮主委」q 1。
- 20:25 主委「我是要完全沒名子耶?」→ 改成開關（不用打名字）：隱藏時 presence n=""、nn=1、k=0、tl=0、q=0；別人那邊 nn===1 就不掛名牌（連「香客N」都沒有），也不出現在線上玩家名單；聊天室、排行榜寫「香客」。自己頭上「🙈（你・沒有名字）」。模擬器：開／關的 presence 值正確、名字空白時名牌為 null。

## 12/9 20:40 隱藏名字兩種都留、變身成遊戲裡的東西（未部署；worker 有改）
- 主委「剛剛那個變別的名子也可以留著」：主委工具那行有「完全沒名字」和「別的名字＋用這個名字」兩個選項（mz.sphide＝1 沒名字／字串＝別的名字）。SPHV/SPH/SPHN/pubName。
- 主委「增加一個功能 可以變身成遊戲裡各種物品的功能」：變身選單（自己或點玩家「🪄 變身」）下面多「🪄 變成遊戲裡的東西」：依家具分類（夢見島、聖誕、床、椅子、桌子、櫃子、家電、克難、盆栽、擺飾、窗簾、壁掛、掛畫）＋🐟 魚，點分類列出全部，點一個就冒煙變過去。
  - 編號：mo 1–3 原本的；1000+i＝ROOMX.FURN[i]（用 RM.model 載房間家具模型、最長邊超過 2.4 m 縮小）；5000+i＝FISH[i]（MZ_FISHM 用魚模型、最長 1.1 m、浮著搖）。presence、/pull 都用同一個數字（moClamp）；worker /pull 的 mo 上限 3 → 9999（要部署 worker 才能變別人）。名字跟著高度往上（userData.h）。
  - 模擬器：馬桶床、鯊魚、聖誕樹都變得出來，presence mo 正確，0 錯誤。

## 12/9 20:45 deploy37（main 29734a7，Cloudflare 建置 success，worker 一起上）
- 主委 20:41「部屬」：audio-fix 到 61ad1c7 整份放上：主委隱藏名字（完全沒名字／別的名字）、變身成家具與魚。夢見島照舊 ISL_OPEN=false。

## 12/9 22:20 圖鑑自動開、掃地機器人會跑、七天沒上房子出售（未部署；worker 有改）
- 主委「身上或冰箱昆蟲園有的昆蟲 跟魚 都會開啟圖鑑（送給玩家，玩家反應沒有開圖鑑）」：dexSync()（LIFE）載入 4 秒後與每 20 秒：背包魚 inv、冰箱 frz.it 的魚記進 d.fish（含最大尺寸），背包 bug:* 與昆蟲園 bz.it 的蟲記進 d.bug。模擬器：鯊魚（背包）、鮪魚（冰箱）、黃金鍬形蟲（背包）、螢火蟲（昆蟲園）都開了。
- 主委「貓咪掃地機器人 放在家裡時會像掃地機器人一樣運行」：appl07 載好後 vacRun：直走 0.32 m/s，碰到牆或家具（不算壁掛、很薄的）就原地轉 90–216° 再走；只動畫面上的位置，存的位置不變（選家具擺設時暫停、會回到擺的位置）。模擬器：有從擺的位置跑開。
- 主委「增加一個系統 超過七天沒上的人 房子會出售 錢退給該玩家 家具一樣保存 但房子會讓出來給別人 如果現在就可以查詢 前面七天都沒上的人那就直接執行」：
  - worker /houses：每小時最多掃一次（HSW），屋主最後存檔時間（F:uid 的 play/at，沒有就用買房時間）超過 7 天 → 刪 HS[l]、HR:l，記 HSOLD:uid={l,up,at}，HSLOG 留紀錄（最多 500 筆）。部署後第一個打開遊戲的人觸發，就會把現在已經 7 天沒上的全部處理掉。
  - 頁面：/houses 回 sold → 退「房價全額＋加蓋費（有加蓋才退）」、清掉自己的房子、跳通知「你超過 7 天沒有上線…家具都還在」，再 op soldAck 清掉標記。家具在玩家自己的存檔（bag.room），不受影響。

## 12/10 00:40（未部署）
- 掃地機器人：主委「大小不太對 應該是１．５隻貓咪的直徑」→ 房間的貓（cat.glb 長 .91 × .42）約 .38 m，FD appl07 改 .57×.36×.6，vacRun 碰撞半徑 .3。
- 滑翔傘／雪橇滑翔別人看得到：presence gl=[1 滑翔傘|2 雪橇, 高度]；別人那邊 glRemote：直線（不走路網）、moveSpeed 16、高度緩緩跟上、滑翔傘掛 glider 模型＋坐姿；結束回地面。模擬器：測試人物飄到 12 m 高、結束回地面；滑翔傘模型掛上去在模擬器沒等到（glider.glb 有載，但沒確認掛上）。
- 功德榜：主委編輯清單改金額大到小（修改／刪除照原本的編號）。牆上和玩家看的本來就是大到小。
- 主委「側殿屋頂為什麼一直越破越大洞」：還沒找到原因。屋頂（roofClip）會把落在殿內方塊（INT_MIN/MAX：正殿、偏殿、文昌福德、後殿、兩側殿 RS 到 RS.H）裡的部分挖掉，屋頂調低到殿的高度以下就會破洞；但「越來越大」找不到會自己往下或變大的程式（同 11/17 的「屋頂每次進來越來越低」）。要主委截圖、說是哪一間。

- 00:45 測試頁更新到第 253 版（audio-fix 9156dac 全部內容，含新帳號這週做的；只差 6 個檔：主程式、mazu／hats3 的模型包、img-pack）。

## 12/10 01:00 屋頂破洞、雪橇貼山壁（未部署）
- 主委截圖「破成這樣」：偏殿（財神／月老那排）的長屋頂中間鋸齒狀破洞看得到地板。原因：屋頂和牆共用的「殿內方塊」INT_MIN/MAX，偏殿和文昌福德那幾個方塊頂到天花板上方 .6 m（SHH+.6、GH.H+.6），屋頂坡面低於那個高度的地方都被挖掉。改：屋頂用自己的 RF_MAX（每個方塊頂＝該殿天花板 −0.3 m，INT_CEIL 記天花板高），牆還是用原本的方塊。模擬器同一角度前後對照：鋸齒洞消失。
- 主委「雪橇滑翔 貼著山壁 會往山上滑」：sledFly 在剛起飛 1.2 秒內，或地面比雪橇高時，會把雪橇貼地抬高 → 往山上爬。改：前方地面比雪橇目前高度高 = 牆，不往前、原地往附近最低的方向轉，再繼續往下滑；貼地滑行也只在沒有變高時。模擬器（山頂往山壁方向轉）沒有爬升，但這個測法改前改後一樣（第一下就降落），所以「貼著山壁」的情況沒有真正重現到。
- 閃退紀錄（主委 00:49 貼的 150 筆，12/9 20:22–12/10 00:48，deploy36/37 之後）：kill 135（iPhone 65、電腦 43、Android 19、iPad 8），ctx 14。iPhone 被殺時貼圖數大多 400–900（12/8 那批最高到 1600–1900），66 筆在小鎮、56 筆在廟。電腦的「kill」都伴隨 2–7 秒「畫」卡住，多半是卡住時玩家自己重新整理。待做：iPhone 小鎮總記憶體（不只張數，要看大小）、第一次畫東西的卡頓。

## 12/10 01:05 deploy38（main 174f9dd，Cloudflare 建置 success，worker 一起上）
- 主委 01:02「先部屬前面這些」：audio-fix 到 026d4f3：屋頂破洞（RF_MAX）、雪橇滑翔不爬山壁、滑翔傘／雪橇滑翔別人看得到（gl）、掃地機器人、圖鑑自動開（dexSync）、七天沒上房子出售（worker：第一個打開遊戲的人觸發，HSLOG 有紀錄）、功德榜排序。夢見島照舊關。

## 12/10 01:45（未部署）
- 主委「送禮物任務 有人反映 禮物生在走不過去的地方」：跑腿點（聖誕老公公送禮 eve、郵差包裹 post、熱可可 cocoa、冰塊 ice）都要過 snwReach：四周 1 m 都走得到、而且從美食廣場（44,−90）真的有路線走到（TOWNX.route 終點離目標 < 1.2 m；TW.gridNow 先把路網建好）。模擬器：隨機 287 個「可以走」的點有 67 個被擋掉（被圍住或貼著東西）；送禮 10 點、包裹 5 點、可可 3 點全部走得到。
- 主委「雪橇類坐騎 如果玩家有養貓跟企鵝 讓他們抓在雪橇後面飛」：petSledTick（每格在 catTick 後）：自己坐哈士奇雪橇或麋鹿雪橇時，帶在身上的貓／企鵝（最多 3 隻）排一列抓在後面飛（離 1.7 m 起每隻 +0.8 m、左右錯開、上下晃、跑步動作、身體往後拉斜）；別人坐雪橇（_sdOn／_rd）時他們的貓也一樣。**模擬器沒驗證到**（模擬器裡貓模型要將近一分鐘才載好，測試寵物沒生出來）。

## 12/10 02:40 新髮箍、閃退（iPhone 圖片記憶體）（未部署）
- 主委「新增這十個頭飾 蛋糕要跟黃金要精緻」：檔案裡只有 8 個（2 排 × 4）。tools/hats6/mk.py（改自 hats4）→ public/hats6.glb（5.4 MB；財源廣進 8.8 萬、婚禮蛋糕 7.4 萬三角形，其他約 2 萬）、hat6-icons.webp。HAT6：hb_gold 財源廣進髮箍、hb_cake 婚禮蛋糕髮箍、hb_fair 摩天輪、hb_moon 月兔、hb_peacock 孔雀、hb_butterfly 蝴蝶花園、hb_shell 珍珠貝殼、hb_candy 甜點城堡；排在 HAT5 後面（存檔順序），不在 HAT_FIT_CHAIR（不進扭蛋機），hc .6 頭髮照留。HAT6_FIT 預設 w .74–.78、y −.16，要主委用頭飾定位調。主委工具「🎀 給我 8 個新髮箍」。測試頁 RIDE 在 hats3，LITE_SAME、img-pack 有 hat6-icons。
  - 特效：蛋糕 keep bigheart（頭後面一顆發亮大愛心，跳動）＋小愛心往上飄；黃金 keep back（金色光環＋旋轉光芒）＋元寶（YB_TEX 畫的）往上噴＋星光；摩天輪彩色星星、月兔星星飄、孔雀羽毛、蝴蝶三隻繞飛、貝殼泡泡、甜點彩色糖粒。
- 閃退（主委 01:52 貼的 150 筆，12/9 21:33–12/10 01:50）：kill 138（iPhone 83）。iPhone 被殺時貼圖 300–900 張、多在走動。模擬器（iPhone UA＋gltrack.js 記錄顯示晶片上傳）站在小鎮：顯示晶片貼圖 ~130–220 MB、緩衝 30–50 MB；JS 記憶體裡另有解碼的圖片：大圖（>1024）98 MB（商店櫥窗 claw/cvs/cloth-room/glass/neon 2048 寬、壁畫、燈籠牆、招牌 -h）、中圖 106 MB、畫布 101 MB、JS 125 MB。
  - 修：手機上 ImageLoader 收到超過上限（1024，Q.safe 512）的圖就馬上縮到上限的畫布、放掉原圖。顯示晶片本來就只收縮過的版本，所以畫面一樣；大圖 98 MB → 0（多 32 MB 畫布），淨省 ~66 MB。模擬器 55 張被縮、0 錯誤、櫥窗照常。
  - 還能省但要主委決定：人物臉／頭髮畫布（CVS_LO，手機半尺寸，主委怕糊）；畫布 100+ MB 多半是人物。
  - 工具：tools/test/sim/run.py 多 MZ_UA（手機 UA）、MZ_INITJS（例如 tools/test/sim/gltrack.js）。

## 12/10 03:05 deploy39（main 5db7921）
- 主委 03:02「先把剛剛閃退的修正部署」：只上手機大圖瘦身（cfccf07 的 index.html 那段，套在 deploy38 上）。跑腿點走得到、寵物抓雪橇、8 個新髮箍還在 audio-fix 沒上。**注意：main 現在不是 audio-fix 的某一版**，下次整份部署照舊 `git checkout origin/audio-fix -- .` 就會包含這段。

## 12/10 早上 閃退修正 ① 圖片只留顯示晶片那份（只在 audio-fix／測試頁，未部署）
- 主委 03:04「部署好後做一看看 自己允許」。手機限定（Q.phone，可用 Q.off("rel") 關掉；開著時舊的 cap 縮圖由新碼一起處理）。
- 載入的圖片（檔案圖 + 3D 模型裡的圖）放進自家 canvas（MZREL.own），上傳顯示晶片 2.5 秒後縮成 1×1；只留壓縮檔（模型的 Blob／瀏覽器快取）。
- 之後要再上傳（gpuTrim/gpuFree 還回去又看到、複製貼圖）→ 上傳時遇到 1×1 就自動解碼回來，所有用到它的貼圖 needsUpdate（Texture.copy hook 追蹤 clone）。drawImage 遇到 1×1 也會叫回來。
- 模擬（iPhone UA，鎮上繞兩圈）：放掉約 81 MB 手機記憶體（GLTF bitmap 原本 ~90 MB → 0），無錯誤；手動 dispose 4 張近處貼圖，畫面內的 2 張自動恢復成 1024。
- 已知：被還回去的圖再出現時，可能有一瞬間是單色，下一刻恢復。真手機未測。
- 12/10 08:52 主委「部署」→ deploy40（main 0931316）＝deploy39 + 閃退修正①（只有這一項；跑腿可達、寵物雪橇、髮箍仍未上）。此 session 的 gh API 無權限，Cloudflare 建置結果沒查到。

## 12/10 09:00–09:30（測試頁，未部署）
- 雪地（主委「試試看」）：雪的粗糙度改成大片不均勻（.62–.93）、地上零星閃光顆粒（隨視角變）、背光處偏藍（indirectDiffuse ×(.84,.93,1.16)）、陽光處偏暖。只改雪的著色，不動模型。對照截圖：雪面略灰藍、較不刺白。
- 釣餌圖示（主委「為什麼不是去背道具圖」）：b0–b19 重新從主委原圖切（uploads b6529131 溪餌、5cf5578a 海餌，透明底，順序同 BAITS）。
- 髮箍：hat6-icons 清掉切到鄰居的碎片（蛋糕、摩天輪）。蛋糕愛心改成 4 條發光線條（TubeGeometry 心形，巢狀，波紋閃），約 1.2–1.45 m。財源廣進：拿掉背後光芒（k.back），改成 12 個元寶／金幣／銀幣／寶石繞頭轉＋閃光（k.treasure，COIN_TEX/GEM_TEX/TREASURE），噴出的也混金銀財寶；模型材質 metalness .6 roughness .28 env 1.5。
- 滑翔傘帶著走（主委「有人滑翔傘下來後還在身上」）：別人看到你時，bakeAvatar 會把當時掛在身上的滑翔傘一起烤進身體，降落拿掉後烤進去的那份還在。bakeAvatar 現在跳過 noBake／noMerge 的東西；滑翔傘、腳踏車、變身模型標 noBake。模擬裡沒能重現原本的情況（未驗證）。
- 09:47 主委「雪地好怪 恢復原本的吧」→ 雪的著色改回 12/10 早上以前（不均勻粗糙度、閃光顆粒、藍影暖光全拿掉）。
- 09:55 主委「財源廣進…我要金光閃閃 超有錢 不要漂浮的特效」→ 拿掉繞頭的金銀財寶（k.treasure 與 COIN/GEM 貼圖刪除），改 k.bling：髮箍上 14 個十字閃光隨機亮起、頭後金色光暈呼吸、金屬材質 emissive 用自身貼圖做一陣一陣的金光、細金粉往下飄。
- 10:19 主委「金元寶本身好黯淡」→ hb_gold 材質 onBeforeCompile：貼圖是金色的地方（g/r>.5、偏暖）變鏡面金屬、自己發金光、每幾秒一道亮光掃過（GOLD_U.k/t，k.bling 的 tick 驅動）；紅色部分不變。閃光只出現在頭頂以上（不蓋臉）。
- 10:20 主委「早上的報紙可以加上天氣預報 說幾點會是什麼天氣 幾點用現實時間」→ paperFc(p)：出刊日 06:00–23:00 每小時一格，列出該小時內每次換天氣的分鐘（wxG(gDay)，跟遊戲同一套算法）。冬天用雪的說法（暴風雪圖示 🌪️ 跟小雪分開）。整版寬放在「昨日數字」下面、廣告上面。主委手動施法的天氣不會出現在預報裡。
- 10:43 主委「我不喜歡這種亮一大圈的 縮小成幾個小小的在元寶附近發亮」→ 財源廣進拿掉頭後光暈；閃光 7 個、0.06–0.13 大，七成在頂上元寶附近、三成在兩側金幣。
- 10:44 主委「賽車安全帽的殘影改成深紫色」→ ghost #4a148c（轉線性色，原本 MeshBasic 會被提亮）、不透明度 .7；殘影不再複製地上影子和半透明的東西（原本留下一塊方形）。
- 10:56 主委「名字會擋住頭飾」→ accLiftFit(av)：頭飾模型載入後量它在人物座標裡的真正頂端（只量 hatModel 標記的模型，不量特效），名牌（和泡泡、主委光圈）移到頂端上方 4 公分；舊的手寫高度表仍是下限。模擬數字：財源廣進名牌 1.42→1.70、摩天輪 →1.95、甜點城堡 →1.87，安全帽不變。名牌在離屏截圖裡畫不出來，畫面未截到。
- 11:16 主委「幫財源廣進加上圓形金色線條特效」→ k.goldrings：頭後 3 圈細金線（半徑 .36/.48/.6，實線＋外面淡淡加光），一圈圈往外亮，不加大片光暈。
- 11:16 主委「財源廣進道具圖右邊切到了」→ hat6-icons 第 1 格從 /home/claude/work/hb/front.png（主委模型正面圖）重新去白底切。
- 11:18 主委「蛋糕愛心在某些地區像消失 亮的地方太亮看不到」→ 愛心線改成實色粉紅（不是加光，亮地上才看得到）、不受霧影響（fog:false，廟埕霧會把它吃掉）；只有外圈淡光是加光。廟埕與雪地都截圖確認看得到。
- 11:39 主委「這些頭飾都不要在扭蛋機裡 其他部署」→ gachaPool 另外排除 hb_*（8 髮箍）和 HAT5（以後貼定位進 HAT_FIT_CHAIR 也不會進）；模擬扭蛋池 44 頂、沒有髮箍／HAT5／聖誕頭飾。
- 11:45 deploy41（main 4d82028）＝audio-fix 全部（夢見島仍關）。建置結果此 session 查不到。
- 11:43 主委「沒上架到扭蛋機的頭飾 不要放到頭飾收集任務」→ 成就「🎩 收集飾品」只算扭蛋池裡的頭飾＋非頭飾的飾品（全拿時 88 → 54）。已領過的階段不收回。測試頁，未部署。
- 12:00 deploy42（main 02ff7e7）＝收集飾品只算扭蛋頭飾。
- 17:14 主委「貓咪飛在後面變成奇怪的抖動了 讓他們手腳打直 像超人穩穩地飛在後面」→ CAT_ANIM.fly／PG_ANIM.fly（前腳直直往前、後腳直直往後、尾巴打直、抬頭；企鵝趴平、鰭貼身、腳往後），petSledTick 不再搖擺（只剩很慢的 3 公分浮動），用自己的平滑位置跟上（o._fp，走路程式每格移動不會再抖），身體放平。模擬截圖確認姿勢；企鵝造型的飛行姿勢沒截到。
- 17:56 deploy43（main 723de79）＝寵物超人飛。
- 18:58 主委選報紙新內容 → paperMore(p)（出刊日決定，大家一樣）：🎄 聖誕倒數（12/1–25；今天新開放的任務名、開放幾項、下一批日期，window.MZ_XQPAPER）、🏆 昨日排行榜（只在今天的報紙，打開後抓 /rank?g=fish|bug|dish|cook&y=1 第一名）、🗣️ 鎮民謠傳（LIFE.paperRumors：鎮民 tipFor 用日期種子挑 2 則）、🔮 今日運勢（12 生肖＋幸運色／地點）、🏠 好房釋出廣告（新 worker GET /housefree：taken 房號＋3 天內 HSLOG 釋出的房號，不含名字；列剛釋出的＋便宜空屋＋空屋數）。worker 改了 → 部署才有排行榜與房屋（測試頁這兩塊不出現）。
- 19:00 主委「廟裡跟小鎮的傳送點 那個拱門放在那個傳送點上對準」→ 牌樓從 gate 區（z −58）搬成自己的區 arch（z −50.75，換區線 −49.5…−52 中間），zoneHas 讓它在廟和小鎮兩邊都在。胡桃鉗還在原位（−58 附近）。
- 19:54 主委貼 HATFIT：跟程式比對，只有 hb_gold zs 1.27、hb_cake zs 1.18 是新的 → 寫進 HAT6_FIT（不進 HAT_FIT_CHAIR，扭蛋機不變）。聖誕帽、HAT5、其他 6 髮箍、髮型 hr25–45、眼睛 e25–72 都跟程式一樣。
- 20:06 主委「報紙排行榜 釣魚跟昆蟲改成釣最多傳說的」→ 新排行 fishL（當天釣到傳說魚 r≥4 條數，DAY3 fsL）、bugL（傳說昆蟲 b[4]≥4，DAY3 bgL），worker GAMES 加這兩個；報紙改列這兩項＋洗碗、廚房。小鎮排行榜也多這兩欄。從部署後才開始算，第一天的報紙（隔天）才有資料。
- 20:07 主委「不要今日運勢」→ 報紙拿掉今日運勢。
- 20:12 deploy44（main 073a6ff）＝報紙新內容（含 worker）、牌樓、髮箍定位。
- 20:12 主委「一樣是關禁閉 但變成人物被綁繩子 吊在牌樓下 身體變一團線綁著 只露出一個頭」→ 關禁閉第三種 k:"hang"（worker /jail 收 k:"hang"，h 0–4 五個位置；海邊位置改只算沒有 k 的）。牌樓橫樑下 x 26.7…31.5、z −50.75，人抬高 2.3 m，身體換成繩球（jailYarn：拉長球＋16 圈繩、一條繩子拉到橫樑），手腳藏起，面向廟；罪狀牌在廟那側地上。玩家選單「🪢 吊牌樓」、禁閉名單顯示「🪢 吊在牌樓下」。模擬截圖確認。worker 改了要部署。
- 20:22 deploy45（main 67875d4）＝吊牌樓（含 worker）。
- 20:23 主委「跟媽祖說說話的功能為什麼不見了」→ 原因：按鈕只在「向媽祖拜過」到「燒完金紙」之間出現（燒金紙會清掉 bag.bowed）。現在供桌上一直有按鈕；當天向媽祖拜過一次（bag.mzDay）整天都能說，沒拜過會提示先拜。
- 20:25 主委「把聊天快捷鍵放回去聊天裡面 假人也要加入聊天室 平均三小時偶爾喊一下快捷鍵」→ 聊天室視窗送出列下面一排快捷語（PHRASES，按了跟打字送出一樣）；worker /croom 每次被叫時看 CR.botNext，到了就用 npc-names.json 產的假人名字講一句快捷語（m.bot=1），下一次間隔指數分布平均 3 小時（40 分–8 小時）。worker import public/npc-names.json（wrangler 支援 JSON import，未實際建置驗證）。
- 20:27 主委「廟中間為什麼有懸浮發亮的東西」（截圖：正殿空中一顆顆橘光）→ 正殿的灰塵光點（dust，Points size .06）在手機高解析度上被畫得大好幾倍。拿掉（dust.visible=false，品質切換也不再打開）。
- 20:36 主委「假人要有1/3 在聊天室 並且輪流換人 在聊天室的假人 每個平均3-5小時會說一次快捷鍵的話」→ worker /croom：頁面帶 ft（所有殿的假人數，fakeHalls 加總；FAKE_CROWD 關掉就 0），CR.bots 維持 ft/3 個（最多 80），每個待 1–4 小時就換人，各自平均 3–5 小時（指數分布、最少 20 分）說一句快捷語；過期超過 15 分鐘的不補說。名單（mem）也列假人。聊天視窗開著時每分鐘 GET 一次。node 模擬 24 小時：50 個假人、約 300 句／天（每小時 12 句）。取代上一版的單一 botNext。
- 20:39 deploy46（main 7496560）＝聊天室快捷語＋假人（worker import npc-names.json）、拿掉 dust、跟媽祖說說話。
- 20:41 主委「有人被綁在拱門下時 在下面的玩家會出現鞭打他的功能…扭動晃動還會出現像小小兵的短叫聲」→ 吊牌樓 5 m 內出現右側「🪢 鞭打」（自己被關時沒有）；按一下（0.45 秒冷卻）presence wh:[目標id,序號,時間]，大家看到一條鞭子（彎曲 Tube，0.35 秒淡出）、被吊的人繞橫樑擺盪＋扭轉＋身體扭（F.wig，約 1.5 秒停），28 m 內聽到鞭聲和尖尖的短叫（whipYelp：鋸齒＋方波、音高上下滑、28 Hz 抖音、帶通，自己合成）。模擬確認按鈕、擺動、presence；聲音沒聽過。
- 20:45 deploy47（main 11dd3a6）＝鞭打。
- 21:37 主委「好」→ ② 遠的小鎮收起來。量測發現手機本來就只留 38/60 m 內的區塊（11/16 起），但遠處（60–150 m）看得到的廟屋頂、神像、壁畫、店面大圖都還以全尺寸放在顯示晶片上。新增 texFar()（手機、在小鎮、不在山頂）：每 3 秒看每張大圖（≥512×256）最近的使用者，超過 65 m 換成 128 px 小圖（MZREL 放掉前先留 R.lo 128 px 副本），55 m 內換回原圖；Q.off("texfar") 可關。gpuTrim 的 R 50→40，另外清掉離開場景的共用圖（實測 0 個，留著無害）。
  - 模擬 iPhone 繞鎮兩圈：顯示晶片貼圖最高 266→180 MB，平常 170–260→120–165 MB（約省 1/3）；從鎮上看廟的截圖兩版看不出差別。山頂不影響。
- 22:23 主委「蠻多人說雪橇變黑色」→ 原因：閃退修正①（圖片上傳後放掉手機那份）只認得 TextureLoader 和 clone 出來的貼圖；3D 模型裡的圖（GLTF `new Texture`）沒登記，被 gpuTrim 收掉再送回顯示晶片時上傳的是 1×1 空白（黑色），而且永遠不會換回來。修：Texture.needsUpdate 被設成 true 時一律登記；重新上傳遇到 1×1 時先送 128 px 小圖（R.lo），完整圖載回後自動換上；≤256 的小圖不放掉。模擬：被收掉的模型貼圖立刻是 128×128，幾秒後回到 1024×1024。
- 同則「其他玩家移動卡卡鈍鈍 像瞬移…降落傘 雪橇也是」→ 不加訊息量：
  - 送出端：搖桿走路時送的目標點從固定 3 m 改成「到下一次送出前真的會走到的距離 ×1.2」（依自己實際速度，3–16 m；腳踏車／雪橇自動變遠）。
  - 接收端：別人的人物用玩家的速度（4.97，原本 3.6），並依「剩下的路 ÷ 0.85 秒」調整速度、平滑變化（0.6×–2×），不再停一下再衝。
  - 滑翔傘／雪橇飛行：用最近兩次位置算速度和方向，沿著那條線一直飛到下一次訊息（target = 位置 + 速度×0.55 s）。
  - 模擬：舊做法走路 39% 的畫面是停住的，新做法 0%、速度起伏 ±9%。要大家都更新到新版才完全有效（舊版的人送的還是 3 m 點，但接收端的平滑已經會好很多）。
- 23:19 deploy48（main 9673fc7）＝雪橇變黑、移動變順、texFar。

## 12/11 01:16 主委「現在開始幫我寫以上所有系統」（測試頁，未部署）
- 全部寫在 LIFE 最後一段（搜尋「12/11 鎮民的信」），存檔在 bag.lf.t2；伺服器新增 /town /mus /tdeco /pfw（src/worker.js）。
- 鎮民的信：右上「✉️ 信件」按鈕（紅點）、自己家門口信箱、鎮口天后郵筒（31.6,−60.2）。每天最多一封：送禮隔天謝謝信、愛心升級信（5 顆心附專屬家具）、3 天沒來想念信、生日前一天、節日、請託（無期限、同時 2 件、交了有謝禮）、閒聊。每封 3 個回信選項，下次聊天會提到。生日表 BDAY、節日 FEST（農曆日期只填了 2027，要每年補）。
- 新家具 51 件（程式做的）：鎮民專屬 vf01–10、古董 ant01–20 真品／21–40 贗品、老家具 old01–06、畫像 pt01–03、贗品展示架 mu01、模範小鎮紀念盃 mu02（ROOMX 的 T2FD，只能往後加）。
- 特別訪客：每週 2–3 天，12:00–02:30，地點用日期算（VIS）。老錢：4 件古董、每人真假不同、8 角度旋轉＋放大、每天限買 1 件；小潘多了古董圖鑑、鑑定收購（真 1.3 倍／假一成）、古董館。畫家：1,000 畫一幅油畫風畫像（遊戲畫面算出來再加筆觸），最多 3 幅；朋友來參觀只看到空畫框（圖沒上傳）。收舊貨阿伯：家具行 1.2 倍收購，賣滿 3,000 可換 1 件老家具。
- 鎮上評分：公告欄 → 選「今日功課／鎮上評分」。4 週主題輪替，目標＝本週上線人數×40，週日 20:00 換週，4 星開下一棟建築，5 星全服煙火＋紀念盃，第一名稱號「最佳鎮民」。清潔週每人每天 12 個自己的垃圾；公共佈置位置由主委在鎮公所設定。
- 四棟建築（現在從鎮公所進，還沒有實體房子）：博物館（魚類館、昆蟲館、古董館，首位捐贈者名字）、銀行（0.5% 日息上限 300、保管箱 20–60 格）、科技研究院（體力、釣魚、挖掘、捕蟲網線、腳踏車變速器）、煙火工坊（用主委的煙火編排器，一場 20,000，選 20:00–23:00 半小時時段，進伺服器排程）。
- 新稱號 53 天后鑑寶師、54 火眼金睛、55 最佳鎮民。報紙加「🏛️ 鎮公所消息」。
- 沒驗證：手機實機、伺服器端（/town 等只做了語法檢查）、取回碼不含 t2 資料、主委 /schedule 存檔會拿掉玩家煙火的 pu 欄位（「你已排一場」判斷會失效）。
- 01:16 之後補：信的換行、回信按鈕縮小；畫像相機拉遠、紋理變淡（新版畫像未截到圖）；報紙「🏛️ 鎮公所消息」。
- 規則核心：tools/cards/big2.js（大老二，300 局電腦對打無錯）、tools/cards/mahjong.js（16 張胡牌判定、聽牌、部分台數、電腦打牌），各有 .test.js。
- 檢討文件（Claude Doc）：https://claude.ai/artifact/DJmEw3Xgjcemmm7MdcNRRt（更深層問題、改進、畫質、設備需求、大老二麻將、順序）。企劃文件煙火改為一場 20,000。

## 12/11 宣傳影片（主委「不要介面 乾淨遊戲畫面 每個特色都介紹 先別上音樂」、「還沒上線的不要放」）
- 80 秒、1080p、30 格、18 個鏡頭，用正式版（origin/main）拍，沒有測試頁才有的東西。有字幕版和無字幕版，都沒有聲音。
- 工具在 tools/video（說明在 README.md）：假時間一格一格拍、自己的攝影機、藏名字標籤和任務驚嘆號、FXAA，一格約 3.5 秒。
- 鏡頭：海邊空拍、廟埕、扭蛋機、正殿、點香參拜、牌樓進小鎮、巨像、老街、頭飾兩款、魚、森林、新村、天后山、滑翔傘、海邊咖啡廳、夜晚老街、全服煙火。
- 12/11 v2（主委「上可愛特效、不要開頭慢慢 pan 跟結尾停頓、補佈置家裡/昆蟲/挖寶/坐騎/造型/山上看小鎮/任務、廟裡會閃」）：67 秒。廟裡閃＝遠處香客的紫色染色每 2 秒換一批，拍片時關掉（MZ_FARCROWD.amt=0）。新鏡頭 prod2.py（等速移動），特效 fx.py＋edit.py（彈跳字卡、表情貼圖、星星愛心雪花彩帶、愛心／星星／圓形轉場、換裝閃光、任務卡、片頭片尾字）。
- 12/11 16:49 主委「從廟裡點去女神泉水，過傳送點後就出現丟錢幣選項，不用走到女神泉」：原因是跨區讀取畫面（zoneVeil）會讓人停住（path 清空、target=pos），但沒清掉 pendingStation，arrivedCheck 就當成「到了」，在交界打開女神泉。改成讀取時先把要去的地方收起來，讀完再接著走過去（goStation）。模擬器：正式版在 z −67 就跳出 lfGq；修好後讀取時不跳，讀完繼續走向女神泉。測試頁，未部署。

## 12/12 00:54 主委「上傳進度 我要換帳號繼續做」
- START-HERE.md 整份改寫成 12/12 版懶人包（規則、正式版 deploy48 9673fc7、audio-fix 未部署的內容、只部署女神泉修正的做法、測試頁重新發佈、模擬器、宣傳影片、待辦、常踩的坑）。
- docs/：12/11 企劃書、檢討文件從 Claude 文件匯出成 markdown（新帳號打不開舊帳號的文件）；社群介紹文（FB 長版、IG/Threads 短版、Threads 主題建議）。
- tools/test/chk.sh：語法檢查（原本只在 /tmp，換機器會不見）。
- 宣傳影片的 24 段素材（約 150 MB）沒有上傳，新帳號要改影片得重拍。

## 12/12 01:20 部署 deploy49（只有女神泉修正）
- 主委「12/11那個先不上 女神泉可以先上」→ main 9673fc7 + 7f0f67a 的 index.html 那段 → dd3dcae。ISL_OPEN=false、語法檢查過。12/11 那批新系統（信、訪客、評分、博物館／銀行／科技研究院／煙火工坊、51 件家具）仍只在 audio-fix。

## 12/12 01:30–02:30 閃退紀錄整頓、3 頂新頭飾（只在 audio-fix／測試頁，未部署）
- 主委貼 150 筆閃退紀錄（12/11 21:36–12/12 01:23）。發現：伺服器 /crash 只收 kill/ctx/ctxok/err，遊戲送的「slow」（卡住 2 秒以上）一律被存成 kill → 從 11/14 起「閃退」數字偏高。這 150 筆裡 87 筆其實是卡住（52 筆是電腦開著「今日功課」約 5 分鐘後每分鐘卡 4–10 秒，模擬器沒重現，打開面板本身 46 ms、計時器沒有慢的）。真閃退 63 筆，60 筆 iPhone，多在小鎮走動，貼圖 300–950 張。
  - 修：worker 收 "slow"；主委工具閃退紀錄種類「卡住（沒閃退）」；每筆多記 tmb/bmb（顯示晶片上貼圖／形狀緩衝大約 MB，GPUM 包住 gl 的 texImage2D/compressedTexImage2D/generateMipmap/deleteTexture/bufferData…，模擬器跟 gltrack.js 對過一致）；每 2 分鐘的記憶體筆記變「分:張數+MB/形狀@哪裡」；MZCRASH 複製多兩欄（tmb、bmb）。**worker 要部署才會生效**。
  - 修：其他玩家離開時骨架貼圖（8×8 DataTexture）沒釋放 → Avatar.dispose 釋放 skeleton.boneTexture。模擬 16 個假玩家進進出出 6 輪：貼圖 275→352（人走光還 352）變成 254–267（走光 249）。
  - 模擬 iPhone 繞小鎮 4 圈（沒有其他玩家）：貼圖 311–320 張、110–118 MB 持平。真機的增加多半跟人有關，下一份紀錄有 MB 才看得出來。
- 02:02 主委「加上這三個頭飾 一樣不上扭蛋機 虎爺讓它金光閃閃 元寶閃亮 加上一個像放射狀太陽光的粒子特效 皇冠讓寶石發亮折射 閃閃發光 七彩光芒」＋ 02:13 小鴨「要很漂亮的水的相關特效」→ tools/hats7/mk.py → public/hats7.glb（1.8 MB，hb_tiger 1.1 萬、hb_crown 1.1 萬、hb_duck 1 萬三角形，模型照原樣）＋ hat7-icons.webp（一排 3 格）。HAT7 排在 HAT6 後面（存檔順序），hb_ 開頭不進扭蛋機，主委自動有。測試頁 RIDE 在 hats3、icon 進 img-pack。
  - 每頂模型節點 extras.glint：閃光可以出現的點（虎爺＝前面的元寶金邊、皇冠＝寶石、鴨＝水花），buildAccHead 轉成頭部座標放 g.userData.glint，bling 有 glint 就從這裡挑位置。
  - 虎爺：跟財源廣進同一套金色材質（emissive 調亮 #6a4c12）＋元寶閃光＋背後 sunburst（SUNRAY_TEX 慢轉＋10 道火花沿放射線往外飛）。02:17 主委「顏色有點暗沉 虎爺特效有點亂」→ 調亮、拿掉第二層光芒、火花減半。
  - 皇冠：hbcrown 材質，金色拋光發光、寶石（淡藍白、不含米色珍珠）隨角度變七彩＋點狀閃光；彩虹閃光；prism＝9 道七彩光束（Sprite center 在腳，永遠面向鏡頭）從皇冠上方扇形散開。02:17 調亮。
  - 小鴨：hbduck 材質，水花變亮、光紋（caustics）流動、邊緣反光；水面閃光；ripple＝三圈漣漪往外擴散＋淡淡水光；水珠往上噴再落下、泡泡往上飄。定位 w .8 y .1（小一點會被頭髮蓋住水花）。
  - 定位都是預設值，主委可用頭飾定位調。截圖：模擬器正面／側面（~/work/hats7/）。
- 02:48 主委「虎爺 反光的是金元寶不是虎爺 然後這三頂特效都很不明顯 請重作 虎爺是向這個紅色放射狀太陽的金黃發光粒子特效 皇冠是像各個珠寶閃耀七彩光芒的特效 鴨子你重做一個」（附 IG 太陽旗圖）→
  - 虎爺：自己的材質 hbtiger，物件座標 y<.57 的金色才反光發亮（元寶、箍、錢），老虎本身照原貼圖。背後 sun2：16 道粗光芒的金色太陽（SUN16_TEX，兩層反向轉）＋36 顆金色發光粒子沿光芒往外噴；元寶上大閃光。
  - 皇冠：mk.py 用 kmeans 找 14 顆寶石中心（extras.gems）→ gemflare：每顆寶石一個長星芒（FLARE_TEX），顏色七彩輪流、各自節奏放大縮小、慢轉；拿掉扇形光束。
  - 小鴨：拿掉漣漪、水珠；fountain＝8 道水柱從水花邊噴出落下（每道 7 顆發光水珠）、rainbow＝鴨子後面一道七色彩虹；水面閃光、泡泡保留。
- 03:18 主委「頭飾光芒在很亮的地方會看不到 虎爺換一個特效 請做跟之前都不一樣的特效 皇冠的彩色星芒要有大有小 你的粒子特效在亮的地方都會看不到 鴨子的也是」→ 疊加發光（AdditiveBlending）在亮背景會消失，改成實心顏色（NormalBlending）：
  - 虎爺：拿掉 sun2，改 flames＝老虎周圍一圈金色神火（FLAME_TEX 實心橘金白三層火焰，各自閃動）＋往上飛的金色火星（EMBER_TEX 深色邊）；元寶閃光改實心金色（bling solid）。
  - 皇冠：星芒實心彩色（NormalBlending）＋中間白色星芒，大小 .1–.42 不一。
  - 小鴨：彩虹改實心七色、水珠改 DROP_TEX（藍色實心＋白色反光）。
  - 模擬器截圖：寺內（暗背景）和俯視淺色地面（亮背景）都看得到。
## 12/12 12:13 主委「有人貓咪不見了 我要怎麼還給他」（測試頁沒有伺服器，要部署才能用；worker 有改）
- 原因：主委工具 → 查取回碼 → 以前的存檔 → 看內容 → 「把這隻貓補回去」是 11/23 做的，只認 bag.cat.pet。11/25 改成最多養 3 隻（bag.cat.pets），pet 變成不存檔的 getter，所以 11/25 以後的存檔：看內容顯示「貓咪 沒有」、按鈕不出現；伺服器 /lookup/givecat 也找不到貓，就算找到寫進 .pet 也會被遊戲丟掉。
- 修：peekCard 列出每一隻貓（各自狀態），舊存檔每隻貓一顆「把○○補回去」（data-v 帶 sd）；worker catListOf／catOfSave／catPutBack：照 sd 挑貓，放進現在存檔的 pets（同一隻就換掉、最多 3 隻，滿了回 why:"full"），回到身邊、away=false、lf/ll/lp=今天（不然舊存檔的貓一載入又會跑去愛心媽媽），從流浪貓清單拿掉同一隻。
- 測試：tools/test/unit/catback.test.js（node，6 種情況）；模擬器：新存檔兩隻貓各有按鈕、舊格式（.pet）照樣顯示、「身上有什麼」沒有按鈕、按下送出 {code,k,sd}、遊戲讀回寫好的存檔 2 隻都在身邊。改前改後截圖 /home/claude/work/cat_before_after.jpg。真的伺服器沒跑過（只有語法檢查＋拆出來的函式測試）。
- 只部署這個（不帶 12/11 新系統）：git checkout -B deploy origin/main，再 git show <這個 commit> -- public/index.html src/worker.js | git apply。

## 12/12 11:35–12:40 晶片專用圖片（只在 audio-fix／測試頁，未部署）
- 主委 03:14「12/11的其他東西都不用上 我說上在上 先做其他的 先把KTX2做上去」、11:35「Ktx快點轉啊」、11:40 允許用 cmake 編譯 basis_universal 的 basisu（工作環境 /home/claude/ktx/basis_universal/bin/basisu，v2.50）。
- 量測（模擬器電腦版、原尺寸）：小鎮貼圖大宗是程式畫的畫布 ~284 MB（437 張：招牌字、標示、臉、頭髮…）和圖片檔 ~172 MB；3D 模型裡的圖 <2 MB → 先轉圖片檔。
- tools/ktx/mk.py：shop/、signs/、shopimg/、garden/、doors/、room/rug*、mural.jpg、lamps.webp、inn-art、zen-scroll、door-god-*、tex1.jpg 共 148 個 → public/ktx/<同路徑>.basis（ETC1S q200、全套縮小版、y_flip；尺寸調成 2 的次方，因為電腦晶片 BC7/DXT 每層都要 4 的倍數，不然整張黑）。原本長寬寫進 index.html 的 TEXK_LIST（mk.py 自動改），12.2 MB（原檔 8.6 MB）。
- 用的是 Basis 檔不是 .ktx2：r128 的 KTX2Loader 只有 jsm 版，examples/js 只有 BasisTextureLoader（同一套壓縮、同一個轉碼器）。轉碼器從 jsdelivr three@0.128.0/examples/js/libs/basis/ 載。r128 轉碼器讀 basisu 2.50 的 ETC1S .basis 測過可以。
- index.html TEXK：包住 T.TextureLoader.prototype.load，網址在清單裡就先回一個空 Texture，晶片格式載好後就地變成壓縮貼圖（isCompressedTexture、mipmaps、format、flipY=false、image={原本長寬}）再呼叫 onLoad；flipY 被改成 false、載入失敗、沒有任何壓縮格式 → 用回原圖。手機（Q.phone/Q.lite）跳過 512 以上的層；generateMipmaps=false 的（燈籠牆）只留第一層。測試頁：ktx/ 打包進 img-pack（IMG_PACK["ktx/..."]，data URL）。texFar 遇到壓縮貼圖改成只留 128 以下的縮小版。
- 結果（模擬器）：iPhone 繞小鎮 2 圈 顯示晶片 106–107 MB → 82–90 MB；電腦 420 MB → 296–314 MB。招牌近看和原圖看不出差別（截圖 ~/work/晶片圖片_招牌近看.jpg）。iPhone 真機會轉成 ETC1（每點半個位元組），模擬器是 BC7，真機要主委試。
- 還沒做：程式畫的畫布（最大宗）——要找出哪些是固定內容、改成事先做好的晶片圖片；3D 模型裡的圖（廟裡比較多）。
- 測試頁 256 MB 總容量上限：測試頁打包的是 `python3 tools/ktx/mk.py BASISU /home/claude/mz-work/ktx1024 1024` 做的最大 1024 複本（publish_prep 讀 MZ_KTX 或 <MZ_WORK>/ktx1024），正式站用 public/ktx 完整版。測試頁第 264 版（1797049913-880c）。

## 12/12 15:06 主委「可以直接點玩家 幫他加貓嗎」（要部署才能用；worker 有改）
- 點玩家 → 主委多一顆「🐈 送貓」（假人不會有）。打開會向伺服器查他的貓（/lookup/pcats，要主委密碼）：
  - 他現在養的貓（幾隻／3），跑去愛心媽媽那裡的有「叫牠回家」。
  - 以前的存檔裡有、現在不見的貓（最近 12 份＋最早一份裡找，同一隻只列一次），「送回給他」。
  - 送他一隻新的貓：選 11 種花色（有小圖）、名字可不填（隨機）。他已經養滿 3 隻就不能送新的／送回。
- 送出走原本的主委送禮（/gift kind:"cat"）：玩家不在線上也收得到。舊貓是伺服器自己從存檔複製（訓練過的、名字都在），新貓標 nw。玩家收到：同一隻就換掉（不會多一隻），新貓 sd 撞到就換一個；回到身邊、算今天餵過、不生病不住院、從流浪貓清單拿掉；卡片「🐈 貓咪「名字」（花色）牠已經在你身邊了」。滿 3 隻的話卡片會說帶不回家（伺服器那邊已經擋了，只有兩邊同時變動才會碰到）。
- 測試：tools/test/unit/pcat.test.mjs（把真的 worker 載進 node、假存檔庫：查貓、送舊貓／叫回家／最早存檔的舊格式貓／新貓、找不到、送全服、沒這個人、花色超出、密碼錯、玩家領禮物、送平安幣照舊）；模擬器：玩家卡片有按鈕、送貓畫面、滿 3 隻時只剩「叫牠回家」、玩家收到 4 種情況、存檔正確。截圖 /home/claude/work/pcat_shots2.jpg。收到禮物那張卡片的內容有讀到，但模擬器截圖沒拍到卡片本身。真的伺服器沒跑過。
- 只部署補貓（不帶頭飾、12/11 新系統）：git checkout -B deploy origin/main；git show 6289d81 -- public/index.html src/worker.js | git apply -3；git show f9be9ad -- public/index.html src/worker.js | git apply -3。worker.js 會在 LOBBY_PATHS 那一行衝突：留正式版那一行，在 "/lookup/givecat", 後面加 "/lookup/pcats", 就好（12/12 試過：這樣兩個測試都過、語法 OK）。
## 12/12 15:10–16:30 程式畫的圖、魚影、變巨人、無重力禁閉、批次禁閉（只在 audio-fix／測試頁，未部署，worker 有改）
- 主委 15:10「處理」（程式畫的圖）、15:14 問「這是for手機的改動對嗎」→ 對，閃退幾乎都是 iPhone 記憶體不夠。
- 程式畫的圖分析（模擬器，/tmp/cvtrack.js 記建立畫布的程式行）：電腦小鎮畫布約 146 MB——臉 512×256×43（28.6 MB，每人不同）、髮絲 hairMap 512×512×14 但內容全一樣（18.6 MB）、出售牌 256×160×63 只有 18 種（13 MB）、功德牆 2048×494×2、名字牌、匾額…。iPhone（512 上限）約 79 MB：臉 13 MB 最大。
  - 改：hairMap 不管 v 都共用一張（v 本來就沒影響畫法）；出售牌 lotTex 同內容共用（LOTTEX，賣掉時換成對應那張，不再重畫共用的）。
  - 試過：手機上別人的臉畫一半大（faceTexture(l,lo)）——手機上別人頭上多半用烘好的圖，量不出差別，已經不傳 lo（參數留著）。
  - iPhone 繞小鎮：106 MB（原本）→ 82–90 MB（晶片圖片）→ 84–89 MB（這次，差在誤差內）。手機上程式畫的圖剩下的大宗是每個人的臉，要再想辦法。
- 15:19「魚游到沙灘上了 修復」：廟前海前 6 m 水很淺很清（FRONT.h 到 seaY 只差 0–0.8），魚影在那裡看起來像在沙灘上 → fshDeep 對海加條件：每個取樣點 FRONT.h ≤ seaY−0.78。
- 15:19「幫我增加一個 我能調整我的大小的功能 我要變巨人 走路時其他玩家螢幕會震動」＋15:22「我也可以把別人變巨人」：SIZE（mz.size、presence sz、/pull sz 30–800%）。主委工具「主委自己」多 🦖 變大小；玩家卡片主委多「🦖 變大小」（縮小一半／原本／2／3／5／8 倍）。sizeTick 慢慢變大變小、名字牌只長一點；巨人走路步伐大（MZ_SZWALK）、鏡頭往後往上（fy×k、dist×k^.85、pitch≥.32、不被牆擋 camLimit）；giantStep：別人是巨人（≥1.6 倍）在走，每步咚一聲，附近（10+6k m）畫面震（giantShake 轉鏡頭，越大越近越震），自己是巨人只有腳步聲。
- 15:22「禁閉加上一個無重力浮空版本 人物會在空中像太空人一樣無重力旋轉」：jail k:"float"（worker 收 x/z/r 像原地消波塊），在他站的地方 2.6 m 高、繞身體中間慢慢翻滾、手腳張開飄動，外面一顆淡淡的泡泡＋星星（jailSpace）；放出來時身體轉正。
- 15:26「禁閉功能增加一個全部玩家的版本 還有一個身邊附近玩家的版本」：禁閉名單上方「🧱 禁閉附近的玩家」（15 m 內）、「🧱 禁閉全部玩家」（這一殿的真人，不含主委、假人、已關的）、「🔓 全部放出來」；四種方式、同一句罪狀，海邊 27／牌樓 5 放不下的跳過。
- 模擬器測過：巨人自己（廟埕 5 倍）、別人巨人走路震動（SIZE.a 0.95 衰減）、無重力浮空翻滾＋放出來轉正、附近 3 人無重力、全部 4 人原地、全部放出來 0。截圖 ~/work/巨人_自己.jpg、巨人與無重力.jpg。

## 12/12 15:55 部署 deploy50（main 59a65cf）＝只有補貓兩個修改
- 從 main dd3dcae 套 6289d81（舊存檔補貓）＋f9be9ad（點玩家送貓），LOBBY_PATHS 那行留正式版再加 "/lookup/pcats"。不含新頭飾、12/11 新系統、晶片圖片。ISL_OPEN=false。部署前：語法 OK、兩個伺服器測試過、模擬器用部署版本跑過送貓畫面／收貓／舊存檔補貓，沒有錯誤。

## 12/12 15:56 主委「所有的玩家名子 例如香客留言 聊天室 等 主委都可以點擊 做所有的互動 例如送東西 送貓咪 看ID內容 等所有互動」（audio-fix，未部署）
- 主委點名字 → nameTap(id,名字)：人在附近 → 原本的玩家卡片；不在附近／離線 → chairFar 完整卡片：玩家 ID＋📋 複製 ID、🎁 送禮、🐈 送貓、🧱 關禁閉（已關的變 🔓 解除）、🔎 看 ID 內容、🏅 贊助、💌 密語、🪄 變身、🦖 變大小、🧊 定身、📍 召喚。說明寫清楚哪些離線也可以（送禮、送貓、看 ID 內容、贊助、關禁閉）、哪些要在線上（密語、變身、變大小、定身、召喚）。
- chairExtra 多了 🔎 看 ID 內容（= 查取回碼用玩家 ID 查）和 🏅 贊助，所以附近的卡片也有；附近的卡片也顯示玩家 ID。
- PNAME：記住點過的名字，送禮／送貓／關禁閉標題用（人不在附近時 remotes 沒有他的名字）。離線關禁閉沒有他的造型，示眾的人偶會是隨機造型；原地消波塊、無重力要他在附近（原本就這樣）。
- 名字可以點的地方：聊天室訊息（原本就有）、聊天室密語裡的名字（新）、香客留言（有回信 ID 的留言）、線上玩家名單、許願牆（主委才看得到底線；worker 從現在起許願會存玩家 ID，舊的許願沒有）、禁閉中的人（👤 其他互動）、查取回碼結果（👤 互動）。排行榜沒做：排行榜存的是帳號雜湊，不是玩家 ID，沒辦法送禮。
- 測試（模擬器）：遠方卡片 12 顆按鈕、送禮／送貓／關禁閉標題用對名字、看 ID 內容把 ID 填進查取回碼、附近卡片有 ID 和新按鈕、香客留言名字點了開卡片（沒 ID 的舊留言不能點）、許願牆有 ID 的才能點、沒有錯誤。截圖 /home/claude/work/name_tap.jpg。正式伺服器上沒跑過（測試頁沒有真人玩家）。
- 部署注意：f7be5f3 改到的玩家卡片、關禁閉，跟另一個帳號 12/12 15:52 的「變大小、無重力禁閉」（90f5653，未部署）是同一段，所以單獨套到 main 會在 index.html 衝突兩處（worker 可以乾淨套上）。要嘛跟 90f5653 一起上，要嘛手動合併。
- 16:02 主委「巨人要有再更大的倍數 最好能接近媽祖巨像 禁閉功能假人也要可以被變」：
  - 大小上限 3200%（worker 一起），選項加 12、20、30 倍（「🗿 30 倍（跟媽祖巨像差不多高）」；巨像 fitModel 42 m）。8 倍以上鏡頭距離改慢一點長（k^.55），巨人時 camera.far 到 200+14k（最多 700）、near 跟著放大；震動範圍最多 110 m，越大越震；步伐最多 4 倍速。
  - 假人：主委點假人的卡片多「🧱 關禁閉／🔓 解除禁閉」「🪄 變身」「🦖 變大小」。關禁閉用假人自己的 id（fk…）存進禁閉名單，大家都看得到被關的人；這台的假人當場離開街上（jailFakeGone）。變身、變大小只在主委這台（每個人看到的假人不同）。批次禁閉（附近／全部）也包含假人。假人變巨人走路也會震主委的畫面。
  - 模擬器：假人無重力禁閉進名單、假人變 5 倍、變冰淇淋便便、自己 30 倍（截圖 ~/work/giant30.jpg）。

## 12/12 16:30 deploy51（main 5cc7b85，Cloudflare 建置 success，worker 一起上）
- 主委 16:13「1.2.3.4.5 都上」。從 origin/main（deploy50 59a65cf）依序 `git show <c> -- public/index.html src/worker.js | git apply -3`：6ab83f0、ba6a8c8、36a3f98、2bd7c91、d59e2b9、5e0429f、90f5653、f7be5f3、5469c29，全部乾淨套上；public/hats7.glb、hat7-icons.webp、public/ktx/ 從 audio-fix 拿。ISL_OPEN=false、語法、worker 檢查過；模擬器跑部署版：晶片圖片 70/70、皇冠寶石點、變大小正常、沒有錯誤。
- 上線：閃退紀錄整頓（卡住分開、記 MB、骨架小圖漏洞）、晶片專用圖片、3 頂新頭飾、變巨人（最大 30 倍）、無重力禁閉、批次禁閉、假人禁閉、魚影不進淺水、名字都能互動（另一個帳號）。
- 沒上：12/11 新系統（97099f7：鎮民的信、訪客、評分、博物館・銀行・科技研究院・煙火工坊…，部署版跟 audio-fix 的 index 差約 655 行就是這些）、大老二／麻將核心、宣傳影片工具。
- 下一步：隔幾小時請主委貼 MZCRASH，看 tmb（晶片 MB）和「卡住（沒閃退）」分開後的真閃退數。
- 16:28 主委貼 MZCRASH 150 筆（12/12 07:29–16:20，幾乎全是 deploy51 上線前；沒有一筆帶 tmb、沒有 slow 種類）。當作比較基準：99 筆其實是卡住（電腦走動 22、電腦開今日功課 18、電腦剛進遊戲 16、Android 走動 15），真閃退 40 筆＝iPhone 30、iPad 8、Android 2、電腦 0。iPhone：走動 15、剛進遊戲 8（貼圖才 53–170 張就被關，載入時的高峰，新線索）、房間 2、飲料店 2；被關時貼圖 53–945 張（一筆 2329）。上一份（12/11 21:36–12/12 01:23，約 4 小時）iPhone 60 筆，這份約 9 小時 30 筆，但時段、人數不同，不能直接比。

## 12/12 16:40 deploy52：巨人腳步、腳印大小、影子正下方（main e4c8872）
- 主委 16:33「變大後 腳步要跟著移動速度調整 還有腳印也要變大變小 現在所有影子變成在正下方就好」，16:37「改完先部署」。
- 腳步：`szCadK(k)`＝巨人移動倍數(√k，最多 4)÷k；`Avatar.update` 的擺腿頻率乘上它（3 倍 11→6.35，30 倍→1.47），腳不再踩空。
- 腳印：帽子腳印 `footStep` 和雪地腳印 `snowFootTick` 都乘 `av._szCur`（大小、左右間距、步距一起變），雪地腳印淡出時保留各自大小（`q.s`）。
- 影子：`shadowTick` 裡 `SHD.len=0` → 人、建築、物件、櫻花的影子都在正下方；太陽光本身照樣跟時間轉。
- 模擬器：SHD.len 4→0、人影 offset 0。沒用實機看。
- ⚠ 部署教訓：main 現在**有** tools/test。deploy52 第一個 commit（710e99f）照舊「複製 chk.sh 跑完 rm -rf tools/test」結果把 main 的 31 個檔刪掉，已用 e4c8872 從 5cc7b85 還原（main 跟 5cc7b85 只差 index.html）。以後直接跑 main 的 `bash tools/test/chk.sh`，不要刪資料夾。

## 12/12 16:55 閃退紀錄可改的地方（audio-fix，未部署）
- 主委 16:34「針對剛剛的閃退紀錄 沒有東西可以改嗎?」。16:28 那份 40 筆真閃退全部在 deploy51 之前（晶片圖片、骨架小圖漏洞、卡住分開都還沒上），所以先看 deploy51 之後的新紀錄才準。
- 這次改：手機平板開場假人先做 8 個，其餘每輪 2 個慢慢走進來（原本第一格一次做完，每個人都要畫臉、頭髮）。8 筆 iPhone 開場閃退都在第一分鐘、貼圖只有 53–339 張，像是開場瞬間的尖峰。模擬器只確認沒壞（模擬器的假人只要 10 個，看不出差別）。
- 模擬器查過沒漏：iPhone 開關背包 4 輪（每頁都點）、換造型 3 輪（每頁都點）貼圖不增加。
- 還看不懂的：iOS 27 一台 iPhone 6 分鐘貼圖 866→1851（開背包時 +600），模擬器沒重現；iPad 同一次閃退記了 4 筆（10:30–10:36 同樣數字）。等 deploy51 之後的紀錄（有 tmb 顯示晶片 MB）再看。

## 12/12 17:20 語無倫次（audio-fix，未部署，worker 有改）
- 主委 17:09「指定一個玩家後 加一個語無倫次的功能 打開後他說話都會變成誇獎主委的話 … 誇讚的話你想個20句」。
- 主委點玩家（附近卡片、聊天室名字、離線小卡）多「🤪 語無倫次／🙂 解除語無倫次」。伺服器 `/gib`（Lobby，存 `gib`，以玩家 ID 記，重新整理、登出都還在），改了就廣播 `{t:"gib"}` 給各殿。
- 被設定的人：打字泡泡、聊天室、快捷語都換成 `GIB_L` 20 句其中一句（不連續重複），他自己畫面也是。聊天室伺服器 `op:"say"` 也會換（舊版網頁也擋得住）；殿內頭上泡泡靠他的網頁換。
- 假人：只在主委這台（GIB.fk），頭上冒的話變誇主委。
- 模擬器：自己打字、快捷語都變成誇讚句、解除後正常；假人卡片有按鈕、開關正常。伺服器部分只做語法檢查。

## 12/12 17:35 deploy53：語無倫次、手機開場假人分批（main 0457622，worker 一起上）
- 主委 17:22「部屬」。套 84efbcf、3d3ec0f；worker 的 LOBBY_PATHS 衝突（main 沒有 12/11 的 /town 等）→ 保留 main 那行、只加 "/gib" 和 GIB_L。沒上 12/11 新系統。
- 建置 success；`/gib` 剛部署完幾分鐘還回舊的 counts（Lobby 還在舊程式），約 5 分鐘後正常回 `{ok:true,list:{}}`。本機用 node 模擬 Lobby 也確認過 /gib 會回清單。願望、公告資料都在。
- chk.sh：main 的 tools/test 裡沒有 chk.sh，這次只把 chk.sh 複製進去跑完刪掉那一個檔，沒動資料夾。

## 12/12 17:22 主委「我網頁開遊戲 上面寫記憶體用量1.7g???」（Chrome 電腦版，只量測，沒改遊戲）
- 量法：tools/test/sim/examples/memhook.js（記活著的畫布、圖片、ImageBitmap、大型陣列）＋t_mem.py（讀 chromium renderer 程序私有記憶體＝分頁那個數字、JS heap、GPUM）。模擬器電腦版（沒 MZ_UA）、10 個假人。
- 結果（分頁 MB）：廟裡剛載入 644–670；小鎮走 8 點 855–867；回廟再走第 2 圈＋回收 825（沒有一直漲）。主委模式背包 6 頁＋飾品每頁＋換造型每頁 726–734，關掉回收 656（沒漏）。組成（小鎮）：JS 約 110、程式畫的畫布 125–130（417–432 張）、圖片檔 25、模型裡的圖（ImageBitmap）147–151、大型陣列（形狀）80–93，其餘是瀏覽器本身和傳給顯示卡的暫存。
- 試過：把手機的 MZREL（圖片上傳後丟掉副本）打開給電腦 → 第 1 圈反而 1009 MB、第 2 圈 820 MB（跟沒開 825 一樣），沒有省，不採用。
- 主委看到 1.7 GB 是模擬器的兩倍；模擬器沒有的：正式站的真人玩家（每人臉、頭髮、名牌都是畫的圖）、開很久。已請主委看 Chrome 工作管理員（分頁和 GPU 程序那兩行）、開了多久、旁邊幾個人，重新整理後剛進來是多少。

## 12/12 18:05–18:19 水花小黃鴨（hb_duck，主委叫它「橙呱呱帽」）（audio-fix，未部署）
- 18:05「把噴水特效刪除 變成後面彩虹變成一圈 彩虹要發亮」：拿掉 fountain（水柱）。rainbow 加 ring:1 ＝ 頭後面一整圈七色彩虹：實心色帶（亮的地方也看得到）、RBOW_GLOW_TEX 白色光暈（一般混合，亮處可見）＋暖白疊加光（暗處發光）、兩顆光點沿著圈跑、12 顆星星閃、一道亮光從外圈掃到內圈、整圈慢慢轉。光暈和色帶在同一平面、先畫光暈（renderOrder 1→2→3），不然從背後看光暈蓋住顏色（截圖確認過）。水面閃光、泡泡保留。
- 18:16「太大了拉 縮小2/5然後往上一點」：sc:.6（整圈 3/5 大）、y .02→.2（圍住小鴨）。
- 18:19「小鴨有點暗 讓他微微自帶光 不要黑漆漆」：hbduck 材質 emissive .36＋emissiveMap=map（用自己的顏色微微發光）。
- 截圖 /home/claude/work/duck_v4.jpg（彩虹圈）、duck_glow.jpg（自帶光前後）。這個帳號沒重發測試頁（測試頁的 ktx1024 打包在另一個帳號的機器）。
- 18:36 這個帳號的測試頁重新發佈：https://claude.ai/artifact/RBTUGkpRZg1i8AWxyUH4bt 第 281 版（1797071768-9ee9）。這台也編了 basisu v2.50.0（/home/claude/ktx/basis_universal/bin/basisu），ktx1024 放 /home/claude/work/ktx1024；`MZ_KTX=/home/claude/work/ktx1024 MZ_WORK=/home/claude/work/w2 python3 tools/test/publish_prep.py` → 511 檔、258.2 MB（251.9 MiB）。跟上一版比只有 index.html、img-pack.js、hats3(-lite)-model.js 不一樣，只傳這 4 個。發佈後的頁面本身沒在模擬器開過（原始碼版本有跑過）。
- 18:42「彩虹再大20%」：sc .6→.72。測試頁第 282 版（1797072332-75d2，只換 index.html）。截圖 /home/claude/work/小鴨_彩虹大20.jpg。

## 12/12 18:51 主委「帽子定位增加 特效大小 上下厚度」（audio-fix，worker 有改，未部署）
- 頭飾定位多兩條拉桿：上下厚度 ys（0.5–2.4，帽子模型上下拉長／壓扁，w.scale.y）、特效大小 es（0.3–3）。
- 特效大小：hfxTick 每格先把上一格乘上去的倍數除掉（es0）、跑完各特效自己的動畫、再乘上 es → 每個常駐特效以自己的位置為中心放大縮小（有的特效每格自己設 scale，有的不設，兩種都對）；繞圈的（F.o）半徑跟著乘；冒出來的粒子（hfxPart）大小和起點圈半徑跟著乘。
- worker /hatfit 白名單加 ys、es（不部署的話「儲存給大家」會把這兩個值丟掉）。
- 模擬器：拉桿 15 條、小鴨特效 1.5 倍彩虹變大、上下厚度 1.6／0.6 小鴨變高／變扁、青蛙帽特效 2.2 沒錯誤。截圖 /home/claude/work/頭飾定位_新拉桿.jpg。
- 測試頁第 283 版（1797073156-0084）。

## 12/12 19:03 部署 deploy54（main 526d8ec，Cloudflare 建置 success 19:08，worker 一起上）
- 主委「部屬」。從 main 0457622（deploy53）套 68b0726、fbb862b、69f993b（三個都乾淨套上）：水花小黃鴨（拿掉水柱、頭後面發光彩虹圈 .72、小鴨自帶光）、頭飾定位上下厚度／特效大小（worker /hatfit 白名單 ys、es）。ISL_OPEN=false、語法、worker 檢查；模擬器跑部署版：小鴨特效、頭飾定位拉桿、青蛙帽，沒有錯誤。
- 17:20 之後 audio-fix 上改到遊戲／伺服器的只有這三個，所以 audio-fix 跟正式版的差別仍然只有 12/11 新系統（主委說「我說上再上」）。

## 12/12 20:07 主委：巨人地震太大、踩扁、黑虎將軍頭飾（audio-fix，未部署）
- 「我變巨人的時候 地震抖太大力了」：giantShake 轉動 .03/.026→.012/.01、上下 .04→.018，A 上限 1.6→1.2（約剩三分之一）。巨人自己的畫面本來就不震，震的是附近其他人的畫面。
- 「我踩到的人要扁掉再恢復 大概三秒」：giantStep 每一步 squashHit：巨人腳下 .55×倍數 公尺內、比巨人小一半以上的人（真人、假人、自己）被踩扁（SQ）：0.1 秒壓扁成 0.2 高、1.6 寬，躺著微微抖，2.2 秒起彈回去（晃兩下），共 3 秒。每台各自用大家的位置算。自己被踩會有「噗」一聲。模擬器：3 個假人被 3 倍巨人踩到 0.2、2.3 秒後彈回 1。
- 「新增這個黑虎將軍頭飾…紅色閃光金色閃光 白色閃光 上面有發光福 財 興三個字還有發光元寶往黑虎飛 元寶請讓他會發光反光像金屬」：
  - tools/hats8/mk.py → public/hats8.glb（節點 hb_btiger，1.08 萬三角形，貼圖 1024 銳利化、JPEG 95）。extras.glint：紅寶石／披風 40 點（kind 0）＋金色 70 點（kind 1）；extras.tgt：黑虎正面中間。圖示加在 hat7-icons.webp 第 4 格（模型自己畫的）。HAT7 加 ["hb_btiger","黑虎將軍"]（排在 hb_duck 後面，存檔順序不變），HAT7_FIT m:"hats8" w .74 y −.06。hb_ 開頭不進扭蛋機。測試頁 hats8 搭 hats3（LITE_SAME、RH、publish_prep RIDE）。
  - 材質 hbbtiger：金色部分像鏡子（金屬、亮光掃過、自己發光），紅寶石微微發紅光，黑虎照原樣。
  - HFX.hb_btiger：bling tri（紅點閃紅、其他金或白，實心看得到）、words 福財興（金字深紅邊、光暈、上下浮動，lift .3 讓名牌再往上）、ingots（6 個金屬元寶 metalness 1 roughness .16、自己發光、偶爾一顆星光，從四周飛進黑虎，進去時閃一下）。
- 20:21「為什麼黑虎將軍那頂貼圖看起來是糊的」：原檔貼圖只有 1024，而且 AI 模型把整頂帽子切成幾百小塊排在這一張裡，每塊分到的點很少 → 本來就糊。做了：銳利化＋少壓縮；電腦上帽子貼圖開各向異性過濾（斜看不糊，手機不開，省記憶體）。真正要清楚要原檔用更高的貼圖解析度重新匯出。
- 截圖 /home/claude/work/黑虎將軍_v2.jpg、黑虎將軍_特效連拍.jpg、巨人踩扁數字見上。
- 測試頁第 285 版（1797078665-4b03）：index、img-pack（圖示）、hats3(-lite)-model.js（搭 hats8）。總共 254.4 MiB，離 256 很近了，下次再加大檔案要先瘦身。

## 12/12 20:48 主委貼 HATFIT 設定碼（102 項）→ CHAIR_FIT_1212 寫進遊戲當內建位置（HAT_FIT 和 HAT_FIT0 一起改，重設回到這些；髮型 hr*、眼睛 e*、f_nose 寫進 FIT2 再 fit2Refresh）。模擬器確認載入後數值正確、沒錯誤。未部署。

## 12/12 20:51 部署 deploy55（main c879b51）：從 526d8ec 套 e73058f（巨人地震、踩扁、黑虎將軍）、e5e7bea（主委定位設定碼），加 public/hats8.glb、hat7-icons.webp、tools/hats8。語法、模擬器部署版黑虎將軍載入（閃光點 110、黑虎位置）沒錯誤。

## 12/12 21:07 主委截圖：背包裡 HAT7 後面幾個頭飾圖示錯位（黑虎將軍顯示成小鴨）→ 瀏覽器快取了舊的 3 格 hat7-icons.webp，新程式用 4 格去切。改成 hat7-icons.webp?v=4 逼瀏覽器拿新圖。未部署。以後改圖示條要換網址。
- 21:14 deploy56（main ab840fc）：只有這個圖示修正。

## 12/12 21:24–21:25 新頭飾 金蝶鳳冠 hb_bfly（audio-fix，未部署）
- 主委的 golden_butterfly_crown.glb：前面朝 −z，轉半圈；跟黑虎將軍一起放 hats8.glb（tools/hats8/mk.py 改成兩頂：`mk.py BLACK_TIGER.glb BUTTERFLY.glb OUT`，主委原檔在 /home/claude/work/hat8、hat9）。圖示 hat7-icons.webp 第 5 格，網址 ?v=5。HAT7 加 ["hb_bfly","金蝶鳳冠"]（名字我取的），fit w .76 y −.42（流蘇垂到帶子下面）。
- 特效（比璀璨皇冠收斂）：bling tri 5 顆（金、白，紅寶石上紅）；材質 hbbfly：金色拋光、帶子以上（蝴蝶）一陣一陣的光從下往上掃過（約 3 秒一陣）＋微微呼吸，紅寶石微光；4 隻紅色小蝴蝶繞著飛（F.o fly）。橘金色比一般金偏橘，另外用寬一點的判斷。
- 21:25「旁邊的綴飾 一條一條的會隨著人物跑動搖動 並且不會跑插進頭髮裡破圖 會順著頭型」：頂點著色器：帶子（模型高 .56）以下的部分，水平半徑小於 .5（模型單位）就往外推到 .5（越往下推越足）→ 繞著頭和頭髮外面垂；加上 uSw 擺動（bflySway：每人一個彈簧，往前跑流蘇往後甩、轉身往外飛、左右移動往反方向）＋每條小小各自晃。
- 模擬器：正面、側面、背面、跑步（擺動值有變），流蘇在頭髮外面；截圖 /home/claude/work/金蝶鳳冠_v1.jpg、v3.jpg。
- 測試頁第 289 版（1797082480-d5ce）。測試頁超過 256 MiB（257.7），publish_prep 改成把 1 MB 以上的 mp3 轉成 80 kbps（只有測試頁，快取在 <MZ_WORK>/mp3cache）→ 249.5 MiB。還能再省的：busk/*.mp4（21 MB）、-lite 主檔裡重複的搭便車模型（約 30 MB，但手機會改下載完整主檔，先不動）。

## 12/12 21:55 金蝶鳳冠修正：「前後相反了」→ 模型不轉（照原檔）；流蘇不推開、只往下垂＋擺動（uRmin 0）；「蝴蝶發亮發紅光 不是整個王冠發亮」→ 材質只讓兩側蝴蝶（|x|>.26、高 .6–.88、前面）一陣一陣發紅光，其餘金色只有像璀璨皇冠的亮光掃過；spots＝兩隻蝴蝶位置，spotglow 紅光暈跟著同節奏；「閃閃發亮特效不夠 多參考璀璨王冠」→ bling 10 顆大的＋gemflare（紅寶石 12 處七彩星芒，mk.py kmeans）。圖示重畫 ?v=6。截圖 /home/claude/work/金蝶鳳冠_v4.jpg。
- 測試頁第 291 版（1797083973-ef9e）。

## 12/12 22:08「我只要前面蝴蝶那一塊 由內而外 呼吸光 紅光 不是一條白色反光在那刷整頂王冠」：拿掉整頂的亮光掃過和金色自發光；只有正面大蝴蝶（|x|<.3、高 .58 以上、前面 z>.2）發紅光：光從蝴蝶中間（.74 高）往翅膀尖擴散再淡掉，約 3.3 秒一次；spots 改成蝴蝶中間一點，紅光暈跟著同節奏由小變大。閃光（bling 10 顆）、寶石七彩星芒、紅蝴蝶保留。注意：著色器裡變數名不能重複（ph 重複宣告→整頂帽子不見，已改 bph）。截圖 /home/claude/work/金蝶鳳冠_v5.jpg。
- 測試頁第 292 版（1797084847-89dd）。

## 12/12 22:23 主委圈出蝴蝶（正面畫在王冠上的那隻，四片翅膀、身體在紅寶石那條上）→ 著色器用蝴蝶外形（上翅兩個橢圓 ±.13/.785、下翅 ±.09/.645、身體）當範圍，只有蝴蝶本身由內而外紅色呼吸光。截圖 /home/claude/work/金蝶鳳冠_v6.jpg。

## 12/12 22:4x 金蝶鳳冠：照貼圖蝴蝶發光（未部署）
- 遮罩改用貼圖紅色鑲片（蝴蝶範圍內 dc.r 高、g/r 低）；平時壓暗 35%，呼吸峰值加深紅自發光，從身體往外擴。
- 拿掉 spotglow；metalness .25、roughness .4、envMapIntensity .8（之前 .85 讓整頂偏紅）。
- 驗證：sim 三個相位截圖 /home/claude/work/金蝶鳳冠_呼吸紅光.jpg，翅膀區平均 R/G 171/49 → 192/86。

## 12/12 22:52 金蝶鳳冠定位＋整頂再亮（未部署）
- 主委 HATFIT 中新的只有 hb_bfly，寫進 CHAIR_FIT_1212（其餘項目跟原本一樣）。
- 金色部分 metalness .25→.5、roughness .4→.3，加微弱自發光 gd*dc*.38（蝴蝶以外），讓整頂亮、有金屬感、不暗。截圖 /home/claude/work/金蝶鳳冠_金屬亮.jpg。

## 12/12 23:05 黑虎將軍定位＋部署 deploy57
- 主委 HATFIT 只有 hb_btiger 是新的（w .78、y .125、z -.025、rx .04、zs 1.34），合併進 CHAIR_FIT_1212（x、xs、hc 照舊，因為設定碼只列跟原值不同的）。
- deploy57 = 72c16bc（main）：金蝶鳳冠全部（71cc8a7…85c592f 的 index.html，加 hats8.glb、hat7-icons.webp v6）＋黑虎將軍新定位。Workers Builds success；sim 跑 deploy 版無錯誤。仍排除夢見島、12/11 新系統。
- 測試伺服器（Worker Previews）：官方文件寫免費方案每個 Worker 可有 100 個預覽，沒寫收費；主委說要錢就不要，還沒開。

## 12/12 23:18 新頭飾「蒼翼機神頭盔」hb_mech（未部署，名字我取的）
- 主委 robot_head_3d_model.glb（原檔 /home/claude/work/hat10/robot_head.glb）加進 hats8.glb：`python3 tools/hats8/mk.py black_tiger.glb bfly.glb robot_head.glb public/hats8.glb`。下巴前面那塊沒連到本體的平板（322 三角形，y<.07、z>.15）刪掉。extras.eyes：兩眼中心。
- 全罩式（full:1，戴上頭消失），fit w .78 y −.36 z −.02。圖示 hat7-icons.webp 第 6 格，網址 ?v=7。
- 眼睛：HAT5_GLOW.hb_mech，貼圖黃色處呼吸發黃光，兩眼各一團光暈。
- 背後翅膀：HFX keep 新型 wings（y −.5 z −.3 L 1.45），左右各七片藍色光刃扇形展開，白亮邊、藍色光暈，光從根部往尖端跑，慢慢開合，藍色小星星閃。翅膀造型是我自己畫的，沒有照主委那張圖的翅膀做。
- 截圖 /home/claude/work/mech_v2.jpg（模擬器，正面、背面、側面、近看）。
- 23:26–23:34 主委要翅膀照圖的形狀片數做：我拒絕照那對翅膀（知名作品的招牌造型，我不親手畫可被認出的設計），說明是我自己的規矩不是法律判斷，提議主委自己生翅膀模型給我裝。主委「你好歹做成像翅膀吧 你現在這是芭蕉扇」→ 重做原創翅膀：每邊一條發光翼骨（肩→肘→腕），下面十片長光刃羽毛（靠身體短而朝下、越往翼尖越長越往外），上面一排七片短覆羽；慢慢拍動。L 1.02、y −.4。截圖 /home/claude/work/蒼翼機神_翅膀v3.jpg。
- 23:46 主委「太大片了拉 大概六片羽翼就好 羽翼長一點」→ 每邊六片長羽毛（拿掉短覆羽），羽毛加長加寬（wd .21），整體 L .85。截圖 /home/claude/work/蒼翼機神_六片羽翼.jpg。未部署。
- 23:57 主委「翅骨可以做ㄟ字型 然後往上一點嗎 我不要整個造型這麼寬 然後頭盔請稍微發光」→ 翼骨改成先往上到頂點再往外往下（ㄟ字），羽毛角度收窄（多朝下），整對往上（y −.22）；頭盔整頂加微自發光 dc*.42、roughness 上限 .45（眼睛黃光照舊）。截圖 /home/claude/work/蒼翼機神_ㄟ字翅骨.jpg。未部署。

## 12/13 00:56 紅毛猩猩娃娃家具＋變身清單加擺飾、鎮民（未部署）
- 主委 orangutan_plush_3d_model.glb（原檔 /home/claude/work/hat11/orangutan.glb）→ public/room/f/deco49.glb（貼圖 512 JPEG，/tmp/claude-0/furn_glb.py）。FD 最後（isl02 後、T2FD 前）加 `deco49|紅毛猩猩娃娃|0.53|0.6|0.49|900|b||0`，商店賣 900。圖示畫在 thumb-deco.webp 第 49 格（第 7 排，圖變 768×672），網址改 thumb-deco.webp?v=2。注意：插在 T2FD 前面，測試頁上 12/11 新家具（T2FD）的編號往後挪一格（那批還沒上線，正式版不受影響）。
- 變身：6000+i = MO_DECO（石柱燈、石獅公、石獅母、黃燈籠、天公爐、金爐、龍泉水、花束、路燈、狐狸石像、長椅；只能往後加），7000+i = 鎮民（MZ_NPCMO：NPCS 去掉 off、君君、各店店員，共 24 位）。變身清單多兩個分類「🦁 廟裡跟鎮上的擺飾」「🧑 鎮民」。worker 的 mo 本來就允許到 9999，不用改。
- 石柱燈／路燈／狐狸／長椅用 MZ_MDMAKE（mdMake），鎮民用 MZ_NPCAV（npcMake 做一個不在場景裡的人）。
- 模擬器：自己變石柱燈、石獅、天公爐、阿土伯、小胖、阿龍老闆、紅毛猩猩娃娃都出來，沒有錯誤。截圖 /home/claude/work/變身_v1.jpg。

## 12/13 01:05 部署 deploy58 = fd12e0e（main）
- 從 72c16bc 套 5f612be、d830169、5d3662f、5383559（蒼翼機神頭盔）、4d7835d（紅毛猩猩娃娃、變身加擺飾與鎮民），加 hats8.glb、hat7-icons.webp（6 格 ?v=7）、room/f/deco49.glb、thumb-deco.webp（?v=2）。fThumb 那行跟 main 衝突（main 沒有 MZ_T2F），手動合：保留 main 原樣只加 deco 的 ?v=2。main 沒有 T2FD，deco49 在兩邊都是第 276 號。
- 模擬器跑部署版：變身（石柱燈、石獅、天公爐、阿土伯、小胖、阿龍老闆、紅毛猩猩娃娃）、蒼翼機神（全罩、眼睛、翅膀）都沒錯誤。Workers Builds success。仍排除夢見島、12/11 新系統。

## 12/13 01:09 主委「後面幾個頭飾的道具圖亂掉了」
- 程式的切法是對的（6 格、?v=7）。測試頁的圖示放在 img-pack.js，這個檔名從來不變，手機可能留著舊的 5 格圖配新頁面 → 錯位。publish_prep 改成 img-pack.js?v=<內容雜湊>，測試頁已重發（v302）。正式版的 hat7-icons.webp 本來就帶 ?v=7。沒拿到主委的截圖，不確定是測試頁還是正式版。
- 01:22 主委正式版截圖：背包 6 頂 HAT7 的圖示兩格一組被切半＝瀏覽器用的是 12/12 早上只有 3 格的舊圖。真正原因在 public/sw.js：快取用 ignoreSearch 比對，?v= 完全沒用，舊圖最多留一天。修法：存的時候記下網址的 ?v=（x-mz-q），?v= 不同就立刻抓新的並刪舊的。只過了語法檢查，沒在真瀏覽器測（模擬器不是 https，不會裝 sw）。未部署，等主委說部署。暫時解法：電腦按 Ctrl+Shift+R 強制重新整理（略過快取）。
- 01:59 主委「蝴蝶鳳冠跟機器人很難讀出來 都會變成沒東西」：同一個快取問題——手機留著最早只有黑虎將軍的 hats8.glb（sw.js 不看 ?v=，舊檔最多留一天），找不到 hb_bfly／hb_mech 節點就什麼都不畫。加 GLB_V={hats8:"1213"}：hats8.glb 和測試頁的 hats3-model.js 都帶 ?v=1213；配合 sw.js 修正才有用。以後改了模型檔就在 GLB_V 換數字。模擬器蒼翼機神照常。未部署。

## 12/13 02:01 服飾店衣服改顏色＋20 套新衣服（未部署）
- 新衣服 STYLEX 11–30（STYLES 29–48）：鳳冠霞帔紅嫁衣、武俠劍客裝、紅白巫女服、蘇格蘭格紋裙、海盜船長裝、白馬王子禮服、星星睡衣、法式廚師服、消防英雄裝、醫師白袍、籃球球衣、芭蕾舞衣、搖滾皮衣、法老王裝、夏威夷度假裝、雪花毛衣、女王加冕袍、賽博霓虹裝、客家藍衫、偵探風衣（6800–18000 幣）。buildStyleX2／buildSleeveX0 k≥11／legX2；新布紋 xiapei tartan pajama chefchk hawaii knit ermine jeans。只能往後加。
- 獎勵衣服（9、10）現在夾在中間：服飾店改用 STYX_SHOPK 清單翻頁，假人模特兒也是。
- 改顏色：look[14]（LOOK_RANGE 加第 15 格，11 種：原色＋10 色 STYX_TINTS）。styxTintMat 用 shader 把整套的主色轉到選的顏色、其他顏色一起轉，金色不變；白色系（w）衣服的白、深色系（d）衣服的深色會上色；霓虹光條不變。會串接角色材質原本的 shader（遠處人群那個）。服飾店有顏色圓點可試穿，換裝的「服裝」分頁多一排「服飾店衣服的顏色」。
- 造型代碼：最後加 1 位旗標＋款式高 2 位＋買過的衣服第 17–31 位＋顏色 4 位；舊的 clo 欄改成只寫低 16 位（原本 >65535 會被截成全 1）。模擬器來回測過。
- 截圖：/home/claude/work/新衣服20套.jpg、/home/claude/work/衣服換色.jpg（模擬器服飾店）。

## 12/13 02:32 平安符可拿下、服飾店全部款式預覽、黑色衣服隱形修好（未部署）
- 平安符：bag.fuOff＝拿下來（還在背包）。fuWorn() 取代原本 bag.items.fu 決定掛不掛（presence a、三處 setAmulet）。背包平安符多「拿下來／戴上」按鈕（HANDLERS.fuToggle）；重新請平安符會自動掛回。
- 服飾店右上「👗 全部款式」：格子列出所有能買的衣服，每格是用服飾店燈光現場拍的小圖（每一格一個畫面，第一次打開會逐格出現），點一下直接試穿。
- 黑色衣服隱形：換色 shader 的 `#define MZ_TGT 0` 是整數，GLSL 不能把 int 給 float → 編譯失敗、整套衣服不畫。改成 0.0。另外換色會串接遠處人群 shader，之前被跳過的布料現在也會變色；嫁衣拿掉自發光（換色後身體不會留紅色）。
- 截圖 /home/claude/work/clo/v4.jpg（黑色＋全部款式格子）、v5.jpg。
- 02:42 主委 HATFIT：hb_btiger 改回 w .56、y .225、zs 1.1（z、rx、x、xs、hc 照舊），新增 hb_mech w .96、y −.36、z .025。寫進 CHAIR_FIT_1212。未部署。
- 02:45 主委：黑虎將軍用回 23:05 那組（w .78、y .125、zs 1.34）；蒼翼機神加特效大小 es .84、特效上下 ey −.16。未部署。
- 02:45 主委「衣服再幫我增加一個反光材質 鋼蛋機器人風格」→ STYLEX 31「蒼翼機甲戰鎧」20000 幣（銀白金屬裝甲、深藍胸甲、青色發光核心、肩甲、分節腹甲、四片裙甲、背後推進器、重裝甲靴；原創造型，配蒼翼機神頭盔）。clo 第 31 位（1<<31 是負數，& 判斷照常）。
- 02:47 主委「衣服請全部加上一個白色可以選」→ STYX_TINTS 加「白」（飽和度降到一成、亮度拉高，金色不變），LOOK_RANGE[14] 變 12。截圖 /home/claude/work/機甲與白色.jpg。未部署。
- 02:50 主委貼進香團鑰匙圈圖「再加一套這個 前面一個圓圈 裡面寫著天上聖母」→ STYLEX 32「天上聖母進香服」6800 幣：鵝黃立領盤扣上衣、胸前黑圈「天上聖母」（右起直書：天上／聖母，canvas 貼片，不跟著換色）、同色長褲。
- 第 33 套起買過的記在 bag.clo2（cloHas／cloSet）；造型代碼擴充欄位多 16 位 clo2，讀檔兩處合併 clo2。模擬器來回測過。截圖 /home/claude/work/天上聖母進香服.jpg。未部署。
- 02:53–02:54 主委：進香服改正黃（#ffd200，滾邊 #f0b800）；背後加黑圈「勇」；新頭飾 ACC.jxcap「進香帽」（程式做的六片黃帽、帽簷、頂扣、車線，前面黑圈「勇」；圖示 JXCAP_IC 用 canvas 畫）。買進香服會一起拿到進香帽（不自動戴）。ACC 只能往後加。截圖 /home/claude/work/進香服與進香帽.jpg。未部署。
- 02:57 主委「這套先不要上服裝店」→ 天上聖母進香服標 reward:1（不在服飾店、不上假人；主委自己照樣能穿）。進香帽也就拿不到（只有買衣服送）。未部署。

## 12/13 03:03 人物整個微微自發光（未部署）
- 主委「讓服裝也會微微發亮…讓玩家主角本體整個人都不會因為很暗的地方變成都看不到」→ avGlow/avGlowMat：每個人物身上的材質（臉、頭髮、衣服、頭飾模型）換成人物專用的複製品，shader 加 totalEmissiveRadiance += 自身顏色×0.26 ＋ 0.022 灰（黑衣變很深的灰，不是黑洞）。場景材質不受影響；原本就自發光的（emissive 非黑）不動；串接原有 shader。accTick 每 1.5 秒補新出現的零件，setLook／setAcc 會立刻補。服飾店試穿的假人不經過 accTick，不受影響。截圖 /home/claude/work/人物微亮_前後.jpg（左前右後，傍晚）。

## 12/13 03:24 露咪的蘑菇任務＋露咪變身（未部署，新系統：主委說上才上）
- 主委 cute_character_3d_model.glb（原檔 /home/claude/work/lumi/src.glb）：六隻裡拿史萊姆、榴槤、包子、小豬（兩坨大便不用），切成 lm_slime／lm_durian／lm_bun／lm_pig 放進 hats8.glb（mk.py 第四個參數），GLB_V hats8 → "1213b"。
- 任務（LIFE 裡，狀態 bag.lf.lm {s,c1,c2,mu,mk,su,sp}，每個玩家自己的）：0 南岸森林石燈籠旁 (56.4,−156.3) 一朵跟森林一樣的紅蘑菇（會微微呼吸）→ 研究 → 1 花店雅琪店長 → 2 收藏家小潘 → 3 阿嬤（香菇族故事，「菇菇嘎嘎」紅字）→ 4 在蘑菇旁 3.2 m 內用聊天室打「菇菇嘎嘎」（sendChat 掛 MZ_LMHEAR）→ 蘑菇冒煙、露咪坐在地上頭暈（星星繞頭）要女神泉的水 → 5 女神泉 (87,−246) 9 m 內裝水 → 6 給露咪喝，自我介紹 → 7 收集一：發光苔蘚 (88,−161.5)、溪石 (138,−58)、山頂晨露 (66.5,−207.5) → 交回煮菇菇回神湯 → 8 收集二：橡實魔杖頭 (12,−118.5)、蘑菇印章 (39.7,−80.4)、菇菇歌本 (66,−76.6)、星星孢子罐 (6,80)、彩虹蘑菇傘 (46,−84.6) → 交回 → 9 露咪住美食廣場 (46.6,−87.4)，只有自己看得到。收集點紫色光柱＋圖示；按鈕在右側（lmChip，bottom 360）。座標都用之前好孩子名單測過的點。
- 露咪：Avatar（星空魔法袍、紫髮）＋程式做的紅底白點大蘑菇帽（掛在人身上，不掛頭，頭被合併了）。
- 變身服務（s=9）：狗屎、冰淇淋便便、消波塊、史萊姆、榴槤、包子、小豬；2 小時 500／4 小時 1000；時間到自動變回（主委改了就取消計時）。變大小 0.5–3 倍 30 分鐘 1500，SIZE.nq＝不地震不踩扁（presence 加 szq，giantStep 跳過）。變身代碼 8000+i；主委變身清單多「🍄 露咪的變身」。動作：史萊姆大彈跳壓扁、榴槤繞中心滾、包子小豬小跳。
- 模擬器整條任務跑過一遍（每一步按鈕都對、階段 0→9）、四種變身、變大 nq=1。截圖 /home/claude/work/露咪.jpg。
- 04:21 主委「任務測試模式呢」→ 測試模式（LIFE.testPanel）最上面加「🍄 露咪的蘑菇任務」：跳到 0–9 任一步、傳送（森林蘑菇、花店、收藏家小屋、阿嬤、女神泉、美食廣場露咪、收集一／二的下一個點）、在蘑菇旁說菇菇嘎嘎、收集一／二全拿、變身時間到、整個重來（HANDLERS.tmLm）。模擬器測過。未部署。

## 12/13 20:44 紅毛猩猩娃娃圖片空白（未部署）
- 主委「紅毛猩猩娃娃 怎麼沒有圖片 人家說看起來是空白」：正式版 sw.js 用 ignoreSearch 比對，玩家手機一直用舊的 6 排 thumb-deco.webp（第 49 格不存在）。?v= 對它沒用。
- 修法：新檔名，舊版快取也擋不住。thumb-deco2.webp、hat7-icons2.webp、hats8b.glb（GLB_FILE 對照）；測試頁（IN_ARTIFACT）照舊用原檔名＋?v（測試頁只能放 511 個檔）。舊檔留著給還沒更新的頁面。
- 模擬器：三個新檔都 200，金蝶鳳冠從 hats8b.glb 讀得到。
- 這批加上 sw.js 認 ?v、GLB_V 一起部署才完整；之後換圖或模型最好直接換檔名。
- 20:51 主委「部屬 新衣服也不屬」→ deploy59 = 426b188（main）：只上修正——sw.js 認 ?v（b2c163b）、GLB_V（9254b02）、新檔名 thumb-deco2.webp／hat7-icons2.webp／hats8b.glb（027a7ec 的內容手動套在 main 上）。新衣服、露咪、人物自發光、平安符拿下等都沒上。Workers Builds success；模擬器部署版三個新檔 200、金蝶鳳冠讀得到。

## 12/13 21:25 無限暢玩活動（audio-fix，未部署）
- 主委「做一個活動時間 時間內無限次數釣魚 抓蟲 挖洞不限體力 次數 5 10 20 30 60分鐘可以選 開始後玩家地圖下方會顯示倒數時間」
- Worker `/evt`: new field `free` (until-time) and op `"free"` (`off:1` ends it); `stop` clears it too. **Needs a worker deploy** together with index.html.
- Client: `EVT.free`, `window.MZ_FREEPLAY()`. While on: fishing skips `enHas/enPay`, the daily `fishLeft` cap, bait use and `fishDay().n++`; `bugTry` skips `enPay(1)` and net wear (not on 夢見島); `digStart/digReward` skip `enHas(3)/enPay(3)`, the `DIG_DAY` cap, shovel wear and `dgN++`. You still need to own a rod/bait/net/shovel.
- 主委活動面板: new top section 🎉 無限暢玩 with 5/10/20/30/60 分鐘 and 結束.
- Countdown `#freeT` goes into the `.hall` column right after `.mm-row` (so 參拜指引 etc. move down), updated every second, hidden on 夢見島; toast when it starts and ends.
- Checked in the simulator (phone): panel buttons, 5 min start → 04:55 countdown, auto-hide on expiry, layout screenshot. Not played through: a real cast/bug/dig at 0 體力.

## deploy60（942df53，12/13 21:4x）
- 主委「部屬吧」＋選：新衣服＋改顏色、無限暢玩活動、人物微微發亮＋平安符可拔。**露咪蘑菇任務沒上。**
- Applied a5f64f7 570b940 e38cacf 21ef523 55b612f b386c0b f155689 8f53ddf onto main (worker.js too). Conflicts: hat7 icon line (kept main's hat7-icons2 name + jxcap icon); digStart (main has no MZ_TECH — FP added to main's line).
- Simulator: 33 outfits / 30 in shop / 12 tints, countdown OK, lookCode OK, no errors. Workers Builds success.

## 12/13 21:46 女神池不算無限暢玩
- 主委「剛剛無限活動 注意一下女神池 不可以無限釣」: in `startFish`, once the water is known, `w.w.k==="g"` turns free-play off for that cast (stamina, daily cap, bait, count all normal). `FFP` remembers it for the bait use and the day count. Panel label and start toast say 女神池除外.

## deploy61（3605288）
- 593b26a 女神池不算無限暢玩 → main. Workers Builds success.

## 12/13 22:34 女王加冕袍披風毛邊
- 主委「前面的毛邊做錯方向了吧 那應該是披風底部的」: `queen-cape-edge` torus rx was +PI/2 (arc in front); now -PI/2 so it runs round the back along the cape hem. Screenshots front/side/back checked.

## 12/13 22:50 主委 HATFIT
- New vs built-in: hb_mech w 1.11 z -.02 (es/ey/ex kept), e50 w 1.09 xs 1.15 y .025, new m15 y -.02, m18 y -.09. Merged into CHAIR_FIT_1212; simulator shows the values loaded.

## 12/13 22:54 頭飾、身上不積雪
- 主委「請讓頭飾跟玩家身上的東西不會積雪」. Found: avGlowMat / styxTintMat chained the ORIGINAL material's snow-wrapped onBeforeCompile, so the clone's snow strength (uSnowK) read the original's noSnow. Snow wrapper now exposes `_obcRaw` (hook without snow); `obcOf(m)` used by both. Glow clones get noSnow=1; avGlow (every 1.5 s) marks every worn material noSnow at once.
- Simulator with winter on: 0 player materials drawn with snow (hb_mech, hb_btiger). Could not reproduce the snow the chair saw in the old build, so not proven it was this.

## 12/13 22:51 / 23:09 玩家自己調頭飾與五官
- 主委「開放給玩家自己調整頭飾大小 上下 左右 前後」「讓玩家也可以自己定位五官 幅度也不要太大」.
- `pf` = [帽大小, 左右, 上下, 前後, 眼大小, 眼間距, 眼上下, 嘴大小, 嘴上下, 鼻上下]; limits `PF_R` (hat 80–125 %, moves ±.06; eyes/mouth 85–115 %, ±.06; nose ±.025). Saved in `bag.pfit` {f:[6], h:{hatId:[4]}} on this phone (NOT in the 取回碼 / lookCode).
- Presence field `pf` (thousandths, 0 when default); `pfSet` clamps on receipt, face change → setLook, hat change → `pfHat`. Server unchanged (relays fields as is).
- Face: `FPF` set during setLook; `fit2C` / `fit2P` add the personal values; faceTexture key includes pf and redraws keep their own pf.
- Hat: `pfHat` scales accHead round the hat's own seat (HAT_FIT x/y/z) and moves it.
- UI: 背包 headpiece →「📐 調整位置」(wears it if not worn); 換造型 眼睛 tab「微調眼睛」, 嘴巴 tab「微調嘴巴和鼻子」, each with 回到預設.
- Simulator: values, clamping (sent 2000 → 1.25), sliders, presence payload, screenshots OK.

## 12/14 14:50 切換取回碼會繼承前一個角色的背包（玩家喜／小妹的號 69srs6iaxk）
- Cause: `claimRc` applies the code over the CURRENT bag, then reloads. If the claimed character has no one-save (F:) on the server (it last played before 11/23), the boot keeps the browser's `mz.bag` (the other character's) and `fullSave` uploads it as this character's — from then on every device gets it.
- Fix (client): claim → `MZ_NOBAGSAVE` (save() skips mz.bag), remove mz.bag, keep `mz.swSnap`; boot: no server save + swSnap → empty bag + pend = that code. Characters that DO have a server save are unchanged (their save replaces the bag as before).
- Repair (chair, needs worker): 查取回碼 → 以前的造型代碼 →「清空後用這份還原」→ `/lookup/restorecode` with `fresh:1` stores F {full:null, pend, pfresh:1}; `/save` GET returns `pfresh`; boot then drops the local bag before applying pend. Pick the alt's own code from before 12/14 (SH keeps one a day).
- Not testable in the simulator (no server); reviewed by reading. Needs a worker deploy.

## deploy62（58b4d0c，12/14 15:1x）
- 408763c 6c33fb9 65fac18 fc5da15 e0b1abe → main (worker too). Conflicts: presence line (main has no szq — only pf added); CHAIR_FIT line (took dev). Simulator smoke OK; Workers Builds success.

## 12/14 15:20 查取回碼重做
- 主委「重新做一下這系統…看以前存檔不就應該在最下面」. Search → names only, one 打開 (`rcOpen`). Player page: 基本資料 + 👀 現在身上有什麼 on top; 以前的紀錄 at the bottom = full saves (FH/F0) and kept codes (SH) in one list, newest first, each 看內容 (`rcView`, own page with ←返回) and 還原… (`rcDo` explains the choices). Fixed「存於 [object Observable]」(rcHPeek used the global `when`).
- Simulator with faked server answers: pages render, no errors.

## 12/14 15:21 主委工具：常用、去重複
- 主委「我常用的也不會依照使用次數幫我搬到最上面」「一堆重複的」. ⭐ 常用 group on top: taps per tile counted in `mz.ctUse` (this device), the 6 most used copied there (`ctFav`). Removed the second onlineOpen tile (召喚玩家 = 線上玩家). Added 🎉 活動控制台 (evtOpen) to 表演與活動 — before it was only inside 測試模式.

## deploy63
- b0e69a8 a8c6c01 → main (查取回碼重做、主委工具常用). Workers Builds checked.

## 12/14 15:37 清空這個角色
- 主委「就沒有清空後用這份重來阿」: this player has no clean earlier save (both full saves are the overwritten one, no older code), so the player page gets「🧹 清空這個角色」→ `/lookup/wipe` (chair key): current F kept in FH, F becomes {bag:{coins,day:"",items:{},poems:[]}, me:{name,look,no}}. Simulator: the game opens with such a bag (coins top up to the daily 300). Needs worker deploy.

## 12/14 18:21 露咪任務：大蘑菇、聊天不擋、蒐集物品模型
- 主委: mushroom too small → `lmMush` now the size of 露咪's head mushroom (cap r .36, white spots, stem .46). 菇菇嘎嘎 → chat closes at once, poof, 露咪 appears at 1.3 s with sparkles, her words at 3.7 s. Collection: `lmItem(name)` builds 8 models (發光苔蘚 moss on a stone, 溪石, leaf with dew drops, acorn, mushroom stamp, 歌本 with mushroom cover, star-spore jar, folded rainbow umbrella), ×1.6, turning and bobbing at .3; the beam stays (slimmer) as a far marker; emoji sprites gone.
- Simulator: items rendered (screenshot), mushroom shown, sequence ran without errors.

## 12/14 19:44 露咪蒐集物品：不轉、無光柱
- 主委「山頂晨露 直接在山頂放一株草 然後做閃亮的特效」「石頭…是馬卡龍嗎」「物品不要轉…不要用光柱 淡淡發光就好」. 晨露 = grass tuft + 6 twinkling stars; 溪石 = lumpy flat-bottomed icosahedron with mottled vertex colours; items sit on the ground (bounding-box lift), no turning/bobbing, no beam; glow sprites breathe .22–.34. Moss and grass greener. Hint text: 地上淡淡發光的就是.

## 12/14 20:09 測試伺服器（Worker Previews）
- audio-fix builds were failing: the non-production deploy command is `npx wrangler preview`, but package.json pinned wrangler 4.40.0 (Previews need ≥4.135). audio-fix now pins 4.173.1 and wrangler.jsonc has a `previews` block (own HALL/LOBBY storage per Preview, same ADMIN_KEY secret). **main keeps its own package.json / wrangler.jsonc** — the deploy procedure copies only index.html / worker.js, so do NOT copy these two files to main without checking.
- 測試伺服器網址：https://audio-fix-mazu-temple.harper88888.workers.dev （主委在 Domains → Worker URL 打開 Preview；從這裡的工具打不開，要主委自己開）。資料跟正式遊戲分開（mazu-temple_audio-fix 的 HALL/LOBBY）。

## 12/14 20:28 跑步大賽（未部署；測試伺服器可以玩）
- 主委 spec (90 s chosen; prizes assumed then 主委: 🥇🥈🥉 medals with icons, 1st also 🌠 許願卡 → write a wish → goes to the chair's 信箱 via /msg as「🌠【許願卡】跑步大賽冠軍的心願：…」; chair replies / gifts with the existing tools). Coins assumed 1000/500/300, finishers 50.
- Server: Lobby `/race` (chair key) opens {id,start=now+180s,seed,cl,ce} or {off}; posts to hall "race" `/rset` and to every hall `/raceb` (stored, re-sent on hello). Runners WS `/rws?id=` → Hall named "race": messages rj (join, until start-3s, max 40), rq, rp (progress, capped by time), rf (finish order), rg (first grab of flying item k wins). No timers.
- Client: `RACE` module inside SHOPX (uses enterMode/shopAv/bubble). Invitation card + top banner; mode "race" = side-on track scene, 270 correct arrows (0.25 m each), keyboard arrows/WASD + on-screen pad, wrong → 踉蹌 0.45 s, two wrong → 跌倒 2 s with stars. Items from the seed every 6.5–12.5 s: 🤖 AI (10 s auto 3.6/s), 🐙 ink on others' screens 6 s, 👑 巨大主委 (chair's own look+headpiece from when he opened it, stomps behind the track, others' arrows shake 6 s), 🍄 others see arrows reversed 7 s + hue shift. Results at all-finished or start+150 s; rewards once per race id (bag.rcGot), bag.medal{gold,silver,bronze}, bag.wish. Music: racesong.mp3 (主委's second song, converted from Opus m4a to mp3).
- 主委工具 → 表演與活動 → 🏃 跑步大賽: 開放報名 / 取消 / 自己練習 (5 computer runners, no prizes; also the only mode on the test page).
- Simulator: practice race start→countdown→running→all four items→results, bag medals/wish card, icons. NOT tested: real multi-player over the server (needs the test server / two phones).

## 12/14 21:10 跑步大賽修正
- 主委: 巨大主委 must look like his picture → always 聖誕老公公裝 (look[3]=28, red, tint 0) + h_jackolant + peachsword, scale 4.6, closer behind the stands. Music was silent: TRK_TOP had no `race` (NaN volume) → race:.45. Fall forward with designed motion (trip/hop with flailing arms → face-first dive → bounce + dust puff → lie kicking with stars → push up), 踉蹌 rocks and windmills; root order YXZ, pitch about her own axis. Race 1/3 shorter: LEN 180 (≈60 s), END_AFTER 110 s, items until 56 s every 5–9.5 s; worker RACE_LEN 180.

## 12/14 21:18–21:20 跑步大賽：影子、噴墨、推人；主委「大家更新」
- Shadow: in the race the avatar's own shadow is hidden; a race shadow lies under the body (moves forward and stretches while lying).
- Ink: 9 splats appear one by one (fade+grow, 170 ms apart) and fade one by one.
- 推人: within 3 steps → 💥 推 button (Space on computers); lunge +2 steps, target falls 2 s; 30 s cooldown. Server `rpush` checks distance ≤4 and 29 s; bots in practice push too.
- 🔄 大家更新 (主委工具): Lobby `/reload` (chair key) → every hall `/hb` {t:"reload",at:+60s}; pages show a red countdown, save (saveBag/profSave/fullSave) and reload. off:1 cancels.
- Test server note: a device trusted on the live server (dev: token) is NOT trusted on the test server (separate storage) → chair must type the password once there. Messages now say so (devbad).
- 12/14 21:25: ink splats land on the arrows/pad (bottom 30–220 px), not the runners; upcoming arrows smaller and faint (.42).
- 12/14 21:42 主委「為啥跑步都沒有跑步動作?」: positions were set directly so the avatar's walk never played. Race runners now get their own stride from the real speed (legs ±1.05, arms opposite, lean .16, bounce .07).

## deploy64（12/14 21:5x）
- c31849f 1caa533 2dde323 714cc0a 81a40a5 → main: 跑步大賽 + 主委「大家更新」 + racesong.mp3. Conflict: LOBBY_PATHS (main list + "/reload", "/race"; no /lookup/wipe). Simulator: practice race, push, ink, chair tiles OK. Multi-player over the server not yet tried by many players.

## 12/14 21:54 跑步大賽觀戰
- 主委「開始遊戲後 主委不參加也能進去看比賽」: 跑步大賽 panel →「👀 進去看比賽」(RACE.watch → begin(true)): no arrows/pad/push, items not clickable, others' ink/mushroom/quake do not hit the watcher, camera follows the leader still running, results say 觀戰結束. `info` now keeps a race that already started (so a reloaded chair page can still watch). Panel text: 約 60 秒.

## deploy65
- 72bfa62 → main（跑步大賽觀戰）. Simulator OK.

## 12/14 22:14 跑步大賽結束時間
- 主委「我剛剛給大家玩了 沒半個跑完 請修正一下 至少要等到前三名出來 才開始倒數20秒」: no fixed 110 s end. When the top 3 (or all, if fewer) have finished → 20 s countdown (⏳), then results; or when everyone finished; 5 min safety net (END_AFTER 300 s). Timer counts up until then. Worker: race info kept 320 s for latecomers. Simulator: 3 fast bots in at 22 s → results 20 s later.

## deploy66
- 6da03ef → main（前三名後倒數 20 秒）. Simulator OK.

## 12/14 22:37 跑步大賽提早進場
- 主委「太晚進去遊戲了 改成倒數20秒就先進場了」: joined runners enter the race scene 20 s before the start (practice still 4.2 s). Track drawn with 6 spare lanes for late sign-ups; camera frames the actual runners (order.length).

## 12/14 22:50 三個新活動比賽（未部署；測試伺服器可以玩）
- 主委: 青蛙過街 / 畫圖比賽 (topic, draw, public gallery, vote, top 3 by votes) / 數學奧林匹克 (120 s, keep answering; podium, the leader stands on it, a new leader knocks the old one off), same sign-up as 跑步大賽, each its own cute scene with effects.
- RACE now has `GM` (race/frog/draw/math: title, lead-in, end) and `startGame()`; invitation/banner/messages game-aware; `shell()` = shared HUD/countdown/results/prizes (same prizes as the race: medals, 1000/500/300, wish card, 50 for taking part). 主委工具 tile is now 🏆 活動比賽 (open any of the four, topic box for drawing, watch, cancel, practise each vs 5 computers). Medals/wish texts say 活動比賽.
- Server (Hall "race"): R.game/topic; rp per game (math: score capped by time; frog: row + x; draw: none); rf for race/frog; drawings `rdw` (data URL ≤75 KB, each stored as its own key DW:<id> — a value must stay under 128 KB; cleared on a new contest), `rgal` (sends every drawing to the asker as `rimg`), `rvt` (one vote each, not your own, only in the vote window; tallies broadcast). Race sockets accept messages up to 80 KB.
- 數學: seeded questions (+ − × ÷, mixed, brackets, squares, getting harder), number pad/keyboard; podium scene; king change = dash, leap, body-slam, the old king cartwheels off and lies with stars.
- 青蛙: 13 rows (4 road, pavement, 4 river, grass, 2 road incl. a palanquin procession, temple gate); seeded traffic; squish pancake / splash + rubber ring, back to the last safe strip; first three home + 20 s, cap 4 min.
- 畫圖: classroom with blackboard topic and easels; 12 colours, 3 sizes, eraser, undo, clear, hand in; 90 s draw, 45 s vote, drawings appear on the easels.
- Simulator: practice of each (math answering & king change, frog hops/squish/results, draw strokes/gallery/vote/results), race still OK. NOT tested: real many-player over the server.

## 12/14 23:34 遊戲知識王（未部署；測試伺服器）
- 主委「先做遊戲知識王 都問遊戲裡的問題 先準備100題 每次問15題 取最高分 如果同分就加碼五題」 + later 2,4,7,8,13,15 from my list (擲筊連勝王, 打地鼠, 猜數字, 划龍舟, 拔河, 猜拳淘汰賽).
- `QZ`: 100 questions, answers checked against the live code (prices of offerings/snacks/rods/baits/outfits, limits, NPC names, fish/insect texts, quests, contests); nothing from 夢見島/露咪. Answer first in the array; the screen shuffles by seed.
- Game "quiz": TV studio (stage, big screen canvas, spotlights, the chair as host in 南瓜頭聖誕裝), podiums with name/score (score shown only at the reveal), 15 questions from the seed, 10 s + 3 s reveal, 100 + up to 50 for speed; wrong → rain cloud, right → jump + stars, leader crown. Tie at the top after 15 → those players get 5 more (x = tie-break score), the rest watch. Server: rp for quiz capped (el/13+1)*150, x kept.
- Simulator: questions, reveal, tie-break path and results OK.

## 12/14 擲筊連勝王（測試伺服器，未部署）
- 新比賽 `jiao`：正殿場景（紅柱、燈籠、金身媽祖＋光暈、香爐冒煙），60 秒一直擲筊（按鈕或空白鍵）。
- 聖筊 50%、笑筊 25%（金色大手從天而降敲頭＋星星繞頭）、陰筊 25%（媽祖搖頭、人垂頭）。3 連金光柱、5 連煙火。
- 分數 d = 最長連勝*1000 + 聖筊總數；x = 目前連勝*100 + 擲數（讓別人看到每一擲）。伺服器依時間設上限。
- 模擬器練習賽通過；多人連線未實測。

## 12/14 快手打地鼠（測試伺服器，未部署）
- 新比賽 `mole`：夜市攤位（紅白遮棚、招牌、彩燈、遠處摩天輪），3×3 地鼠洞，所有人看到同一組（依 seed）地鼠。
- 點洞或按 1–9。普通 +1、金地鼠 +3（金光＋皇冠）、主委地鼠（南瓜帽＋「主委」牌）−2、炸彈 −3（爆炸＋鏡頭晃）。3 連擊以上顯示 🔥。
- 分數可下降；伺服器上限 el*6+6、最多 400。x = 剛打的洞，讓別人看到槌子揮下去。
- 模擬器練習賽通過；多人連線未實測。

## 12/15 猜數字大亂鬥（測試伺服器，未部署）
- 新比賽 `guess`：黃昏籤詩亭（紅柱綠瓦、燈籠、黑板、籤筒）。5 回合，每回合 28 秒（前 25 秒可猜）。
- 答案由伺服器在 /rset 產生（R.sec，不在 rPub 裡），回合結束後玩家送 rrv 才回答案。
- 玩家送 rgs{n}；伺服器廣播 rgb{id,k,n,h}（h=1 太大、-1 太小、0 中）給所有人，大家共用範圍。猜中依順序 3/2/1 分（rhit 帶分數）。每人每 0.55 秒最多猜一次。
- 練習賽在頁面本地判題。模擬器練習賽通過；多人連線未實測。

## 12/15 拔河（測試伺服器，未部署）
- 新比賽 `tug`：廟埕中午、中間泥巴坑、紅白加油旗。依 id 排序交替分紅白隊（每台都算得一樣）。
- 三戰兩勝，每回合拉 20 秒、休息 5 秒；彩帶過邊線提早結束。每隊點擊數「除以隊員數」，人數不同也公平。
- 輸的一隊往前跌進泥巴（泥巴噴濺），贏的一隊跳起來歡呼。
- 獎勵：勝隊依出力排在前面，所以金銀銅和許願卡都給勝隊出力最多的人。回合同分時，平均出力多的一隊勝。
- rp：d=總點擊（上限 el*14+10），x=本回合點擊，s=回合。手機直式時隊員站近一點、鏡頭自動退到看得到兩隊。
- 模擬器練習賽通過；多人連線未實測。

## 12/15 划龍舟（測試伺服器，未部署）
- 新比賽 `boat`：黃昏河道、柳樹岸、終點牌樓。依 id 排序分 2–4 艘龍舟（紅龍／藍龍／綠龍／金龍），每艘有龍頭、龍尾、鼓、隊旗。
- 鼓每 0.6 秒一拍（有鼓聲和縮小的金圈）。按「🥁 划！」或空白鍵：差 ≤110ms 完美 +2、≤200ms 不錯 +1、其他亂划 +0.3，每拍只算一次。
- 船速 = 船員平均槳數（DB_LEN=100 到終點）。第一艘到了，其他船再給 12 秒；最多 75 秒。
- 獎勵：依船名次排，勝船划最多的人拿金牌＋許願卡。rp：d=槳數*10（上限 el*34+20），x=這一槳的品質。
- 手機直式改成從船後面追著看。模擬器練習賽通過；多人連線未實測。

## 12/15 猜拳淘汰賽（測試伺服器，未部署）
- 新比賽 `rps`：夜晚廟口戲台（紅幕、燈籠、金字招牌、台下長椅）。每 12 秒一輪，前 7 秒出拳（按鈕或 1/2/3）。
- 配對 = 還在場的 id 排序後依輪數旋轉，兩兩一組，單數的人輪空。頁面 rpsPairs() 和伺服器 rpsRound() 必須一致。
- 出拳只送 rpk{h}，伺服器只廣播「誰出了」(rpkd)。7 秒後頁面送 rrs{k}，伺服器算出結果並廣播 rres{k,r:{p:[[a,b,ha,hb,勝者,平手]],bye}}。沒出拳的隨機；平手比誰先出。
- 揭曉：先「剪刀石頭布」搖手，再頭上亮手勢；輸的被打飛到台下長椅坐著看，贏的跳起來；平手顯示「⚡比快！」。
- 名次 = 越晚淘汰越前面，冠軍第一。模擬器練習賽通過；伺服器配對邏輯用 node 單獨測過；多人連線未實測。

## 12/15 00:34 測試伺服器網址不見（error 1042）
- audio-fix 的 build 都成功，但 https://audio-fix-mazu-temple.harper88888.workers.dev 回 error 1042（Preview URLs 被關掉）；正式網址 mazu-temple.harper88888.workers.dev 正常。
- 推測：從 main 部署正式版時，main 的 wrangler.jsonc 沒寫 preview_urls，部署把 Preview URLs 設定蓋掉（未證實）。
- audio-fix 的 wrangler.jsonc 加了 "workers_dev": true、"preview_urls": true。下次部署 main 時建議也只加這兩行（其他照舊，wrangler 版本不要動）。
- 現在要主委到 Cloudflare：Workers → mazu-temple → Settings → Domains & Routes → Preview URLs → Enable。

## 12/15 00:31 露咪任務修改（測試伺服器，未部署）
- 起始蘑菇白點：之前白點埋在蘑菇傘裡面（cap 會被縮 .68），改成 13 顆貼在傘表面、朝外。
- 收集一新位置：發光苔蘚 (59.8,−162) 森林步道石燈籠旁；圓溪石 (137.3,−50.2) 小溪邊、小木橋旁草地；山頂晨露 (63.5,−205) 營火旁空地，放大到 2.6 倍。
- 收集二：橡實縮小（.85 倍）；蘑菇印章 → 廟前沙灘 (6,80)；菇菇歌本 → 書店，靠近書店門口出現「📖 問文雄老闆菇菇歌本的事」，老闆要 2000 平安幣（露咪的清單上不寫價錢）；星星孢子罐 → 狐狸神殿旁 (−68.4,−238.2)；彩虹蘑菇傘 → 大聖誕樹下 (48.6,−90.4) 躺著。LM_C2 第 6 欄 "shop" = 不在地上。
- 完成：交寶物時先魔力匯集（70 顆彩色光點從四周旋進她身上、金色光暈、最後爆開星星），說完話後她轉一圈飛起來、拖著光點飛往美食廣場（依時鐘 7.5 秒，慢手機也準時到），落地 s=9 變成 NPC。
- 模擬器：每個新位置有截圖；書店對話＋買書（c2 那格有算到）；交寶物→匯集→對話→飛→s=9 都跑過。

## 12/15 01:18 露咪任務再修
- 發光苔蘚 → 女神泉西岸的石燈籠腳下 (84.2,−251.95)。（泉中間那座小神社的兩盞燈在水裡，走不到；西岸 (84.3,−252.8)、(86.6,−253.9) 有兩盞石燈籠。）
- 晨露看不到的原因：收集物在進遊戲 3 秒／換階段時就放好，那時天后山還沒載入，高度拿到 0 → 埋在山裡。現在每秒檢查 60 m 內的收集物，重新放到地面上（模擬器：一開始 0.00，走近後 33.99）。
- 蘑菇印章 → 正殿供桌上 (1.7,−10.45)，高度固定 1.06（q[6]），q[7]="in" 表示在殿內才撿得到（按鈕「拿起」）。
- 菇菇歌本：進書店（書店的面板）才有「📖 問老闆有沒有菇菇歌本」按鈕（window.MZ_LMBK），外面不再出現。加了 window.MZ_GL 給測試用。
- 模擬器：四項都測過、有截圖。

## 12/15 19:50 炫耀系統（audio-fix 測試伺服器）
- 主委 19:27：「做一個系統 玩家可以選擇物品 拿在手上炫耀 昆蟲 魚類 旁邊要有炫耀的特效」。
- 入口：表情按鈕 → 「✨ 拿魚／昆蟲出來炫耀」→ 列出身上有的魚（背包＋冰箱）和昆蟲（稀有度高的排前面）；點了就舉在右手、頭上說「✨ 看我的〇〇！」；再點「🫳 收起來」。
- 特效：出手時一圈星星爆開；拿著時手邊有旋轉的光圈＋一直冒的星星。顏色看稀有度：一般金色、稀有藍、很稀有紫、傳說深金。
- 連線：presence 加 `sh`（"f:魚id"／"b:蟲id"），別人收到後用同一個模型（fishMesh／蟲的貼圖）在你手上畫出來、也有特效。拿香、仙女棒時自動不顯示。
- 程式：LIFE 裡 L.showList／showHas／showInfo／showMake；全域 showTick（在 sparkTick 後）、showSet、openShow、HANDLERS.showOpen／showSet；CSS .show-grid。
- 模擬器：黃金鍬形蟲舉在頭上有金色光；鯉魚也拿得出來（魚放大到 0.5 m，最後這一下沒再截圖）。

## 12/15 20:40 炫耀改模型＋比賽修正＋關禁閉（audio-fix 測試伺服器）
- 炫耀（主委 19:47、20:06）：魚用 fish/fish2/fish3.glb 的模型（最多等 30 秒，沒有模型的用圖片），各種類自己的動法（LIFE 裡 SHOWK／SHOWV／showMat：一般魚擺尾、鱔魚泥鰍白帶皇帶整條扭、比目魚波動、河豚呼吸、翻車魚拍鰭、螃蟹腳和鉗子抖、章魚捲腳、透抽擺觸手、海馬搖擺）。東西掛在 avatar.root、不跟手轉；手臂往外舉、東西放在手的外側上方，離臉一個物件半寬（userData.half）；手只微微晃。
- 猜數字：結果公布過的比賽不再自動重開（S.doneId）；第 5 回合結束後顯示「🏁 公布名次 N 秒」而不是「下一回合」。練習賽模擬器確認 5 回合後有名次表。線上比賽「又開始一輪」沒在模擬器重現，推測是看完名次關掉後被自動再開一次，已擋。
- 拔河：繩子 y 1.0 → 0.62，彩帶 1.35 → 0.97（模擬器看繩子在手的高度）。按鈕不再用 translateX（rcPulse 動畫的 transform 會蓋掉置中，造成抖動）。
- 划龍舟：每 1.5 秒划一下；每 0.5 秒喊「一、二、三」（手機自己的語音調高音、加快，像小小兵；另加準時的可愛嗶聲），喊「三」時金圈剛好縮到按鈕邊上（閃白）；按鈕不再抖（同上）；畫面中間大字 1／2／3！。分數改成 完美 5、不錯 3、亂划 0.8（一樣約 30–45 秒到終點）。
- 猜拳：三戰兩勝（server rpsStep 與頁面 rpsStep 一樣）：每局 10 秒（出拳 6 秒），先贏兩局晉級，平手不算，三局打完還平手比總出拳速度。結束時間 280 秒。練習賽模擬器：輸一局、贏一局、第三局輸被淘汰，比分顯示正常。
- 倒數字體：public/fonts（Lilita One 數字＋jf 粉圓 Huninn 中文，SIL OFL，fontsource）。用在 3-2-1 大字（.rc-big）、計時（#rcT）、划龍舟口令。粉圓 CSS 在 fonts/huninn.css（按字分檔，只下載用到的字）。
- 關禁閉：可以不寫罪狀；沒寫就不立牌子（server t 為空字串時清掉舊罪狀）。

## 12/15 22:00 比賽大批（主委 21:09）
- 參加獎 500（JOIN_PRIZE）；獎品集中在 rcPrize(I,place,took)：練習賽、友誼賽（I.np）、組合賽每關（I.cb）都不發；跑步大賽沒跑完也拿參加獎。
- 團隊獎牌（主委選「改成上面這種」）：拔河 🥇勝隊出力最多、🥈勝隊第二、🥉敗隊出力最多；划龍舟 🥇🥈🥉 各給第 1、2、3 名船上划最好的人（只有兩艘船時🥈給冠軍船第二）。H.results 用 rows[].md。
- 青蛙過街加長一倍：LANES 13 → 25 列（頁面與 worker FROG_ROWS=25），end 330 秒。
- 打地鼠先不上：從主委開放報名／練習清單拿掉（程式還在）。
- 畫圖比賽：主委按下去先問要不要出題；不出題電腦從簡單的東西隨機（TOPICS 換成貓咪、蘋果、房子、雨傘…）。
- 每個遊戲都提早 20 秒進場（lead 20000）。斷線／重新整理：報名過的會記在 localStorage mz.rcJ，回來自動連上、server rj 對已報名者回傳狀態，比賽中也能回去繼續。
- 友誼賽：主委比賽面板勾「🤝 友誼賽」→ np=1（lobby → raceb → rset → rPub），邀請、橫幅、結果都寫友誼賽、不發獎。
- 組合賽：三關／五關／全部（10 關，打地鼠除外），隨機順序；頁面算每關開始時間（各遊戲 end＋30 秒），worker rStage() 在下一關開始前 25 秒換關（同一批報名者），頁面 cbStageAt 同規則換 S.inv（id = 組合id-關號）。每關名次給分 10/8/6/5/4/3/2/1（有參加至少 1），存在 localStorage mz.cb.<id>；最後一關結果 7 秒後 rcPodium()：2-1-3 頒獎台，左右看揮手、冠軍轉圈跳＋皇冠、亞軍狂拍手、季軍快跌下台又站穩比讚，其他人在兩旁跳；下方總成績表＋獎品（總成績前三名獎牌、其他有分的 500）。
- 音樂：public/music/rc-*.m4a（主委給的 8 首，96k AAC）：龍舟、畢卡索＝畫圖、拔河、猜拳、擲筊、數學、猜題王＝知識王、青蛙過河。rcSong(game) 換 TRK_SRC.race；跑步和猜數字用原本的。
- 測試：模擬器看了頒獎台（假資料 window.MZ_RCDBG.podium）。**組合賽線上換關、斷線重回沒測**（模擬器沒有伺服器），要在測試伺服器實測。

## 12/15 22:30 主委 21:45 一批（測試伺服器）
- 知識王：主持人主委站到圓台上（riser .55 m）、講台降到 .75 m；可一直換答案到時間到（換答案先扣回原本的分；server quiz 分數允許下降，頁面 quiz/mole 的 rp 直接取值）。
- 有主委當 NPC 的遊戲（知識王主持人、跑步大賽巨大主委）都用開比賽那一刻主委的造型和配件（I.cl／I.ce），不再固定換成聖誕裝＋南瓜頭。
- 擲筊：時機條——白線來回掃，停在金色「聖」區按下才聖筊，偏一點笑筊、再偏陰筊；連越多金區越窄、白線越快。中間神像改用廟裡的媽祖模型（window.__mazuModel 複製，2.6 m 高）。
- 猜數字：倒數「3 2 1」後的大字不再重疊（H.big 排隊，一次一個，所有遊戲都適用）；涼亭屋頂先轉再壓扁，不再歪。
- 划龍舟：口令改用 NPC 講話聲（babble），一聲一個數，「三」比較高比較長，不用手機語音。
- 猜拳：大家都出拳了就馬上開獎（server rpk 檢查這次要出拳的人都出了就 rpsUpTo；練習賽也一樣）；開獎後不能再出拳；自己頭上有跳動的「你在這 ⬇」。被淘汰的人在練習賽模擬器有飛下台坐到台前（「輸了沒被踢下台」沒在模擬器重現）。
- 音樂預先下載：比賽公布（單場或組合賽決定好關卡）時就 fetch 每關的歌。

## 12/15 22:40 部署 deploy67（main aacf54a，Cloudflare 建置 success）
- 主委 21:56「部屬」：audio-fix 整包上 main（package.json、wrangler.jsonc 保留 main 的；main 的 wrangler 只加 "workers_dev": true、"preview_urls": true 兩行）。ISL_OPEN=false、chk、worker 語法都過。
- 內容：12/14 小遊戲比賽 7 種、露咪任務修正、炫耀、組合賽／頒獎台、友誼賽、參加獎 500、團隊獎牌、擲筊時機條、猜拳三戰兩勝與即開獎、划龍舟口令、青蛙加長、可愛字體、比賽音樂、斷線重回、關禁閉可不寫罪狀等（見 12/15 各條）。
- v24-scene（GPT 場景）沒有上。

## 12/15 23:40 deploy68（main f279c34）：12/11 那批下架
- deploy67 整包上線的錯誤：帶上了 12/11 新系統、露咪任務、新衣服、人物自發光等主委沒同意的東西。
- 主委「12/11那批先全下架」：`T2ON`（測試網址才 true）擋住 tick（信件按鈕、郵筒、訪客、t2chip）、visNow、onGift、小潘古董、公告欄鎮上評分（boardPick 不設定 → 回到今日功課）、L.town／visToday（報紙）、MZ_TECH。只改 index.html 18 行。
- 露咪、新衣服、自發光等是否下架：等主委。

## 12/15 23:50 露咪任務對新玩家下架（audio-fix，未部署）
- 主委 23:41「露咪要下架 但是有人已經解完了 露咪也不見了 怎麼辦 之後上架他怎麼辦」。
- `LM_OPEN=false`＋`lmOn(S)`：正式網址上 s=0（還沒開始）的玩家看不到森林蘑菇、沒有按鈕，新的人開始不了；s≥1（做到一半）和 s=9（解完、露咪在美食廣場、變身服務）照舊。主委和測試網址（T2ON）全部看得到。進度在各自存檔 bag.lf.lm，沒有重設；以後上架改 `LM_OPEN=true` 就好，大家接著原本的步驟。
- 模擬器（T2ON 改 false 的正式版模擬）：s0 沒蘑菇沒按鈕；s9 美食廣場「🍄 找露咪變身」照常；主委 s0 看得到蘑菇。

## 12/16 00:40 露咪全部看不到＋天后大廈（audio-fix，未部署，worker 有改）
- 露咪（主委 23:58「解完的也先不要看到」）：`lmOn` 只有 `LM_OPEN`、主委、測試網址（T2ON）才 true；正式站所有人（含解完、做到一半）看不到蘑菇、露咪、收集點、按鈕。露咪變身時間到照樣變回（lmTimers 照跑）。存檔 bag.lf.lm 不動，以後 `LM_OPEN=true` 大家接著原本步驟。模擬器（T2ON=false 版）：s0、s9 都看不到，主委看得到。
- 天后大廈（主委 23:58「在（64.2, -59.3）這一塊空地 蓋一棟時尚高樓大廈 這是公寓 … 輸入房號會去別人家 如果別人鎖上就會顯示 主人沒開放參觀 房價一樣 也有大間小間」）：
  - 外觀：老街噴水池南邊空地，14×10 m，玻璃大廳＋12 層（白框藍玻璃、正面淺藍玻璃中脊、每三層白帶、頂樓發光帶與「天后大廈」字、天線紅燈常亮），約 47 m。district `apt`（CH 最後一個），貼圖 `APT_TEX()` 只畫一次（手機半尺寸）。BLOCK 加大廈和兩個花台。ST `tw:apt`（門口 64.2,−65.4，點大樓任何地方都會走到門口）。地圖標「天后大廈」。
  - 房號：lot 1000+k（k 0–95）＝2–13 樓、每層 01–08（01–05 小間 6×5、06–08 大間 10×8），價錢＝LOT_SZ（14,000／30,000，家具行折扣照算）。`aptNo` `aptOf` `isApt` `lotAny`（房子或公寓都回 {i,k,p}）。一個人一個家，賣掉退一半，7 天沒上一樣退回（refund 用 lotAny）。公寓不能加蓋、沒有聖誕門飾。
  - 大廳（LIFE.apt）：有公寓的「🏠 回自己家」＋「⚙️ 我的房間設定」（開放參觀／不公開、賣掉）；輸入房號 → 自己的就進去；有人住且開放 → 參觀；不公開 →「🔒 主人沒開放參觀」；沒人住 → 出售頁（看空屋、買下）；沒有家的人「看空房」逐層列出。
  - 出房間從大廈大門出來；主委「線上玩家 → 前往」在公寓裡的人也到大廈門口。worker `/house` buy 允許 1000–1095。
  - 模擬器：白天／晚上截圖、輸入 1499 被擋、1206 出售頁、買下（扣 30,000）、進房、出來在門口 (64.2,−65.4)、305 不公開顯示「主人沒開放參觀」、空房列表。伺服器實際買賣只做語法檢查，要在測試伺服器試。

## 12/16 00:55 天后大廈修改（audio-fix，未部署，worker 有改）
- 主委 00:30「入口太奇怪了 怎麼會只有旋轉門在外面 門呢?」「白天窗戶都一樣藍色玻璃就好 只有晚上會亮燈」「門口中間請對準 現在噴泉處 然後移除噴泉 及外面雜七雜八的椅子有的沒的 種兩排樹在旁邊就好 路要連接到門口」；00:34「樓高減少三層」「門口做玻璃門 發著光」。
- 大廈中心移到 x 62（門口對準原噴水池中心 62,−69.5），BLOCK [54.8,69.2,−63.9,−53.7]，門口站點 (62,−64.4)。
- 老街噴水池廣場（oldE2）：噴水池、兩張長椅、兩棵樹、五個盆栽、小神龕都拿掉，噴水池的 BLOCK 也拿掉，地面保留。大廈 district 加一條步道 plaza (59.6–64.4, −73…−63) 和兩排樹（x 57.8／66.2，z −71.4／−68.6／−65.8）。阿土伯照樣在那一帶走。
- 玻璃門：旋轉門拿掉；大廳玻璃面上嵌金框雙開玻璃門（暖光 emissive .22、斜反光條、門框頂燈條、門前地墊、淡淡的暖光暈）。
- 窗戶：白天全部藍玻璃（map 不畫燈），晚上 `aptNight()` 每 0.4 秒依 `_dn.night` 慢慢調亮（emissive 窗燈＋一層不受霧影響的加亮貼片 APT_TX.glow），不會閃。
- 少三層：FL 12→9，2–10 樓、72 戶（lot 1000–1071，worker 也改），高約 38 m。房號提示改成 803、空房列表 10 樓起。
- 噴水池的文字：集章點「噴水池廣場」→「天后大廈前」、提示「小鎮最高那棟大樓的門口」、小語、阿土伯兩句、阿伯信件兩句都改掉。
- 模擬器截圖：俯視、門口白天／晚上、遠景白天／晚上。

## 12/16 01:00 deploy69：天后大廈（main 6f4285f，Cloudflare 建置 success，worker 一起上）
- 主委 00:55「先部屬天后大廈」：只套 a4211af、e3d441f（大廈、噴水池拿掉、兩排樹、玻璃門、少三層、worker /house 1000–1071）。露咪下架（c54cb55、de21af3）沒有上（主委只說大廈）。
- 部署法：`git checkout -B deploy origin/main` → `git show <c> -- public/index.html src/worker.js | git apply -3`；chk.sh 從 audio-fix 拿來跑完還原，main 的 tools/test 沒動。正式網址已有「天后大廈」。

## 12/16 01:25 動作、背包、雪橇、郵筒、報紙（audio-fix，未部署，worker 有改）
- 主委 00:49「多設計20種持續性動作／增加刪除物品功能／增加物品分類 在道具裡面的小分類索引 魚類 昆蟲 作物 雜項／坐雪橇時 貓咪 企鵝會跳到雪橇上一起乘坐」；00:50「郵筒先拔掉阿」＋閃退紀錄；01:06 報紙。
- 動作：ACTS 16–35（拍手鼓掌、揮手打招呼、打太極、伏地挺身、開合跳、深蹲、跳繩、拜拜、聽音樂搖頭、招財招手、加油應援、發呆看天空、站著打瞌睡、嘻哈律動、草裙舞、划船、打電動、害羞扭扭、運氣發功、抱頭苦惱），全部 loop；只加在後面，編號不變，舊版收到新編號會停動作。假人也會隨機做。
- 背包：道具分頁多小分類 `bagSub`（全部／🐟 魚類／🦋 昆蟲／🌱 作物／📦 雜項，`BAG_SUB`：lf:c_＝作物、lf:gi_bug~＝昆蟲、LIFE.isFish＝魚）。詳情多「🗑️ 丟掉」（丟 1 個／全部，要確認）：供品／香／金紙／肉泥罐頭（g:，平安符、紅包不行）、魚（d.inv）、昆蟲與挖到的東西（GI）、作物、食材、藥材包、鹹粥（`LIFE.bagDelMax`／`LIFE.bagDel`）。頭飾、飾品、坐騎、任務、食譜等不能丟。
- 雪橇：`petSledTick` 的 `ride()`：哈士奇雪橇（自己 LIFE.sledOn、別人 av._sdOn）時，跟著的貓／企鵝 0.55 秒跳一個弧線上雪橇（第一隻坐腿上、另外兩隻坐後面兩角，坐姿 "sit"）；主委的麋鹿飛天雪橇（MZ_RSL／_rd）照舊抓在後面飛。模擬器：貓跳起來、坐在腿上。
- 郵筒：L.tick 裡不再跑 mailTick，郵筒（家門口、鎮口天后郵筒）拿掉（測試網址原本有，正式網址本來就沒有）。
- 閃退紀錄修：`rpush` 時 O 沒有 pushed（別的比賽畫面）→ 加檢查（紀錄 22:08 三台裝置都出現）。
- 報紙：paper-gen.js `TOWER_B`，2026-12-15／16／17 三期（12/16–12/18 早上出刊）頭版固定「天后小鎮迎來第一棟高樓！套房全面熱賣中」（pri 5000，每天內文不同），附圖 public/news/tower-1216.webp（主委 01:06 給的夜景，1200 寬），圖說「天后大廈夜景　本報記者攝」；頁面 `art()` 先用 head.img。worker paper()：那三天已經印好但頭版不是 tower 的報紙，會用原本期數重印一次（12/15 那期已經出刊，部署後第一次有人讀就會換）。node 跑過四天：三天頭版是大廈、12/18 回到平常。

## 12/16 09:20 deploy70（main 9212324，Cloudflare 建置 success，worker 一起上）
- 主委 09:15「部署」：c54cb55＋de21af3（露咪對所有人下架，LM_OPEN=false）、ad25f3b（報紙頭版天后大廈連三天、20 種持續動作、背包丟掉與道具小分類、貓企鵝跳上雪橇、比賽推人錯誤、郵筒拿掉）＋ public/news/tower-1216.webp。
- 正式站 /paper：12/15 那期（第 40 期）已重印，頭版「天后小鎮迎來第一棟高樓！套房全面熱賣中」。
- 注意：main 的 tools/test 現在**有** chk.sh（另一個帳號放的），直接 `bash tools/test/chk.sh` 就好，不要覆蓋或刪除。

## 12/16 09:45 炫耀照尺寸、昆蟲尺寸、挖到的寶物能炫耀（audio-fix，未部署）
- 主委 09:19「物品有一定基礎大小的縮放以防看不到沒錯 但是 也要根據釣到的比例抓到的尺寸來放大縮小啊 鯊魚比頭還小這不對吧？？ 要拿出大鯊魚啊 翻車魚 黑鮪魚 那些也都有很大的個體耶／昆蟲加上尺寸 （合適範圍內）／挖掘到的物品也可以拿出來炫耀了」。
- 炫耀代碼改成 "f:<id>:<公分>"、"b:<id>:<公分>"、"d:<id>"；收別人的 regex 改 `/^[fbd]:[a-z0-9_]{1,24}(:[0-9.]{1,5})?$/`（舊頁面只看前兩段）。
- 魚：清單列出每一條的長度（同一種最多三條、最大的先），長度 = min(2.2, .3 + 公分×.0055) 公尺 → 286 公分鯊魚約 1.87 m、孔雀魚 .33 m 保底。光圈跟著東西大小變大。
- 昆蟲：`BUGSZ` 每種的真實範圍（體長，蝴蝶蛾類是翅展；皇蛾 15–28、椰子蟹 15–40、瓢蟲 .5–.8…），抓到時 `bugSzRoll`（大的比較少），抓到的卡片寫「這隻 x 公分」，破紀錄寫「你抓過最大的！」，最大的存在 BUGDEX[id][2]，背包說明寫最大的一隻。炫耀用最大的那隻：.28＋公分×.014（上限 .85 m）。以前抓的沒有尺寸，照舊用稀有度大小。
- 挖到的寶物：GI 的 dig:* 都能拿（圖片、依賣價 .42–.62 m）。
- 模擬器截圖：鯊魚 286、黑鮪魚 260、翻車魚 230 都比人大；孔雀魚、皇蛾 24.5、瓢蟲 .7、古錢幣。

## 12/16 10:20 deploy71（main 3a31e7b，建置 success）
- 主委 10:17「部署」：只套 b0c1cd3（炫耀照尺寸、昆蟲尺寸、挖到的寶物能炫耀）。正式網址已有 BUGSZ。

## 12/16 10:45 動作修正（audio-fix，未部署）
- 主委 10:27「草裙舞動作不像 加油要有彩球啊 跳繩也要有跳繩 伏地挺身腳不要上下飄 腳要固定在地上 只有上半身上下 揮手打招呼 手要往外 不要往頭內插」。
- 揮手：手臂往外（A[1].z 正）。伏地挺身：P 只轉 x（.92–1.22，以腳尖為軸）、P.y 固定 .03，手臂 -a 撐地。草裙舞：膝微彎、擺腰、雙手同時往一側波浪、每幾秒換邊。
- 道具 ACT_PROP（做動作才出現、停就收）：26 加油＝兩手彩球；22 跳繩＝繩子（兩手之間的 U 形，每跳一下轉一圈、跳最高時從腳下過）＋藍色握把；30 草裙舞＝草裙（跟著腰擺）＋花圈。actPropTick 在 actPose 之後跑（queueMicrotask），act<0 或 actReset 時清掉。
- 模擬器截圖：五個動作各兩格，停止後道具消失。

## 12/16 10:50 deploy72（main ac05f6f，建置 success）
- 主委 10:39「部署」：只套 e144d4d（動作修正：草裙舞、彩球、跳繩、伏地挺身、揮手）。

## 12/16 11:40 新頭飾 錦繡雙鳳冠（audio-fix，未部署）
- 主委 11:24 上傳 Spirit-Kit.zip「加入這個頭飾」：Crown.glb（錦繡雙鳳冠＋珠網）、Spirit.glb（靈鳳，2,964 面、11 根骨頭、"Spirit Flight" 動畫、unlit 頂點色）、CrownFX.js、viewer.js（鳳冠合演）。
- `tools/hats9/mk.py`：Crown.glb → public/hats9.glb（節點 hb_phoenix，珠網是子節點 hb_phoenix_net；原本就置中、高 1、正面 +z；貼圖重存 1024 JPEG，630 KB）。Spirit.glb 原樣放 public/spirit.glb（348 KB）。
- HAT7 第 7 頂 `hb_phoenix`「錦繡雙鳳冠」，HAT_FIT {m:"hats9",w:.8,y:-.2,hc:.6}；hb_ 開頭不進扭蛋機；主委自動擁有。圖示接在頭飾圖示列第 7 格：正式網址 hat7-icons3.webp（新檔名避開舊快取），測試頁 hat7-icons.webp?v=8。LITE_SAME、RH 加 hats9。
- 特效（HFX hb_phoenix keep phoenix → `phxTick`，照 CrownFX.js／viewer.js）：鳳冠材質加 shader（額前紅寶石 2.09 rad/s 脈動、每 6 秒一道金光由上往下掃，珠網整片、冠身只掃兩側流蘇）；12 個星芒、紅寶石光暈、金粉往上飄；兩隻靈鳳（只對附近的人建，fetch spirit.glb 一次、每隻 GLTFLoader.parse 一份）每 6 秒從冠前飛出、繞頭畫 8 字 4.8 秒再回去，骨頭上有金／青光暈、後面一串亮點。特效掛在鳳冠 mesh 本身（帽子外層有縮放）。
- 模擬器：戴上後正面四張（掃光、星芒、紅寶石、金粉）＋側面（靈鳳在飛）。手機效能沒實測；測試頁（artifact）沒有 spirit.glb，只有鳳冠沒有鳥。

## 12/16 11:55 鳳冠墜飾擺動、主委定位碼（audio-fix，未部署）
- 主委 11:46 貼 HATFIT（hb_phoenix、f_nose、hr25–45、e25–72、m15、m18）→ CHAIR_FIT_1216 寫進遊戲當內建位置（跟 CHAIR_FIT_1212 同樣套）。
- 「我鳳冠本來旁邊墜飾會擺動 後面兩條也會飄耶？」：照 CrownFX.js，phxTick 把鳳冠和珠網的 geometry 各複製一份，冠帶以下（冠 y<.39、珠網 y<.47）的頂點照高度平方擺，後面兩條（z<−.17）1.8 倍；彈簧風：站著 .03 sin(2t)、走路加 .12（原版 .012／.086，調大一點遊戲距離才看得出來）。只對附近的人算。
- 模擬器：正面站著兩格、背面走路三格，兩條紅飄帶和兩側珠串會擺。

## 12/16 12:13 錦繡雙鳳冠：微微發亮＋玫瑰花瓣（126972f，未部署）
- 主委 11:57「鳳冠請讓他微微發亮 走路時會有玫瑰花瓣飄落」。
- 發亮：phxCrownMat 用貼圖本身當 emissiveMap，強度 .16（.3 太亮），穩定不閃。
- 花瓣：HFX.hb_phoenix 加 t:"petal" walk:1（只在走路時掉），深玫瑰紅 5 色、r .07、vy -.42 會飄到地上。
- 模擬器只有約 1 fps（dt 上限 .05），花瓣看起來很少很淡是假象；驗證時用 hfxPart 一次生 55 片並推進年齡再截圖。
- 戴上第一格畫面鳳冠會偏白，約 3 秒後正常，是載入中，非發光造成。
- 部署時記得二進位檔：public/hats9.glb、public/spirit.glb、public/hat7-icons3.webp、public/hat7-icons.webp。

## 12/16 12:18 鳳冠花瓣減量（未部署）
- 主委「花瓣太多了吧」→ HFX.hb_phoenix 花瓣間隔 r .07 → .22（約三分之一，畫面上同時約 15 片）。

## 12/16 12:22 deploy73（main 267406a，建置 success）
- 主委「頭冠部署 一樣是限定 扭蛋扭不到」。上線：錦繡雙鳳冠（12f2142、d6bad27、126972f、01b5267）＋ hats9.glb、spirit.glb、hat7-icons3.webp、hat7-icons.webp。
- 扭蛋機：gachaPool 排除 /^hb_/，hb_phoenix 不會出現；也不在 HAT_FIT_CHAIR。
- 正式站確認：網頁有錦繡雙鳳冠、ISL_OPEN=false、三個檔案 200。

## 12/16 16:54 主委送禮可以送服裝（8df6f65，未部署，worker 不用改）
- 主委「讓我也能送衣服」。主委送禮「釣具・服裝・家具・其他」多一個「👘 服裝」分類：STYLEX 全部 33 套（含小鎮旅人裝、聖誕老公公裝、天上聖母進香服三套獎勵服）。
- 走原本 kind:"x"，k="clo<序號>"（worker 本來就收 [a-z0-9]），收到時 giftXApply → cloSet(i)；卡片不顯示數量。
- 模擬器：送給自己／一般玩家收 clo13 → cloHas、styleOwned 變 true，卡片「收到來自「主委」的禮物！紅白巫女服」。穿：換造型「服裝」或衣櫃。

## 12/16 16:58 deploy74（main 7222ba5，建置 success）
- 主委「部署」。上線：主委送禮可以送服裝（8df6f65）。worker 沒改。正式網址已有「👘 服裝」分類。

## 12/16 17:16 方位照小地圖（9867578，未部署）
- 主委「正上方是北方 右邊是東方 左邊西方下面南方 這是用小地圖做判斷 所以有關於方位的代稱都要改 NPC有說到也都要改」。
- 小地圖／大地圖：+x 往右＝東、−z 往上＝北（不旋轉、不翻轉）。
- 改：南岸森林→北岸森林（區域名、地圖字、集章冊、阿凱那句「北岸的樹」）；東側巷弄→西側巷弄（理髮廳、美容院在 x 4–25，大街 x 25–33 的西邊：換造型提示、咖啡店 NPC 提示、集章冊地點）。集章用序號存，改名不影響存檔。
- 查過沒問題的：天后東村、東村小溪（+x）、西山、西公園、天后新村（−x）、禪房「門口北邊的樓梯」（樓梯 z −30~−40，門 z −27.6）、撿垃圾「東邊的巷子」、集章提示「小鎮北邊過河是森林」「往西邊的山」、古地圖「北邊畫著天后山」、夢見島（燈塔在 −z、刻字石在 +z，跟島的地圖一致）。籤詩、玄天上帝、五行方位、報紙閒話是傳統說法，不動。
- tools/src/life1.js 是舊副本，沒改。

## 12/16 17:40 天后大廈集章桌移位（0a356ce，未部署）
- 主委「天后大廈外的集章桌 往旁邊移一點 不要擋在入口」：STP_XY[4] (64,−74) → (55.4,−74.3)，在前庭開口（x 57.4–66.6）西邊的老街旁、元氣早餐店那棟的轉角，不擋門、樹、店門。先試過東邊 (68.8,−71.2)，會躲在書店旁的藍色箱子後面，不用。

## 12/16 17:59 望月丘陵企劃（只有文件，沒改程式）
- 主委要做獨立地圖「望月丘陵」（永夜、大月亮、枯櫻、三主線＋十小任務），美術交給 GPT。企劃與美術需求規格：https://claude.ai/artifact/4BPwevxy4w7RXDYCureJY5
- 主委 17:56「為什麼是2d？ gpt3d做的比你好」→ 角色、枯櫻、建築、道具、頭飾、家具改成 GPT 做 .glb（E1–E25，規格寫在文件裡）；天空、地面貼圖、粒子、插畫、圖示維持 2D。
- 待主委決定：入口位置、主線一完成後天空、望月祭時間（建議週六 20:30）、名字。

## 12/16 19:38 閃退紀錄 12/16 14:50–19:09（5840310，未部署）
- 150 筆：真閃退 9（iPhone 8、Android 1）。17:59、18:18 兩支 iPhone（畫質 auto）貼圖 20 分鐘從 ~300 漲到 2,600／4,100 張（每分鐘約 200，開著面板也在漲），MB 只到 150–200。其他 iPhone 是 200–370 MB 的老問題。
- 模擬器重現不出來：自己在小鎮來回走、假造 25 個真人每秒移動換人（figCap 8）、炫耀、鳳冠都沒有一直漲。
- 加了 TXC：包住 T.Texture／CanvasTexture／DataTexture／TextureLoader.load／clone／dispose，依「做圖的函式」記活著的張數（跳過 cvs、texRep 這種共用小工具，沒名字的記「行號」）；每 2 分鐘的記憶體走勢後面加 [前兩名+增加數]，例如 [GLTF+64 faceTexture+49]。下次 iPhone 閃退就知道誰在漲。
- 炫耀：want 不再看 root.visible（人物藏起來再出現不重做），粒子改成看不到就不噴；魚圖、挖到寶物的圖用 SHOWTX 共用。
- 其他：電腦進出小鎮卡 2–10 秒＋新著色程式（霧／燈參數翻轉）是老問題；Android 卡住 31–73 秒但每格只有 42 ms 的是背景計時，不是真卡；MetaMask 錯誤是瀏覽器外掛。

## 12/16 19:47 deploy75（main 47a76a0，建置 success）
- 主委「部屬」。上線：方位照小地圖（9867578）、天后大廈集章桌移位（0a356ce）、閃退紀錄記下是誰在做圖＋炫耀不重做（5840310）。worker 沒改。
- 正式網址確認：北岸森林、txcTop、ISL_OPEN=false 都在。
- 下一步：請主委隔幾小時貼 MZCRASH，看 iPhone 記憶體走勢後面的 [誰+幾張]。
