import sys,time,json,os
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8790';ROOT='/tmp/bt/public'
N='/tmp/mt/node_modules/'; LIB={'three.min.js':N+'three/build/three.min.js','GLTFLoader.js':N+'three/examples/js/loaders/GLTFLoader.js','meshopt_decoder.js':N+'three/examples/js/libs/meshopt_decoder.js','pinyin-pro@3.26.0/dist/index.js':N+'pinyin-pro/dist/index.js'}
FAKE=open('/tmp/bt/tools/test/fakepar.js').read()
def route(r):
    u=r.request.url
    for k,v in LIB.items():
        if k in u and 'three-maps' not in u: return r.fulfill(path=v,content_type='application/javascript')
    if u.split('?')[0].rstrip('/')==BASE:
        t=open(ROOT+'/index.html',encoding='utf-8').read(); k='/* ================= quality ================= */'
        return r.fulfill(body=t.replace(k,k+' window.__ev=s=>eval(s);',1),content_type='text/html; charset=utf-8')
    return r.continue_() if u.startswith(BASE) else r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-renderer-backgrounding','--disable-features=LocalNetworkAccessChecks','--disable-background-timer-throttling'])
    P=[]
    for n,look in(('吹的人','[0,3,1,0,7,1,0,0,1,0,1,0,0]'),('聽的人','[1,2,3,0,4,1,0,0,1,0,1,0,0]')):
        cx=b.new_context(viewport={'width':390,'height':420},locale='zh-TW');cx.route('**/*',route);pg=cx.new_page();pg.set_default_timeout(300000)
        pg.L=[];pg.on('pageerror',lambda e,pg=pg:pg.L.append(str(e)[:300]))
        pg.add_init_script(FAKE+"\nif(localStorage.getItem('mz.me')==null)localStorage.setItem('mz.me','{\"name\":\"%s\",\"look\":%s}');"%(n,look));P.append(pg)
    ev=lambda pg,s:pg.evaluate('x=>{try{return __ev(x)}catch(e){return "x:"+e.message+" "+(e.stack||"").slice(0,300)}}',s)
    for pg in P:
        pg.goto(BASE,wait_until='domcontentloaded');t=time.time()
        while time.time()-t<240:
            pg.wait_for_timeout(2000)
            try:
                if ev(pg,'!!window.MZ_FLUTE&&!!meAv')is True:break
            except Exception as e:pass
        pg.wait_for_timeout(12000)
        ev(pg,"[...document.querySelectorAll('button')].filter(b=>/我截好了|收起報紙/.test(b.textContent.trim())).forEach(b=>b.click())")
        print('載入',round(time.time()-t),ev(pg,"[USE_CF,roomConnected,HALLS.current(),JSON.stringify(HALLS.counts),remotes.size]"),flush=True)
    A,B=P
    for pg in P: ev(pg,"soundOn=true;ensureAudio();1")
    exec(open('/tmp/cave/two_run.py').read())
