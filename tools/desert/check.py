"""無盡沙漠的破圖檢查。動到建築、石頭、碰撞以後跑一次：
     python3 -m http.server 8940 --directory public      （另外開一個視窗）
     python3 tools/desert/check.py [種子 種子 ...]        （不寫＝42、77777：左右相反的兩片）
   三件事：
   一、看得到背面（check/holes.js）：繞著每一棟建築走，畫面上有沒有會看穿的面。
   二、走進石頭裡（check/inside.js）：從正上方切一刀，人走得到、眼睛卻在東西裡面的地方。歪的棕櫚樹幹每棵約 0.2 平方公尺，不算。
   三、金字塔裡面漏光（check/leak.js）：走遍每一圈，有沒有縫看得到外面。
   需要 playwright。"""
import sys,json,os
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); J=lambda n:open(os.path.join(HERE,'check',n+'.js'),encoding='utf8').read(); J=lambda n,f=J:f(n)[f(n).index('async()'):]
seeds=[int(a) for a in sys.argv[1:]] or [42,77777]; bad=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']); pg=b.new_page(viewport={'width':844,'height':474}); pg.set_default_timeout(600000); E=[]; pg.on('pageerror',lambda e:E.append(str(e)[:300]))
    pg.goto(os.environ.get('BASE','http://127.0.0.1:8940')+'/three-maps/?zone=desert'); pg.wait_for_function('window.DES&&BD.zone==="desert"')
    for s in seeds:
        pg.evaluate("s=>{DES.world=async()=>({seed:s});return Lake.ctx.enter('desert').then(()=>new Promise(r=>setTimeout(r,3000)))}",s)
        h=[q for q in pg.evaluate(J('holes')) if q[1]>30]; i=pg.evaluate(J('inside')); w=[q for q in i['list'] if q['m2']>1]; l=pg.evaluate(J('leak')); k=[q for q in l['top'] if q[0]>40]
        print('沙漠',s,'　看得到背面：','過' if not h else h,'　走進石頭：','過（%.1f 平方公尺）'%i['bad_m2'] if not w else w,'　裡面漏光：','過' if not k else k[:4]); bad+=len(h)+len(w)+len(k)
    if E: print('錯誤',E); bad+=1
    b.close()
print('全部過' if not bad else '有 %d 個地方要看'%bad); sys.exit(1 if bad else 0)
