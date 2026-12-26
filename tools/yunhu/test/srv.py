# 開著不關的瀏覽器：用 HTTP 下指令（eval / shot / goto / size），不用每次重新載入
import sys,time,json,threading,queue
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); W,H=map(int,sys.argv[2].split('x')); BASE=sys.argv[3] if len(sys.argv)>3 else 'http://127.0.0.1:8780'
Q=queue.Queue()
class Hd(BaseHTTPRequestHandler):
    def do_POST(s):
        n=int(s.headers.get('content-length',0)); d=json.loads(s.rfile.read(n) or b'{}'); ev=threading.Event(); r={}
        Q.put((d,r,ev)); ev.wait(900); b=json.dumps(r,ensure_ascii=False).encode()
        s.send_response(200); s.send_header('content-length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def log_message(s,*a): pass
threading.Thread(target=lambda:ThreadingHTTPServer(('127.0.0.1',PORT),Hd).serve_forever(),daemon=True).start()
FAST="""()=>{if(window.__fast)return;window.__fast=1;const iv=setInterval(()=>{const r=window.Lake&&Lake.ctx&&Lake.ctx.renderer;if(!r||r.__o)return;r.__o=r.render;r.__skip=true;r.render=function(s,c){const tt=r.getRenderTarget();if(tt&&[128,160,192,300,420].includes(tt.width))return r.__o.call(r,s,c);if(r.__skip&&!r.getRenderTarget()&&window.__draw!==1)return;if(r.__skip&&window.__draw!==1&&!window.__rt)return;return r.__o.call(r,s,c)};},50)}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'])
    cx=b.new_context(viewport={'width':W,'height':H},has_touch=__import__('os').environ.get('TOUCH','1')=='1',locale='zh-TW'); pg=cx.new_page(); pg.set_default_timeout(280000); LOG=[]; cdp=cx.new_cdp_session(pg); cdp.send('Network.enable'); cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
    pg.on('pageerror',lambda e:LOG.append('PAGEERR '+str(e)[:600])); pg.on('console',lambda m:m.type in('error','warning') and '404' not in m.text and 'GL Driver' not in m.text and LOG.append(m.type+' '+m.text[:400]))
    pg.add_init_script('('+FAST+')()')
    print('ready',flush=True)
    while True:
        try: d,r,ev=Q.get(timeout=.05)
        except queue.Empty:
            try: pg.evaluate('1')
            except Exception: pass
            continue
        try:
            if 'goto' in d:
                if 'store' in d: 
                    pg.goto(BASE+'/three-maps/models/',wait_until='commit') if False else None
                    pg.add_init_script("if(!sessionStorage.z%d){sessionStorage.z%d=1;const o=%s;for(const k in o)o[k]===null?localStorage.removeItem(k):localStorage.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]))}"%((int(time.time()*1000),)*2+(json.dumps(d['store']),)))
                if globals().get('CK'): pg.clock.resume()
                pg.goto(d['goto'] if d['goto'].startswith('http') else BASE+d['goto'],wait_until='domcontentloaded')
                t=time.time()
                while time.time()-t<d.get('wait',150):
                    time.sleep(.5)
                    if pg.evaluate("!!(window.Lake&&Lake.state&&Lake.state().ready&&(!window.LakeStory||LakeStory.zone))"): break
                r['sec']=round(time.time()-t,1)
            if d.get('clock')=='install':
                if not globals().get('CK'): pg.clock.install(); CK=True
                if d.get('pause'): pg.clock.pause_at(pg.evaluate('Date.now()')/1000+.06)
            if 'pause' in d and d.get('clock')!='install': pg.clock.pause_at(pg.evaluate('Date.now()')/1000+.001)
            if 'resume' in d: pg.clock.resume()
            if 'run' in d: pg.clock.run_for(d['run'])
            if 'size' in d: pg.set_viewport_size({'width':d['size'][0],'height':d['size'][1]})
            if 'js' in d: r['v']=pg.evaluate(d['js'])
            if 'click' in d: pg.click(d['click'],timeout=8000)
            if 'tap' in d: pg.mouse.click(*d['tap'])
            if 'mdown' in d: pg.mouse.move(*d['mdown']); pg.mouse.down()
            if 'mmove' in d: pg.mouse.move(*d['mmove'])
            if 'mup' in d: pg.mouse.up()
            if 'drag' in d:
                pts=d['drag']; pg.mouse.move(*pts[0]); pg.mouse.down(); [ (pg.mouse.move(*q),time.sleep(d.get('dt',.02))) for q in pts[1:] ]; pg.mouse.up()
            if 'shot' in d and d.get('ck'):
                pg.evaluate('window.__draw=1'); pg.clock.run_for(34); pg.screenshot(path=d['shot'],type='jpeg',quality=86); pg.evaluate('window.__draw=0')
            elif 'shot' in d:
                pg.evaluate("()=>new Promise(r=>{window.__draw=1;let n=0;const f=()=>{if(++n>%d){r()}else requestAnimationFrame(f)};requestAnimationFrame(f)})"%d.get('frames',3)); pg.screenshot(path=d['shot'],type='jpeg' if d['shot'].endswith('jpg') else 'png',**({'quality':86} if d['shot'].endswith('jpg') else {})); pg.evaluate("window.__draw=0")
            if d.get('log'): r['log']=LOG[-20:]; 
            if d.get('clear'): LOG.clear()
            if LOG and any(x.startswith('PAGEERR') for x in LOG): r['err']=[x for x in LOG if x.startswith('PAGEERR')][-3:]
            if d.get('quit'): ev.set(); break
        except Exception as e: r['fail']=str(e)[:900]
        ev.set()
    b.close()
