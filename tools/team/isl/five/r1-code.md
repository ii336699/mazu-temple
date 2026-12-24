# 夢見島第 1 輪・程式（12/24）

只讀沒改程式。行號是 `isl-test` 目前的 `public/index.html`（下面只寫 L）。
標「實測」的數字，是把島的地形程式（L22026–22294）抽出來用 Node 跑的，沒開瀏覽器。伺服器 CPU 比手機快，手機會更久。沒證實的都標「未證實」。

---

## 一、一定要修

### 1. 在島上釣魚把體力用完，會被「帶我去泡溫泉」傳送出島，畫面空掉
- 證據：釣竿釣魚扣的是**小鎮體力**：L23685 `if(!dry&&!FP&&!enHas(1)) return;`、L23690 `if(!FP&&!enPay(1)) return;`。體力 0 時 `enHas` 開「⚡ 體力不夠了」卡片（L26975），按鈕 `enGo`（L26985）直接 `meAv.pos.set(x,z)`，沒有離島。
- 操作：做好簡易釣竿 → 體力 0（島上體力藏起來，看不到）→ 拋竿 → 按「帶我去泡溫泉」。
- 結果：人在小鎮座標，`ISL.on` 還是 true，小鎮仍然藏著。第一次上島沒木筏的人只能重新整理。抓蟲已經改扣飽足水分（L26219、L26223），釣魚漏掉了。
- 修法：
```js
// L23685
if(!dry&&!FP&&!ISL.on&&!enHas(1)) return;
// L23690
if(!FP&&!(ISL.on?ISLE._t.spend(.3,.2):enPay(1))) return;
// L26985 開頭再擋一次
HANDLERS.enGo=v=>{ closeSheet(); if(ISL.on){ toast("人還在夢見島上，先划木筏回小鎮",2600); return; }
```

### 2. 主委「叫他過來」、帶在身邊、關禁閉、瞬移，遇到島上的玩家都會壞
- 證據：`summonMsg` L7738、`pullMsg` L7740、`jailApply` L7913／`jailFrame` L7919 都直接改 `meAv.pos`，沒看 `ISL.on`。主委瞬移 `chGoto` L31258 也沒擋島的座標（人在島上時，連線資料的座標就是 z≈−1700）。
- 結果：玩家被拉走後，自己的畫面還是「島模式」，看不到小鎮。主委瞬移過去會站在空的地方。線上名單會把島上的人寫成「西山」（`placeOf` L6633）。
- 修法：ISLE 加一個收島函式，四個地方先呼叫：
```js
// ISLE 裡，return 也要加 bail
function bail(){ if(!ISL.on) return; try{ if(SHOPX&&SHOPX.on) SHOPX.leave(); }catch(e){} closeSheet(); setOn(false); try{ TOWNX.isl.drop(); }catch(e){} saveBag(); }
// L7738 summonMsg 的 try 裡、L7740 if(first){ 裡、L7913 if(meJ&&!JAIL.held){ 裡、L31253 chLand 開頭
try{ ISLE.bail(); }catch(_){}
// L31265 開頭（x,z 算完、closeSheet 之前）
if(islIn(x,z)){ toast(`🏝️ ${who} 在夢見島上，每個人的島都是自己的，去不了`,2800); return; }
// L6633 最前面
hm>=0?`${lotNm(hm)}家裡`:islIn(x,z)?"夢見島":z>45?…
```

