#!/usr/bin/env python3
"""把圖鑑的「雲湖」分頁接到主遊戲（public/index.html）。只動四個小地方，重複跑沒關係。
用法：python3 tools/lake/hook-dex.py public/index.html"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'LAKEDEX' in s: print('已經接過了'); sys.exit()
def r(a,b):
    global s
    n=s.count(a)
    if n!=1: sys.exit('找到 %d 次（要 1 次）：%s'%(n,a[:80]))
    s=s.replace(a,b)
# 1. 載入
a='<script src="/v35/moon67/caps61.js'
r(a,'<script src="/three-maps/catch/data.js?v=1"></script>\n<script src="/v35/lake-dex.js?v=1"></script>\n'+a)
# 2. 最上面一排多一顆「雲湖」
r('dexButton67("town","天后小鎮",!hill&&dexTab!=="s")+dexButton67("hill56","望月丘陵",hill)+dexButton67("s","集章",dexTab==="s"),3);','dexButton67("town","天后小鎮",!hill&&dexTab!=="s"&&!window.LAKEDEX?.has(dexTab))+dexButton67("hill56","望月丘陵",hill)+(window.LAKEDEX?.on?dexButton67("lake","雲湖",LAKEDEX.has(dexTab)):"")+dexButton67("s","集章",dexTab==="s"),window.LAKEDEX?.on?4:3);')
# 3. 按下去換分頁
r('else if(v!=="s")return;dexTab=v;dex()};','else if(window.LAKEDEX?.has(v))v=LAKEDEX.pick(v);else if(v!=="s")return;dexTab=v;dex()};')
# 4. 打開圖鑑時，輪到雲湖就交給 lake-dex.js 畫
r('function dex(){ if(dexTab==="s")return stpBook();','function dex(){ if(window.LAKEDEX?.has(dexTab))return LAKEDEX.show(dexTab,{H:HANDLERS,openSheet,regions:dexRegions67,row:dexRow67,btn:dexButton67});if(dexTab==="s")return stpBook();')
open(p,'w',encoding='utf-8').write(s); print('接好了')
