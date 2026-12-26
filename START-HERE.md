# 雲端天后宮：換帳號懶人包（2026-12-27 05:20 更新）

> 給新帳號的 Claude：**先把這份讀完**，再讀 `HANDOFF.md` **最上面**有 ★ 的那一篇（新的都加在最上面，下面是舊紀錄），需要時再看 `docs/`。
> 讀完後回覆主委時，先用三五句話說你掌握到的進度，再開始做事。
> 這個 repo 要用 `add_repo`（owner `ii336699`、repo `mazu-temple`、access `push`）接上，clone 後切到 `lake-next`（雲湖正在做；內容跟 `audio-fix` 一樣）。


---

## ★ 12/27 交接（最新，先看這段）

**現在在做**：雲湖地圖，做到片尾《還沒畫完的畫》。細節、還差什麼、主委講過的話，都在 `HANDOFF.md` 最上面那一篇。

**哪個分支放什麼**（push 後一兩分鐘，測試站 `https://<分支>-mazu-temple.harper88888.workers.dev` 自己更新；測試站的存檔跟正式站分開）
| 分支 | 內容 |
|---|---|
| `main` | 正式站。**推上去就直接上線**，只有主委說「部署／部屬」才推 |
| `lake-next`＝`audio-fix` | 雲湖、曠野、畫裡的地圖。兩個分支每次都推一樣的；另一個帳號也會推，**推之前先 `git fetch`、先合併** |
| `desert-test` | 無盡沙漠（挖沉船、藏寶圖） |
| `dungeon-test` | 沙漠地下城（肉鴿） |
| `main-test` | 主遊戲還沒部署的一批（主委工具、存檔、防竄改、夢見島） |
| `couture-test`、`ichi-1226`、`color-1226` | 十二套服裝、一番賞、髮色：都已經部署，不用再動。`couture-test` 裡面有只給測試用的設定，不要合進 `main` |

**雲湖測試網址**：https://lake-next-mazu-temple.harper88888.workers.dev/three-maps/?zone=cloudlake 。每次回報都要附網址。要看到自己的造型，先開同一個測試站的小鎮（網址後面不加東西），角色出來十秒後再開雲湖。

**現在怎麼部署**：從最新的 `origin/main` 開一個新分支，只把主委同意的那一批合進去（`git merge` 或挑 commit），測好以後先把正式版備份成分支 `backup-prod-月日-時分`，再 `git push origin 新分支:main`，最後看 `gh api repos/ii336699/mazu-temple/commits/<sha>/check-runs` 有沒有成功。`main` 的組裝有四步：`node atelier-v2/build.cjs && node cozy/build.cjs && node prism/build.cjs && node couture/build.cjs`，**組好的 `index.html`、`worker.js` 絕對不要 commit**。**不要把 `audio-fix` 整包蓋到 `main`**（下面舊的步驟不要再用）。動到地圖、模型、燈光的，部署前跑 `python3 tools/test/memtour.py`。

**主委後來加的規則**
- 不用做模型（12/26「妳不用做模型」），他會給。任務劇情只照他同意的，不要自己加橋段。
- 所有物品他都要能送；新飾品他自己要自動有一份。主委身分照以前的方式認，不要改（12/26「不用 照以前方式就好」）。
- 小遊戲的說明和按鈕不要放表情符號；不要寫不吉利的東西；燈光不可以閃。
- 不可以花他的錢；不要每十秒存一次檔。
- 他等太久會急（12/26「在幹嘛為什麼這麼久」）：做久一點的東西，中間要傳短短的進度。

---

## 12/15 交接（舊）

**部署方法**（主委說「部署／佈署／部屬」才做）：照下方「部署」步驟，但 **package.json、wrangler.jsonc 保留 main 的**（`git checkout origin/main -- package.json wrangler.jsonc`）；main 的 wrangler 已經有 `workers_dev`、`preview_urls` 兩行。檢查建置：`gh api repos/ii336699/mazu-temple/commits/<sha>/check-runs`（12/15 可用）。

**模擬器**：`cd tools/test/sim && MZ_SIM=$HOME/mz-sim3 python3 mkrun.py`（**每次改完都要重跑 mkrun，才會用到新的 public**），再 `MZ_SIM=$HOME/mz-sim3 timeout N python3 -I -u run.py 腳本 30 標籤 index.html`。約 1 fps，一輪 5–10 分鐘，輸出寫檔。練習賽：`HANDLERS.raceGo("try:遊戲")`。`RACE`、`myId` 在 eval 裡拿不到；頒獎台測試用 `window.MZ_RCDBG.podium(...)`。