### 3. 工作台、營火、草屋可以蓋在走不到的地方，之後永遠卡關
- 證據：`placeOk` L22650 只看高度和有沒有水，**沒看坡度、也沒看走不走得到**（提示卻寫「不平或有水」）。點地上可以放到 25 公尺外（L22732）。敲的時候不檢查距離（L22660）。蓋好後 L22760 回「已經蓋好了」，不能重蓋。
- 操作：站在山腳，擺工作台時點山壁 → 綠色可以蓋 → 原地敲完。
- 結果：工作台要站在 2.6 m 內才算（L22557），走不到就做不出石斧 → 沒木頭 → 沒木筏 → 回不了小鎮。營火、草屋同理。
- 實測：每 1 m 取一點，可以蓋工作台的 14,717 點裡有 271 點走不到，營火 272、草屋 158。加上「要能站」之後剩 10、10、8。
- 修法（L22650，`return true` 前面）：
```js
if(k!=="raft") try{ if(!TOWNX.walk(x,z)) return false; }catch(e){}
```
按「蓋在這裡」時再確認走得到（L22659，`if(!PL.ok) return;` 後面）：
```js
if(k!=="raft"&&!TOWNX.route(meAv.pos.x,meAv.pos.y,PL.g.position.x,PL.g.position.z).length){ toast("那裡走不過去，換個位置",2000); return; }
```
建議順便允許搬家：L22760 改成舊的在 40 m 內才擋，超過就能蓋新的（新的會取代舊的）。

### 4. 蓋到一半關掉遊戲，材料全部不見
- 證據：L22659 按「蓋在這裡」就 `take(R[2])`；進度只在記憶體 `PL`；每敲一下 `work()` 都 `saveBag()`（L22580），所以「材料已扣」存進去了，「蓋到第幾下」沒有。敲的畫面也沒有取消鈕（L22654）。
- 操作：木筏敲到第 5 下 → 閃退或關頁 → 再開。
- 結果：木頭 8、繩子 6、椰葉 4 沒了，木筏也沒有。
- 修法：最後一下才扣材料。
```js
// L22659：刪掉 take(R[2]);
// L22662 開頭
if(PL.blows>=BUILD[k]){ if(!has(R[2])){ placeEnd(); toast("材料不夠了，再收集一下",2200); return; } take(R[2]); const at=PL.at; …
// L22654 後面加一顆 <button class="glass isl-chip" data-pl="no">✖</button>
```

### 5. 付了 300 船費，還沒上島就閃退，錢不見
- 證據：L22857 先 `bag.coins-=FARE; saveBag();`，約 1 秒後才 `setOn(true)`，再同步蓋 6 塊島地（`prep`），最後才 `saveBag()`（L22847）。蓋島地正好是手機最吃力的時候。
- 結果：再打開時人在小鎮、錢少 300。
- 另外：第一次上島沒做木筏就回到鎮上的人（例如第 2、6 條），再去也會被收 300，還會變成「第二趟」（不孤立、只能帶 10 隻）。
- 修法：
```js
HANDLERS.islGo=()=>{ const S=st(), first=!S.n, fee=(!first&&S.raft&&!me.sp)?FARE:0;
  if(fee&&(bag.coins||0)<fee){ toast(`平安幣不夠，船費要 ${FARE} 幣`,2600); return; } closeSheet(); enter({first,fee}); };
// L22847 的 mid 換成（先記好、存檔，再蓋島）
()=>{ const again=!!S.raft; if(opt.fee) bag.coins-=opt.fee; if(!S.n||again) S.n=(S.n||0)+1; setOn(true,first||!again); place(L[0],L[1],Math.PI); saveBag(); try{ TOWNX.isl.prep(); }catch(e){ console.warn(e); } }
```
L22845（第一次翻船）也把 `saveBag()` 移到 `prep()` 前面。L22856 的老王台詞，沒木筏的人要改成不收錢。

### 6. 上島就閃退的手機，之後每次打開都閃退，進不了遊戲
- 證據：`resume()` L22861 只要 `S.on` 就直接回島上，沒有次數限制，也沒有別的入口。（「手機上島會閃退」本身未證實，但沒有退路是確定的。）
- 修法（L22861，`const at=` 前面）：
```js
const tr=+load("mz.islT",0)||0; save("mz.islT",tr+1); setTimeout(()=>save("mz.islT",0),60000);
if(tr>=2){ save("mz.islT",0); S.on=0; saveBag(); setTimeout(()=>toast("島上的畫面這台手機一時跑不動，先送你回小鎮。島上的東西都還在",5200),6000); return; }
```

