#!/usr/bin/env python3
"""手機記憶體巡檢（12/25 主委「你不能一次檢查完嗎」）
假裝是 iPhone，把新地圖的每個地方、每間店、望月丘陵、每個面板都進出一遍，抓三件事：
  1. 哪裡佔太多記憶體（以前閃退時大約是 900～1100 MB）
  2. 哪一間進出幾次會越積越多
  3. 哪裡一格就要準備一大堆材質（iPhone 一個約 0.25 秒，一次 50 個就卡十幾秒，手機會把網頁關掉）
用法（部署前跑一次，約 12 分鐘）：
  pip install playwright --break-system-packages；電腦要有 google-chrome；mkdir -p /tmp/mt && npm i --prefix /tmp/mt three@0.128 pinyin-pro@3.26
  python3 tools/test/memtour.py            全部
  python3 tools/test/memtour.py --map=35   換成新地圖（不是手機版）
數字是模擬的，跟真手機不會一樣，用來跟上一次比。最後會印「過」或列出沒過的地方。"""
import sys, os, json, time, threading, functools, http.server
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', 'public'); N = os.environ.get('MT_NPM', '/tmp/mt/node_modules/')
LIB = {'three.min.js': N + 'three/build/three.min.js', 'GLTFLoader.js': N + 'three/examples/js/loaders/GLTFLoader.js', 'meshopt_decoder.js': N + 'three/examples/js/libs/meshopt_decoder.js', 'pinyin-pro@3.26.0/dist/index.js': N + 'pinyin-pro/dist/index.js'}
UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
MAP = next((a[6:] for a in sys.argv if a.startswith('--map=')), '35p')
LIMIT_SUM, LIMIT_PROG, LIMIT_LEAK = 720, 14, 2.5
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = f'http://127.0.0.1:{srv.server_port}'
MOCK = open(os.path.join(HERE, 'mock.js')).read()
INIT = """if(localStorage.getItem('mz.me')==null)localStorage.setItem('mz.me','{"name":"測試","look":[0,3,1,0,7,1,0,0,1,0,1,0,0]}');
{let L=0;for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(C){const l=C.prototype.linkProgram;C.prototype.linkProgram=function(x){L++;return l.call(this,x)}}window.__F=[];let t=performance.now(),l0=0;const f=()=>{const n=performance.now();__F.push([Math.round(n-t),L-l0]);t=n;l0=L;requestAnimationFrame(f)};requestAnimationFrame(f)}"""
err = []; bad = []
def route(r):
    u = r.request.url
    for k, v in LIB.items():
        if k in u: return r.fulfill(path=v, content_type='application/javascript')
    if u.split('?')[0].rstrip('/') == BASE:
        t = open(os.path.join(ROOT, 'index.html')).read(); k = '/* ================= quality ================= */'; assert k in t; a = '<meta charset="utf-8">\n'
        t = t.replace(k, k + ' window.__ev=s=>eval(s);', 1).replace('R.ground=ground; R.canWalk=canWalk;', 'R.ground=ground; R.canWalk=canWalk; R.__go=go;')
        return r.fulfill(body=t.replace(a, a + MOCK, 1), content_type='text/html; charset=utf-8')
    return r.continue_() if u.startswith(BASE) else r.abort()
pw = sync_playwright().start(); b = pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
c = b.new_context(viewport={'width': 200, 'height': 380}, has_touch=True, is_mobile=True, device_scale_factor=1, user_agent=UA); p = c.new_page(); p.set_default_timeout(300000); c.route('**/*', route); p.add_init_script(INIT)
p.on('pageerror', lambda e: err.append(str(e)[:200])); cdp = c.new_cdp_session(p); t0 = time.time(); p.goto(f'{BASE}/?map={MAP}', wait_until='domcontentloaded')
ev = lambda x: p.evaluate('x=>{try{return __ev(x)}catch(e){return "x:"+e.message}}', x)
def mem(gc=True):
    if gc: cdp.send('HeapProfiler.collectGarbage')
    u = cdp.send('Runtime.getHeapUsage'); M = 1048576; r = ev('[GPUM.mb(),GPUM.bmb(),CV2D.mb()]')
    o = {'程式': u['usedSize'] / M, '形狀資料': u.get('backingStorageSize', 0) / M, '貼圖': r[0], '形狀': r[1], '畫布': r[2]}; o['合計'] = sum(o.values()); return o