**12/15 做完並已部署（deploy67）**：
- 比賽：參加獎 500（rcPrize 統一發獎）；團隊獎牌（拔河 🥇勝隊最強 🥈勝隊第二 🥉敗隊最強；龍舟 🥇🥈🥉 各給第 1/2/3 名船最強的人）；友誼賽 np（不發獎）；組合賽 3／5／全部 10 關（打地鼠除外，server rStage 換關、頁面 cbStageAt、分數存 localStorage `mz.cb.<id>`、最後 rcPodium 頒獎台）；提早 20 秒進場；斷線重回（localStorage `mz.rcJ` ＋ server rj 對已報名者回狀態）；每個遊戲自己的音樂（public/music/rc-*.m4a，公布時預載）；可愛字體（public/fonts：Lilita One＋粉圓 Huninn，倒數大字 .rc-big、計時 #rcT）；大字排隊不重疊。
- 各遊戲：知識王主委站台＋可換答案；擲筊時機條＋廟裡媽祖模型；猜數字結果後不重開；拔河繩子降低；划龍舟一二三（NPC babble 聲、金圈對準按鈕、按鈕不抖）；猜拳三戰兩勝＋全員出拳即開獎＋「你在這」；青蛙過街 25 列（server FROG_ROWS=25）；畫圖先問主委出題，不出題用簡單題目；打地鼠下架（程式還在）；主委 NPC 用開比賽當下的造型。
- 炫耀：表情 → 「✨ 拿魚／昆蟲出來炫耀」，魚用模型、各種類動法（LIFE 裡 SHOWK／SHOWV），手往外舉離臉，光圈＋星星，presence 欄位 `sh`。
- 關禁閉可不寫罪狀（沒寫就沒有牌子）。

**沒驗證、要請主委實測的**：組合賽線上換關與頒獎、斷線重回（模擬器沒有伺服器）；知識王主持人高度（直式畫面拍不到）；帝王蟹炫耀第一次可能等模型 30 秒；猜拳「輸了沒被踢下台」練習賽沒重現（可能只在線上）。

**⚠ deploy67 的錯誤（23:32 主委發現）**：我把 audio-fix 整包上正式版，連帶上了主委還沒同意的東西。以前的部署都是只挑指定的 commit（`git show <c> -- public/index.html src/worker.js | git apply -3`），**以後也要這樣，不要整包**。
- 23:34 主委「12/11那批先全下架」→ deploy68（main f279c34）：`const T2ON` 只在測試網址（audio-fix-／v24-scene-／本機）為 true；正式網址關掉信件、郵筒、特別訪客（老錢古董／畫家／收舊貨）、小潘古董鑑定、公告欄鎮上評分、四棟建築、科技研究院加成、報紙鎮公所消息。
- 還一起上線、**主委還沒說要不要下架**的：露咪蘑菇任務（菇菇嘎嘎）、新衣服（12/13「新衣服也不上」）、人物微微自發光（12/13 03:03）、其他 HANDOFF 標「未部署」的。下一個帳號先問主委。

**主委 23:31 剛回報、還沒修（正式版也有）**：猜拳「一堆人坐在台上」（截圖 `docs/shots/1215-rps-bench.png`，主委觀戰中、剩 2 人）。
- 我的判斷（未驗證）：淘汰的人其實坐在台前第一排長椅（rpsGame 的 `bench()`：z 1.8、y .55、背對鏡頭面向舞台），但第一排長椅緊貼舞台邊（舞台前緣 z .4），從鏡頭看人蓋住舞台邊，看起來像坐在台上。
- 建議修法：長椅整排往鏡頭移、放低（例如第一排 z 3 以後），或淘汰的人改坐在舞台兩側／台下地面面對鏡頭；觀戰中途加入的人，之前已淘汰的人要直接放到長椅（現在只有收到開獎結果才會飛下台）。改完用練習賽＋觀戰模式截圖確認。

**還在等主委決定的**：
- 有人一天賺 10 萬：已回答「正常玩可能（傳說魚／蟲、無限暢玩）也可能改手機資料」；提議伺服器記每日收入、超過門檻標紅——主委還沒回。
- GPT 場景（v24-scene）：主委 18:51「停止吧」「我覺得你做不了」。進度和未解決的 bug（render 時 attributes 有 null）都寫在 v24-scene 的 HANDOFF 最後。