### 7. 划木筏回到小鎮沒有馬上存檔
- 證據：`leave()` L22849 全程沒有 `saveBag()`；島上的自動存檔只在 `ISL.on` 時跑（L22862）。
- 結果：回到碼頭後一分鐘內閃退 → 打開又在島上，`S.back` 也沒記到（威利、小潘不收）。
- 修法：L22849 `place(28,-129.6,Math.PI);` 後面加 `saveBag();`

### 8. 「夢見島圖鑑」整頁不見了
- 證據：現在的圖鑑只有「天后小鎮／望月丘陵／集章」（L26319–26322、L23845、L23848）。`FISHI`（L23368）只剩抽魚在用，`BUGI`（L26092）沒有任何地方用。原本的 `islDex()` 在 4965bb0（v35.9.69）被拿掉。主委 11/30 決定要有自己的「夢見島圖鑑」。
- 結果：島上會跳「📖 新發現，已記錄」「記進圖鑑」「已收進島上的收藏」，但沒有任何地方看得到。明叔的日記撿完也沒辦法再打開（`isl2Pages` 只有撿到新的那張時才有按鈕，L23183）。
- 修法：從 `git show 4965bb0^:public/index.html` 找 `function islDex` 搬回來，分頁列換成 `dexRegions67()`，再接：
```js
// L26319 dexRegions67
const isl=!!(window.MZ_ISLOPEN&&MZ_ISLOPEN())&&(me.sp||(bag.isl&&bag.isl.n>0));
return dexRow67(dexButton67("town","天后小鎮",!hill&&dexTab!=="s"&&dexTab!=="i")+dexButton67("hill56","望月丘陵",hill)+(isl?dexButton67("i","夢見島",dexTab==="i"):"")+dexButton67("s","集章",dexTab==="s"),isl?4:3);
// L23845 dex() 開頭
if(dexTab==="i") return islDex();
// L23848
else if(v!=="s"&&v!=="i") return;
// L23832 回圖鑑
data-v="${b[10]==="moon"?"hb":b[10]==="i"?"i":"b"}"
```
島上看不到小鎮背包，「🎒 背包・製作」（L22782）也要加一顆「📖 圖鑑」。有 `MZ_ISLOPEN` 擋著，正式站玩家現在不會看到。

### 9. 石頭、樹「長回來」時看不見，卻會擋路、還能敲
- 證據：`rockShow(r,false)` 只有敲破時呼叫（L22748），全檔沒有 `rockShow(…,true)`。30 分鐘後 `ROCKGONE` 變 false → 碰撞回來（L22100）、按鈕回來（L22555），模型還是藏著。樹的外觀只在島地重建時更新（L22256），40 分鐘後可以對著樹樁「砍樹」。
- 操作：同一次遊戲待超過 30／40 分鐘。
- 修法（同時把存檔變小）：L22833 `pkBuild();` 後面加 `tidy(S);`，並把 L22555、L22801 的樹改成只看 `!S.cut[keyOf(t)]`。
```js
function tidy(S){ const now=Date.now(), L=I();
  for(const k in S.pk) if(now-S.pk[k]>((PKK[k.split(":")[0]]||{}).re||10)*60e3) delete S.pk[k];
  for(const k in S.pc) if(now-S.pc[k]>5*60e3) delete S.pc[k];
  for(const r of L.ROCKS){ const k=keyOf(r); if(S.rk[k]&&now-S.rk[k]>=RKBACK){ delete S.rk[k]; L.rockShow(r,true); } }
  for(const t of L.TREES){ const k=keyOf(t); if(S.cut[k]&&now-S.cut[k]>=REGROW&&Math.hypot(t[0]+L.cx-meAv.pos.x,t[1]+L.cz-meAv.pos.y)>30){ delete S.cut[k]; L.reload(t[0]+L.cx,t[1]+L.cz); break; } } }
```

