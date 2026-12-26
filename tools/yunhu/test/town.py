# 開著不關的小鎮測試瀏覽器：HTTP 下指令
import sys,time,json,threading,queue,os
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); BASE=sys.argv[2] if len(sys.argv)>2 else 'http://127.0.0.1:8780'; ROOT=sys.argv[3] if len(sys.argv)>3 else '/home/claude/lake/public'; TT=os.path.join(ROOT,'..','tools','test')
N='/tmp/mt/node_modules/'; LIB={'three.min.js':N+'three/build/three.min.js','GLTFLoader.js':N+'three/examples/js/loaders/GLTFLoader.js','meshopt_decoder.js':N+'three/examples/js/libs/meshopt_decoder.js','pinyin-pro@3.26.0/dist/index.js':N+'pinyin-pro/dist/index.js'}
LOOK=os.environ.get('LOOK','[0,3,1,0,7,1,0,0,1,0,1,0,0]'); PC=os.environ.get('PC','1')=='1'
MOCK=open(os.path.join(TT,'mock.js')).read(); FAKE=open(os.path.join(TT,'fakepar.js')).read() if os.path.exists(os.path.join(TT,'fakepar.js')) else ''
INIT=FAKE+"\nif(localStorage.getItem('mz.me')==null)localStorage.setItem('mz.me','{\"name\":\"測試\",\"look\":%s}');"%LOOK
Q=queue.Queue()
class Hd(BaseHTTPRequestHandler):
    def do_POST(s):
        n=int(s.headers.get('content-length',0)); d=json.loads(s.rfile.read(n) or b'{}'); ev=threading.Event(); r={}
        Q.put((d,r,ev)); ev.wait(900); b=json.dumps(r,ensure_ascii=False).encode(); s.send_response(200); s.send_header('content-length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def log_message(s,*a): pass
threading.Thread(target=lambda:ThreadingHTTPServer(('127.0.0.1',PORT),Hd).serve_forever(),daemon=True).start()
def route(r):
    u=r.request.url
    for k,v in LIB.items():
        if k in u and 'three-maps' not in u: return r.fulfill(path=v,content_type='application/javascript')
    if u.split('?')[0].rstrip('/')==BASE:
        t=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); k='/* ================= quality ================= */'; assert k in t; a='<meta charset="utf-8">\n'
        t=t.replace(k,k+' window.__ev=s=>eval(s);',1); return r.fulfill(body=t.replace(a,a+MOCK,1),content_type='text/html; charset=utf-8')
    return r.continue_() if u.startswith(BASE) else r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'])
    cx=b.new_context(viewport={'width':480,'height':300},has_touch=not PC,is_mobile=not PC,locale='zh-TW'); pg=cx.new_page(); pg.set_default_timeout(300000); LOG=[]; cx.route('**/*',route)
    pg.on('pageerror',lambda e:LOG.append('PAGEERR '+str(e)[:400])); pg.on('console',lambda m:m.type in('error','warning') and '404' not in m.text and 'GL Driver' not in m.text and 'ERR_FAILED' not in m.text and LOG.append(m.type+' '+m.text[:300]))
    pg.add_init_script(INIT); print('ready',flush=True)
    while True:
        try: d,r,ev=Q.get(timeout=.05)
        except queue.Empty:
            try: pg.evaluate('1')
            except Exception: pass
            continue
        try:
            if 'goto' in d:
                pg.goto(BASE+d['goto'],wait_until='domcontentloaded'); t=time.time()
                while time.time()-t<d.get('wait',300):
                    pg.wait_for_timeout(1000)
                    if time.time()-t>8 and pg.evaluate("()=>{const l=document.getElementById('loading');if(!l)return true;const e=getComputedStyle(l);return l.hidden||e.display==='none'||e.opacity==='0'}"): break
                r['sec']=round(time.time()-t,1)
            if 'ev' in d: r['v']=pg.evaluate('x=>{try{return __ev(x)}catch(e){return "x:"+e.message+" "+(e.stack||"").slice(0,300)}}',d['ev'])
            if 'js' in d: r['v']=pg.evaluate(d['js'])
            if 'sleep' in d: pg.wait_for_timeout(d['sleep'])
            if 'shot' in d: pg.screenshot(path=d['shot'],type='jpeg',quality=86)
            if d.get('log'): r['log']=LOG[-20:]
            if d.get('quit'): ev.set(); break
        except Exception as e: r['fail']=str(e)[:900]
        ev.set()
    b.close()
