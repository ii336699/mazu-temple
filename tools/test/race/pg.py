"""開真網頁＋真伺服器程式的共用程式（pages.py、open2.py 用）"""
import os,json,time,subprocess,sys,threading
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));PORT=int(os.environ.get('PORT','8799'));K=float(os.environ.get('K','1'));E0=int(time.time()*1000);BASE=f'http://127.0.0.1:{PORT}'
LIB=['three.min.js','GLTFLoader.js','meshopt_decoder.js','index.js']
sv=subprocess.Popen(['node',os.path.join(HERE,'srv.mjs')],env={**os.environ,'E0':str(E0),'K':str(K),'PORT':str(PORT)},stdout=open('/tmp/srvB.log','w'),stderr=subprocess.STDOUT)
import urllib.request
def api(p):
    return json.loads(urllib.request.urlopen(BASE+p,timeout=30).read())
for _ in range(50):
    try: urllib.request.urlopen(BASE+'/manifest.webmanifest',timeout=2);break
    except Exception: time.sleep(.2)
pw=sync_playwright().start()
br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio'])
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
def warp(skew):
    return """(()=>{const E0=%d,K=%g,SK=%d,rn=Date.now.bind(Date),pn=performance.now.bind(performance),st=setTimeout.bind(window),si=setInterval.bind(window),ra=requestAnimationFrame.bind(window),D=Date;
 Date.now=()=>Math.round(E0+(rn()-E0)*K+SK); performance.now=()=>pn()*K; window.setTimeout=(f,ms,...a)=>st(f,(ms||0)/K,...a); window.setInterval=(f,ms,...a)=>si(f,(ms||0)/K,...a); let fq=[]; window.__frz=0; window.requestAnimationFrame=f=>ra(t=>{ if(window.__frz) fq.push(f); else f(t*K); }); window.setTimeout=(f,ms,...a)=>st(()=>{ if(window.__frz) fq.push(()=>f(...a)); else f(...a); },(ms||0)/K); window.setInterval=(f,ms,...a)=>si(()=>{ if(!window.__frz) f(...a); },(ms||0)/K); window.__thaw=()=>{ window.__frz=0; const q=fq; fq=[]; q.forEach(f=>f(performance.now())); }; window.confirm=()=>true; window.__KEEP=1;})();"""%(E0,K,skew)
class Page:
    def __init__(s,name,skew=0,w=390,h=740,url='/?map=35p'):
        s.name=name;s.err=[];s.c=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1,user_agent=UA);s.p=s.c.new_page();s.p.set_default_timeout(400000);s.url=url
        def rt(r):
            u=r.request.url
            if u.startswith(BASE): return r.continue_()
            for l in LIB:
                if u.split('?')[0].endswith('/'+l): return r.continue_(url=BASE+'/__lib/'+l) if False else r.fulfill(body=urllib.request.urlopen(BASE+'/__lib/'+l).read(),content_type='application/javascript')
            return r.abort()
        s.c.route('**/*',rt)
        s.p.on('pageerror',lambda e:s.err.append('PAGE '+str(e)[:400]));s.p.on('console',lambda m:s.err.append(m.type+' '+m.text[:300]) if m.type in('error','warning') and 'ERR_FAILED' not in m.text and '404' not in m.text else None)
        s.p.add_init_script("if(localStorage.getItem('mz.me')==null)localStorage.setItem('mz.me',%s);"%json.dumps(json.dumps({'name':name,'look':[0,3,1,0,7,1,0,0,1,0,1,0,0]}))+"localStorage.getItem('mz.id')||localStorage.setItem('mz.id',JSON.stringify('"+{'阿正':'azheng','快鐘':'bfast','掉線':'cdrop'}.get(name,'zz'+str(int(time.time()*1000)%99999))+"'));"+warp(skew))
        s.go()
    def go(s): s.t0=time.time();s.p.goto(BASE+s.url,wait_until='domcontentloaded')
    def ready(s,T=300):
        while time.time()-s.t0<T:
            try:
                if s.p.evaluate("()=>{const l=document.getElementById('loading');const e=l&&getComputedStyle(l);return !l||l.hidden||e.display==='none'||e.opacity==='0'}"): break
            except Exception: pass
            time.sleep(1)
        s.ev("(()=>{if(!window.__rr){window.__rr=renderer.render.bind(renderer);window.__draw=0;renderer.render=(a,b)=>{ if(window.__draw) return __rr(a,b); };} return 1})()"); 
        for _ in range(3): s.p.evaluate("()=>{for(const b of document.querySelectorAll('button')) if(b.offsetParent&&/^(我截好了|關閉|知道了|開始玩|✕|×)$/.test(b.innerText.trim())) b.click()}");s.p.wait_for_timeout(300)
        return time.time()-s.t0
    def ev(s,x): return s.p.evaluate('x=>{try{return window.__ev?__ev(x):"no"}catch(e){return "x:"+e.message+" "+(e.stack||"").slice(0,200)}}',x)
    def shot(s,f): s.ev('window.__draw=1');s.p.wait_for_timeout(900);s.p.screenshot(path=f);s.ev('window.__draw=0')
import atexit
atexit.register(sv.kill)
def done():
    try: br.close();pw.stop()
    except Exception: pass
    sv.kill()