### 10. 點燈後 13 秒內關掉，最後一頁日記和結局卡片永遠拿不到
- 證據：L23224 先 `H.lit=1; saveBag();`，第 9 頁在 12.8 秒後才記（L23227）。點過燈後不能再點（L23221），`lampRoom` 只顯示文字，不會補記。家具有給（L23224 `MZ_ISLEND`）。
- 結果：日記永遠 8／9，結局獎勵卡（`isl2End`）看不到。
- 修法：
```js
// L23224
H.lit=1; H.pg|=1<<8; lhLit(true); saveBag();
// L23013 build() 裡補救舊存檔
{ const H=LH(); if(H.lit) H.pg|=1<<8; }
// L23227 離島了就不要跳
setTimeout(()=>{ if(ISL.on) pageSheet(8,true); },12800);
```

### 11. 老王教玩家「找個地方睡一覺」就能回來，照做回不來
- 證據：L22855「真的想回來，就找個地方睡一覺。」；11/25 已改成要造木筏才能回來（L22335–22336）。回程 L22849 也還寫「⚓ 你在碼頭醒來了」。
- 島名不一致：L22402（翻船）、L22855 寫「香爐嶼」，其他地方都是「夢見島」（12/8 主委已定用守燈人的故事）。
- 修法（台詞企劃定）：L22855 →「真的想回來，就要自己想辦法造一艘船。」；L22849 →「⚓ 划回小鎮的碼頭了」；兩處「就到香爐嶼」→「就能到外海那座島」。

### 12. 「小小黑帶路去燈塔」那一步，每 2 秒卡一下
- 證據：L23043 `DOG.rtT=2`，每 2 秒跑一次 `TW.route`；L22129 拉直路線時每段都用 `walkI` 重算地形。
- 實測：一次 64–174 毫秒（這台）；第一次點地走上山 357 毫秒。手機估 3–5 倍（未證實）。
- 修法：拉直路線改查已經算好的格子。實測降到 1.3–9.2 毫秒，點數一樣，路長最多差 2 m，踩到擋路點的次數一樣。
```js
// L22119 前面加
const gLine=(ax,az,bx,bz)=>{ const L=Math.hypot(bx-ax,bz-az), n=Math.ceil(L/.5); for(let k=1;k<n;k++){ const c=cellOf(ax+(bx-ax)*k/n,az+(bz-az)*k/n); if(c<0||!okAt(c)) return false; } return true; };
// L22129
while(j>i&&!gLine(ax,az,cells[j][0],cells[j][1])) j--;
```

### 13. 按「全部靜音」，島上的海浪、風聲、鳥叫、蟲鳴還在
- 證據：靜音 L6940 → `stopAllSound` L6872 → `cutSfx` L6843 只切斷音效匯流排。島的聲音直接接 `A.destination`（L22343、L22878、L22879），音量也沒看 `soundOn`（L22881–22883）。切到別的分頁同理。
- 另外：靜音上島後再開聲音，也沒有海浪和風聲，因為只有上島那一刻才建立（L22340、L22877）。
- 修法：
```js
// L22881 auTick 開頭
const off=!soundOn||document.hidden, W0=ISLE.wave&&ISLE.wave();
if(!off&&ISL.on){ if(!W0) ISLE.waves(true); if(!AU) auOn(true); }   // ISLE 的 return 加 waves
if(!AU||!ISL.on) return; const now=AU.A.currentTime;
if(off){ AU.wg.gain.setTargetAtTime(0,now,.1); if(W0) W0.g.gain.setTargetAtTime(0,now,.1); return; }
```

---

## 二、建議修

