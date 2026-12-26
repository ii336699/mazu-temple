# 雲湖的測試工具（12/27 從上一個帳號的機器搬過來）

無頭瀏覽器開著不關，時間停住，用 Python 一段一段往前走、截圖。沒有顯示卡，一張圖大約 1～5 秒。

## 準備（一次就好）
```
pip install playwright opencv-python-headless pillow --break-system-packages
mkdir -p /tmp/cave/s && cp -r tools/yunhu/test/* /tmp/cave/          # 程式裡的路徑都寫 /tmp/cave
cd <repo>/public && python3 -m http.server 8780 --bind 127.0.0.1 &    # 雲湖和小鎮都從這裡讀
```
如果 repo 不在 `/home/claude/lake`，`town.py`、`bod.py` 裡的路徑要改。同一時間只開一個瀏覽器（8 GB 記憶體）。

## 雲湖
- `./up.sh 8801 1180x700`：開（或重開）瀏覽器。直的手機用 `390x844`。前面加 `TOUCH=0` 是電腦畫質。
- `g.py`：`load(網址,存檔)`、`run(毫秒)`、`shot(名字)`、`js(程式)`、`put(x,z)`、`talk()`、`press(按鈕)`…；`cam.py` 的 `view()` 可以從任何地方拍。圖在 `/tmp/cave/s/`。
- `python3 kt.py` 江山鯤、`gl.py` 滑翔、`d2.py 名字` 月洞門到夕陽、`tg.py` 踩影子、`fl.py` 影子會不會閃、`sp.py 名字` 一格畫多久。
- 從頭玩到尾的機器人：`python3 tests/three-maps/play-yunhu.py '{"S":{...}}' 8780 秒數`。

## 片尾《還沒畫完的畫》
- `python3 fs.py 名字 statue find …`：把那幾格各演一遍，墨、上色中、上色完各拍一張，拼成 `s/名字.jpg`。不寫格子的名字＝全部。直的加 `-t`（瀏覽器也要開直的）。瀏覽器已經在片尾裡就加 `-r`，不用重開。
- `python3 fe.py 名字 67.5 71.9 …`：照秒數看，中間真的走過去。
- `lab.py`：排戲用。`stage("put(A.kid,x,z,面向);act(A.me,'wave',9)")` 把演員擺好，`cams('名字',[([鏡頭x,離地,z, 看x,離地,z, 視角],長寬比),…])` 從好幾個鏡頭各拍一張（還沒變水墨）。範例：
  ```python
  from lab import *
  start(); at(67)
  stage("put(A.kid,-2.4,40.7,0);put(A.me,-1.45,40.7,0)")
  cams('test',[([-1.95,1.5,45.6,-1.95,.98,40.7,44],1.69),([-1.95,1.62,45.9,-1.95,1.05,40.7,50],.46)])
  ```
- 測試的時候一直跳著看，捲軸右邊那一格（上一格）會是黑的或一片淡色，那是因為上一格沒有真的畫過，正常播放不會。

## 玩家自己的造型（wild/body.js → three-maps/lakeme.js）
- 小鎮：`python3 town.py 8802 &`（要 `/tmp/mt/node_modules` 裡有 three@0.128、pinyin-pro：`npm i --prefix /tmp/mt three@0.128 pinyin-pro@3.26`），`tn.py` 的 `ev("程式")` 可以拿到遊戲裡的變數（`meAv`、`T`…）。
- `python3 bod.py`：重做 `models/me0.bin`。`python3 cmp.py 名字 '[造型]' '["頭飾","手上",0,0]'`：同一個造型，小鎮和雲湖各拍兩張比對。`setme.py 檔案`：把一份造型放進雲湖的測試瀏覽器。