**常見地雷**：
- `public/index.html` 一行很長，改的時候用 Python 精準取代（assert 出現一次），改完 `bash tools/test/chk.sh`。
- RACE 模組裡不要把區域變數取名 `T`（會蓋掉 THREE）。
- `.rc-push` 有 rcPulse 動畫會蓋掉 transform，置中按鈕用 `left:calc(50% - 寬/2)`，不要用 translateX。

---

## 一、主委（使用者）的規則：每一條都要遵守

1. **繁體中文、白話**回覆，叫使用者「主委」。進度說明、摘要也都用中文。
2. **所有修改先放「單機測試版」**給主委看；主委說「**部署**」（常打成「佈署」「部屬」）才推上正式版（`main`）。
3. **部署不包含夢見島**：`ISL_OPEN=false` 這行不能改（主委 12/8「故事做完才開」）。
4. **不要重新設計主委給的美術和模型**（可以減面、上色、調位置，不能改造型）。
5. 改到畫面的東西，要附**改前／改後截圖**；燈光**不可以閃爍**。沒截到的要講。
6. **不要寫出任何密碼**。主委密碼在 Cloudflare Secrets Store（`ADMIN_KEY`／`mazu_admin_key`）。隱藏服裝代碼也不能用明碼出現。
7. **不可以花到主委的錢**（只用 Cloudflare 免費額度）。主委 12/11：「不准給我花錢」。
8. 每一批改完都要：**commit + push 到 `audio-fix`**（commit 尾巴加 Co-Authored-By／Claude-Session 兩行）、在 `HANDOFF.md` 最後加紀錄、重新發佈測試頁、用中文逐項回報。
   - （11/15 主委要過）把接手紀錄放到 claude.ai 專案「媽祖online」的 `claude/接手紀錄.md`。12 月的帳號沒有能寫專案檔的工具，所以接手資料都放在 repo（本檔、`HANDOFF.md`、`docs/`）；換帳號時把本檔傳給主委。
9. 主委每次新增飾品，**主委自己要自動擁有一份**（`me.sp` 時 `accState()` 擁有全部）。
10. **新頭飾不要放進扭蛋機**（`gachaPool` 已排除 `hb_*` 髮箍、HAT5、聖誕頭飾）；沒進扭蛋機的頭飾也不算「🎩 收集飾品」成就。
11. **玩家看得到的文字不要有開發註記**（例如「測試」「TODO」「還沒做」）。
12. **說明文字的分寸**：道具／裝飾「有什麼特效」不寫；**遊戲規則要寫**（價錢、一天幾次）。主委指定的隱藏規則不寫（流浪貓認主人、挖寶次數、掛網挖寶等）。
13. 主委不喜歡猜測。**沒驗證過的要講清楚沒驗證**；主委質疑時先查證據（閃退紀錄、模擬器），不要硬拗。
14. 主委 12/2、12/11：「要允許的你自己允許」「其他你自己來」——主委睡覺時自己判斷做下去，**但部署還是要等主委說**。
15. 我們連不到正式網址的資料、也沒有主委密碼；正式資料（閃退紀錄、報紙、贊助）只能請主委複製貼上（主委工具 → 💥 閃退紀錄 → 複製，格式 `MZCRASH:[...]`）。

## 二、程式在哪

| 項目 | 內容 |
|---|---|
| 倉庫 | GitHub `ii336699/mazu-temple` |
| 開發分支 | **`audio-fix`**（最新 commit 看 `git log -1`） |
| 正式版 | `main` = **deploy67，`aacf54a`（12/15 22:40）**：audio-fix 整包（小遊戲比賽、組合賽、炫耀…），見下方「12/15 交接」 |
| 測試伺服器 | `audio-fix` 分支的預覽：https://audio-fix-mazu-temple.harper88888.workers.dev （push 後 1–2 分鐘自動更新） |
| GPT 場景（未完成） | `v24-scene` 分支：https://v24-scene-mazu-temple.harper88888.workers.dev ；12/15 18:51 主委喊停，**不要拿來部署** |
| 遊戲本體 | `public/index.html`（單一檔案，three.js r128，約 2 萬 2 千行，很多行很長） |
| 伺服器 | `src/worker.js`（Cloudflare Worker + Durable Objects：Hall／Lobby） |
| 正式網址 | `mazu-temple.harper88888.workers.dev` |
| 文件 | `docs/`：12/11 的企劃書、檢討文件（原本是舊帳號的 Claude 文件，新帳號打不開，所以匯出放這裡）、社群介紹文 |