| # | 行 | 怎樣會發生 → 結果 | 修法 |
|---|---|---|---|
| 1 | L22821–22824、L30356–30360 | 手機在**新地圖**上島：`relTown()` 用 `scene.traverse`，而新地圖把自己擋在外面，所以整張新地圖的貼圖、形狀**完全沒放掉**，島是疊上去的。舊地圖正常。會不會因此閃退：未證實 | `relTown` 的 `let nt=0` 前加：`const gw=window.MZ_MAPX&&MZ_MAPX.gw; if(gw&&!gw.visible) T.Object3D.prototype.traverse.call(gw,o=>{ if(!(o.isMesh\|\|o.isPoints\|\|o.isSprite)) return; tex(o,goT); if(o.geometry) goG.add(o.geometry); });` 要實測回鎮時會不會卡 |
| 2 | L21775 | 在島上重新整理 → 島上跳「🏮 歡迎來到天后小鎮」（`TW.in` 只看 z<−50.5） | 條件加 `!ISL.on&&` |
| 3 | L22307 | 第一次上島應該聽不到岸上，但開過聊天室的人，聊天視窗 `#crPanel`、圖示 `#crIcon` 還在（只藏了 `#sayBtn`） | CSS 加 `body.isl-solo #crPanel,body.isl-solo #crIcon` |
| 4 | L22850、L22818 | 草屋「出去」和昏倒醒來固定站在門前 2.6 m，不檢查能不能站。實測 6.5% 的擺法會站到樹、石頭或陡坡上 | 從正面往兩側每 45° 找第一個 `TOWNX.walk` 的點，實測幾乎都找得到（26,328 種剩 8） |
| 5 | L22752 | 樹倒後 1.5 秒內閃退：樹記成砍掉，木頭還沒掉出來 → 白砍 | `dropAdd` 移到 `setTimeout` 外面先記，只延後 `pkBuild()` |
| 6 | L22112 | 鏡頭每幀至少算兩輪、每輪最多 24 次，每次把地形高度算兩遍。實測山上 19 微秒一次 | 開頭先算 `const h=hL(u,v); if(y<=Math.max(h,ISL.seaY)+.35\|\|y>=60) return false;`，後面共用 `h`。實測山上剩 10 微秒 |
| 7 | L22049、L22089 | 島**關著的時候**，每個玩家開遊戲也會先算好整座島的步道和樹。實測約 80–200 毫秒，手機會更久 | `TRAIL` 121 個點寫成固定資料（步道約佔一半）；其餘第一次上島才算 |
| 8 | L22623、L22634 | 營火點著＝手機 40 個、電腦 48 個粒子，各畫一次，走遠了還是每幀更新 | 手機改 10／3／10；離 60 m 以上只留煙 |
| 9 | L22343 | 每次離島海浪的振盪器 `lfo` 沒停，多跑幾趟就多幾個 | `wav` 記住 `lfo`，關的時候一起 `stop()` |
| 10 | L22642、L22792 | 離島時建築形狀沒釋放；撿拾光圈 `RG` 永遠留在場景 | 建築照 `mk()` 的方式釋放；`RG` 在 `pkClear` 拿掉並設 null |
| 11 | L23201、L23246 | 「只吃魚尾巴……跟明叔日記裡的小黑一樣」「日記裡寫，小黑最愛偷吃魚尾巴」，但 9 頁日記**都沒寫魚尾巴**，只有小廟木牌寫 | 改成「跟小廟木牌上寫的小黑一樣」，條件改 `H.disc.tp`；或在一頁日記補一句 |
| 12 | L22811、L22745 | 第一次睡醒，中間寫「第一天。我還活著。」，上面同時跳「島上的第 2 天」 | 台詞改「撐過第一個晚上了。我還活著。」 |
| 13 | L26086、L26161 | 夢見蝶寫「清晨在小廟前飛」，程式是白天和黃昏、全島都會出現，清晨反而沒有 | 文字拿掉「清晨在小廟前」，或程式照文字做 |
| 14 | L23687、L23685 | 島上釣滿 40 條會說「先到釣具行或雜貨店賣掉」，但人在島上；每天 30 條跟小鎮共用 | 島上另寫一句，例如「魚簍滿了，先回小鎮一趟吧」 |
| 15 | L26334、L23963 | 島上的稀有、傳說**魚**給阿財伯看有第一次禮物，**蟲**給小潘看沒有（`bugList` 排除島上的） | `bugFirst` 補上島上的蟲，或兩邊都不給 |
| 16 | L22859、L23101 | 主委工具的「夢見島」整組在 4965bb0 被拿掉，擺放模式、強制回碼頭、跳關都沒入口 | 測試分支加回來，handler 名稱用 `tm` 開頭（非主委本來就會擋） |
| 17 | L23240 | 「在『今日功課』的稱號裡可以換上」，實際要再點「📖 功德簿・香火位階」 | 補上路徑 |