BACK = """(()=>{try{SHOPX&&SHOPX.on&&SHOPX.leave()}catch(e){}try{HANDLERS.closeSheet&&HANDLERS.closeSheet()}catch(e){}[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&/^(關閉|離開|✕|×|回去|先不要|取消|算了)$/.test(e.innerText.trim())).forEach(e=>{try{e.click()}catch(_){}});try{miniOpen=false}catch(e){}document.body.classList.remove('sheet-top')})()"""
def look(name, w=3000, gc=True):
    p.wait_for_timeout(w); m = mem(gc); F = p.evaluate('()=>__F.splice(0)') or [[0, 0]]; g = max(f[1] for f in F); s = '｜'.join(f'{k}{v:.0f}' for k, v in m.items())
    print(f'{name:14} {s} 一格最多材質 {g} 最久一格 {max(f[0] for f in F)}ms', flush=True)
    if m['合計'] > LIMIT_SUM: bad.append(f"{name}：合計 {m['合計']:.0f} MB")
    if g > LIMIT_PROG: bad.append(f'{name}：一格要準備 {g} 個材質')
    return m
def go(x, z, w=5000): ev(f'(()=>{{meAv.pos.set({x},{z});meAv.target.set({x},{z});meAv.path=[]}})()'); p.wait_for_timeout(w)
pk = 0
while time.time() - t0 < 400:
    p.wait_for_timeout(1000); u = cdp.send('Runtime.getHeapUsage'); pk = max(pk, (u['usedSize'] + u.get('backingStorageSize', 0)) / 1048576)
    if time.time() - t0 > 15 and p.evaluate("()=>{const l=document.getElementById('loading');const e=l&&getComputedStyle(l);return !l||l.hidden||e.display==='none'||e.opacity==='0'}"): break
print(f'讀取 {time.time()-t0:.0f} 秒，讀取時程式＋形狀資料最高 {pk:.0f} MB'); p.wait_for_timeout(15000); p.evaluate('()=>__F.splice(0)'); look('進遊戲', 100)
for n, x, z in [('正殿', 0, -9), ('往小鎮', 28, -54), ('大街', 38, -84), ('美食廣場', 60, -90), ('住宅巷', 45, -106), ('新村', -58, -92), ('河邊', 25, -170), ('天后山', 60, -175), ('山上', 67, -270)]: go(x, z); look(n, 100)
if MAP.startswith('35'):
    ev("MZ_REGX.__go('moon',[0,92.2])"); p.wait_for_timeout(9000)
    for _ in range(12):
        p.wait_for_timeout(3000)
        if not p.evaluate("()=>!!document.getElementById('veil35')"): break
    look('望月丘陵')
    for x, z in [(3003, 34), (3063, -27), (2959, -71)]: go(x, z)
    look('丘陵走一圈'); ev("MZ_REGX.__go('home',[67,-277.4])"); p.wait_for_timeout(6000); look('回天后山')
go(45, -106); FULL = "(()=>{const n=ROOMX.FURN.length,it=[];for(let i=0;i<60;i++)it.push([(i*7)%n,-3+(i%8)*.85,-3+Math.floor(i/8)*.85,0]);ROOMX.open({n:'測試',room:Object.assign(ROOMX.snap(),{it})})})()"
SC = [('我的家', 'ROOMX.open()'), ('60 件家具', FULL), ('超商', "HANDLERS.cvsGo('buy')"), ('超商打工', "HANDLERS.cvsGo('work')"), ('夾娃娃', "openStation('claw')"), ('服飾店', "openStation('cloth')"), ('洗碗', 'HANDLERS.lfDishGo()'), ('蝴蝶館', "openStation('tw:garden')"), ('昆蟲館', "openStation('tw:bugz')"), ('帳篷', "openStation('tw:tent')"), ('扭蛋', "openStation('gacha')"), ('家具行', 'ROOMX.furnShop()'), ('換造型', "document.querySelector('#lookBtn').click()"), ('背包', "document.querySelector('#bagBtn').click()"), ('圖鑑', 'HANDLERS.lfDex()'), ('地圖', "document.querySelector('#mmBox').onclick()"), ('公告', "document.querySelector('#boardBtn').click()"), ('任務清單', "document.querySelector('#qlBtn').click()")]
for n, j in SC: ev(j); look(n, 5000); ev(BACK); p.wait_for_timeout(900)
m0 = look('全部出來'); a = None
for n, j in SC[:12]:   # 每間再進出四次，看會不會越積越多
    r = []
    for i in range(4):
        ev(j); p.wait_for_timeout(1800); ev(BACK); p.wait_for_timeout(600)
        if i in (0, 3): cdp.send('HeapProfiler.collectGarbage'); u = cdp.send('Runtime.getHeapUsage'); r.append((u['usedSize'] + u.get('backingStorageSize', 0)) / 1048576)
    d = (r[1] - r[0]) / 3; print(f'  {n} 每進出一次多 {d:.1f} MB', flush=True)
    if d > LIMIT_LEAK: bad.append(f'{n}：每進出一次多 {d:.1f} MB')
e = sorted(set(err)); print('程式錯誤', e[:6]); bad += [f'程式錯誤：{x}' for x in e[:6]]
print('\n沒過：\n  ' + '\n  '.join(bad) if bad else '\n過'); b.close(); pw.stop(); srv.shutdown(); sys.exit(1 if bad else 0)