**注意：`main` 和 `audio-fix` 的歷史是分開的**（部署是把 audio-fix 的檔案整包複製到 main 上再 commit），所以 `git log main..audio-fix` 會列出一大堆，沒有意義。要看差多少用 `git diff --stat origin/main origin/audio-fix`。

**部署（12/11 的舊步驟，12/15 出過事，不要再照這個整包蓋過去，看最上面 12/27 那段）**：
```
git fetch origin
git checkout -B deploy origin/main
git checkout origin/audio-fix -- .          # 整包帶過去
grep -n "const ISL_OPEN" public/index.html  # 一定要是 false
bash tools/test/chk.sh && node --check src/worker.js
git commit -am "部署：…（簡短說這次有什麼）"   # 加兩行 trailer
git push origin deploy:main
git checkout audio-fix                       # 回來，HANDOFF 加一行「deployNN（main xxxxxxx）＝…」
```
Cloudflare 會自動建置部署。檢查建置：`gh api repos/ii336699/mazu-temple/commits/<sha>/check-runs`（選推送之後開始的那筆「Workers Builds: mazu-temple」）。12/11 這個帳號的 `gh` token 失效，查不到；`git push` 正常。

## 三、現在的狀態（12/12 01:00）

### audio-fix 有、正式版沒有的（全部**未部署**）
1. **女神泉修正**（commit `7f0f67a`，主委 12/11 16:49 回報）：從廟裡點地圖去女神泉，過了廟和小鎮之間的傳送點，就直接跳出丟錢幣的選項。原因：跨區讀取畫面（`zoneVeil`）把人停住，但沒清 `pendingStation`，`arrivedCheck` 以為到了。改成讀取時先收起要去的地方，讀完再 `goStation` 接著走。模擬器確認讀取時不跳、讀完繼續走；**最後真的走到泉邊那一段沒看到**（模擬器太慢）。
2. **12/11 凌晨的一大批新系統**（主委還**沒看過**，細節見 HANDOFF「12/11 01:16」和 `docs/企劃-…md`）：鎮民的信、特別訪客（老錢古董／畫家／收舊貨阿伯）、鎮上評分、博物館・銀行・科技研究院・煙火工坊（一場 20,000）、新家具 51 件、稱號 53–55、報紙「🏛️ 鎮公所消息」。伺服器新增 `/town /mus /tdeco /pfw`（只做過語法檢查）。
3. 工具：`tools/cards/`（大老二、麻將規則核心＋電腦玩家，沒有畫面）、`tools/video/`（宣傳影片）、`tools/test/chk.sh`、`docs/`。

**⚠️ 主委如果只說「部署」**：照上面整包部署，會把第 2 項（主委沒看過的新系統）也一起上線。**先問主委**：只上女神泉修正，還是全部？
- 只上女神泉：`git checkout -B deploy origin/main && git show 7f0f67a -- public/index.html | git apply`（12/12 確認過可以乾淨套上），再照上面檢查、commit、push。

### 測試頁
- 舊帳號的測試頁是私人的（最後是第 279 版），**新帳號要自己重新發佈一個**。
- 建置：`MZ_WORK=~/mz-work python3 tools/test/publish_prep.py` → `~/mz-work/test/`（index.html ＋ 一共 **511 個檔，約 237 MB**）和 `~/mz-work/test-files.txt`（要上傳的檔案清單）。
- 第一次發佈：用 `publish_files`，每次最多 256 個檔、64 MB，所以要分好幾次發佈到**同一個** artifact（第一次不給 slug 建立，之後給 slug＋base_version 補檔）。以後只改程式就只重發 index.html。
- **511 是測試頁的檔案上限，已經滿了**：新圖片要打包進 img-pack（`publish_prep.py` 的 `PACK_DIRS`／`PACK_FILES`），新模型要 `RIDE` 在別的模型裡，不能多一個檔。

### 本機模擬器（自動測試、截圖）
- `cd tools/test/sim && MZ_SIM=~/mz-sim python3 mkrun.py [輸出.html 來源.html]` → 建一份離線版（含假伺服器 mock.js）
- `python3 run.py 腳本.py 等幾秒 [參數 頁面]` → 無頭瀏覽器跑腳本、截圖存在 `~/mz-sim/shots/`（範例在 `examples/`）
- 拿正式版來比：`git show origin/main:public/index.html > /tmp/main_index.html; python3 mkrun.py main.html /tmp/main_index.html`
- 無頭瀏覽器約 1 fps，模型載入很慢，計時器會比真機快很多。