---

## 三、先不用
- 手機和電腦的島不一樣：實測樹 80 棵都相同，椰子樹 22 棵**全部不同**，岩石 12 顆只有 7 顆相同。換設備時撿拾物會重排、草屋旁可能多一棵樹，10–40 分鐘自己恢復。要改就分開用亂數種子。
- 撿拾物每 10 秒、每撿一次重排一次，量小。InstancedMesh 只有放不下才重建。
- 往北走載入湖和瀑布那塊時會頓一下（實測地形計算約 109 毫秒，其他塊 15–82）。
- 點燈結局的站位在陡坡上，離可走的地方 0.5 m，推搖桿走得開。
- 阿土伯「一天一段」用手機當地日期（`today` 是字串，L23252 每次都走到備用寫法），台灣玩家沒差。
- `inside()` 出口沒跟著擺放模式轉方向；目前沒有烘焙的擺放碼，不影響。

---

## 四、查過、沒問題
- **存檔**：`bag.isl` 不會無限長大。實測最壞情況電腦約 28 KB、手機約 19 KB，大多是撿走時間、砍樹時間、地上掉落物。`svParts`／`svDiff`（L1341–1342）把它當一個 key 整包送，內容正確；在島上每分鐘都會送一次（時間、位置一直變），離關網頁 60 KB 的線還遠。第一條第 9 項做完會更小。
- **島上時間、天氣**：`MZ_TOD`、`MZ_WX` 上島記住、離島還原（L22351、L22357），重新整理也會重新記。
- **resume()**：島關閉時把 `S.on` 清掉並存檔，人在小鎮，沒有副作用。
- **座標**：島在 x −300~300、z −2000~−1400；望月丘陵在 x 2600~3400，不重疊。島上不跑丘陵和小鎮的邊界提示。
- **新、舊地圖**：上島、回鎮時新地圖、天空、太陽光都有切回來（L2140、L30369–30377），島地在新地圖也會照距離載入（L21757）。回到碼頭 (28,−129.6) 在新地圖能不能站：未證實，要模擬器看。
- **防竄改**：島上 10 種魚、10 種蟲都在 `src/prices.js`，賣給威利、小潘的錢算「賣東西」，不會被扣。每天各 15 隻，跟台詞一致。
- **worker.js**：沒有任何夢見島專用端點。
- **故事地點**：實測燈塔、小廟、沉船、舊屋、山洞、6 張日記、10 個挖寶點，手機和電腦版都走得到。
- **配方數字**：待辦、提示、吃喝加多少，都跟程式一致。用字檢查 `zhcheck.py`：沒有簡體字或對岸用語。
- 手機離島後，樹、小廟、沉船的貼圖會被每 12 秒的整理放掉（L14601–14627）。

---

## 五、開放清單（主委說「開放夢見島」時）
1. `public/index.html` L23249：`const ISL_OPEN=false;` → `true`
2. `public/index.html` L18875：`CLOSED_FC` 拿掉 `"isl",`（家具分類、送禮清單、異常偵測都看這個）
3. `src/guard.js` L13：`closedFurn` 拿掉 `(i >= 274 && i <= 275) || `
   - **三個要一起上**。只改 1 的話，玩家點燈拿到的迷你燈塔、慈航木匾會在存檔時被伺服器拿掉，而且 `H.rw=1` 已經記了（L23239），之後不會再給。
   - `src/worker.js` L1265 用同一個函式，不用另外改。
4. 確認「夢見島圖鑑」已經接回（上面第一段第 8 條）。
5. 如果改過島上魚、蟲的價錢：跑 `node tools/test/prices.mjs` 重產 `src/prices.js`。
6. 跑 `node tools/test/guard.mjs`、`bash tools/test/chk.sh` 和兩個 build。
7. 用一般玩家帳號（不是主委）走一次：阿土伯三段 → 老王出海 → 回鎮 → 賣魚賣蟲 → 點燈領家具 → 重新整理，看家具還在不在。