### 宣傳影片（12/11 交給主委 v3：`天后宮宣傳影片_v3_logo版.mp4`，67 秒）
- 主委的要求：沒有介面、乾淨畫面、每個特色都要有、**還沒上線的不要放**、可愛特效、不要開頭慢慢 pan 跟結尾停頓、先不要音樂。片頭主委的 logo＋「歡迎光臨天后小鎮！」，第一句「一起虔誠來拜拜！」，片尾 logo＋「跟我們一起來玩吧！」，**片尾不要彩帶**。雪橇是**哈士奇**不是貓。
- 工具與做法：`tools/video/README.md`。拍攝 `prod2.py`（鏡頭）＋`film.py`，剪接特效 `edit.py`＋`fx.py`（`edit.py` 裡的 SEG 就是 v3 的鏡頭順序和字卡）。
- **24 段素材影片沒有帶過來**（約 150 MB，只在舊帳號的機器裡）。要改影片就要重拍：一格約 3.5 秒，全部重拍約 2–3 小時。要用 12/10 的正式版（`9673fc7`）拍，畫面才會跟 v3 一樣。
- 主委可能會再要：配音樂、直式 9:16、小一點的檔案。

### 閃退（長期問題）
- 12/3–12/10 做了很多手機記憶體修正（都已部署）：圖片上傳顯示晶片後放掉手機那份、手機貼圖最多 512／1024、小鎮遠處大圖換 128 px（`texFar`）、離開店家房間把圖還給顯示晶片、iOS 同畫面玩家上限 14 等。細節在 HANDOFF 12/3–12/10。
- 部署之後請主委隔幾小時貼新的閃退紀錄（`MZCRASH:[...]`）來比對，不要自己說「已經好了」。

## 四、等主委決定／待辦

- 女神泉修正要不要先單獨部署（見上面⚠️）。
- 12/11 新系統：請主委在測試頁玩過再說要不要上。要主委決定的：四棟建築要不要蓋實體房子、蓋在哪（現在從鎮公所進）；每週鎮上評分第一名的獎勵；煙火工坊時段規則。
- 12/11 新系統**沒驗證**的：手機實機、伺服器端（`/town` 等）、取回碼不含新系統的存檔（`bag.lf.t2`）、主委 `/schedule` 存煙火時會拿掉玩家煙火的 `pu` 欄位（「你已排一場」會失效）。節日表 `FEST` 的農曆日期只填了 2027，每年要補。
- 大老二、麻將：只有規則核心（`tools/cards/`），還沒做畫面。要問主委的規則：台數算法、要不要賭平安幣。
- 檢討文件（`docs/檢討-…md`）列了更深層的改進、畫質、降低設備需求的建議，主委還沒回覆要做哪些。

## 五、常踩的坑（詳見 HANDOFF.md）

- index.html 很多行很長，**不要用 `//` 行尾註解**，一律 `/* */`；改完跑 `bash tools/test/chk.sh` 和 `node --check src/worker.js`。
- 用 Python `str.replace` 改程式時先確認目標字串只出現一次；替換要帶上下文（曾經誤刪 2300 行）。
- **頂層 TDZ**：載入時就用到下面才宣告的 `const` 會整頁掛掉。
- **新函式、新變數先 grep 名字**（`stars`、`catSpot`、`catFace` 都撞名過）。
- LIFE 是主程式裡的 IIFE，它自己的 `save()` 會遮住全域的 save；要存 localStorage 用 `lsGet`／`lsSet`。
- three.js r128：沒有 `CapsuleGeometry`、`Texture` 沒有 `userData`（用 WeakSet）。
- 冬天：新做的東西會被積雪蓋白，材質要標 `noSnow`（12/11 的新系統用 `t2ns()`）。
- 跨區讀取（`zoneVeil`）會把人停住，任何「走到了才觸發」的東西要注意（女神泉那次）。
- 模擬器時間跑很快，長逾時會先到，不代表真機有問題。
- 拍影片：要關掉遠處香客的紫色染色（`MZ_FARCROWD.amt.value=0`，不然廟裡會閃）；全服煙火開始後天空會被強制變夜晚。
- 部署後要看的是**推送之後才開始**的那次 Cloudflare 建置；audio-fix 自己也會跑一個預覽建置，失敗不影響正式版。
