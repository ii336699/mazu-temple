# keeps one game page open and runs scripts dropped in $LV/in/*.py ; output -> $LV/in/x.out
import os,time,threading,http.server,functools,sys,traceback,io,contextlib,glob
from playwright.sync_api import sync_playwright
SIM=os.environ['MZ_SIM']; LV=os.environ.get('LV','/home/claude/work/live/in'); PORT=int(os.environ.get('MZ_PORT','8801')); page=os.environ.get('PAGE','index.html?map=35')
class H(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a,**k): super().__init__(*a,directory=SIM,**k)
  def log_message(s,*a): pass
  def do_POST(s):
    n=int(s.headers.get('content-length',0)); d=s.rfile.read(n); fn=os.path.basename(s.path.split('?')[0]); open('/home/claude/work/opt/'+fn,'wb').write(d); s.send_response(200); s.end_headers(); s.wfile.write(b'ok')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
os.makedirs(LV,exist_ok=True)
VW,VH=map(int,os.environ.get("MZ_VP","390x844").split("x")); MOB=os.environ.get("MZ_MOB","1")=="1"
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=4096'])
  pg=b.new_page(viewport={"width":VW,"height":VH},is_mobile=MOB,has_touch=MOB,user_agent=UA if MOB else None); pg.set_default_timeout(280000)
  pg.add_init_script('window.__errs=[]; window.addEventListener("error",e=>window.__errs.push((e.error&&e.error.stack||e.message).slice(0,500)))'+';'+os.environ.get('INIT',''))
  pg.on('dialog',lambda d:d.accept())
  E=lambda c: pg.evaluate('c=>window.__ev(c)',c)
  def load(pagex=None):
    pg.goto(f'http://127.0.0.1:{PORT}/'+(pagex or page),wait_until='domcontentloaded'); time.sleep(20)
    for i in range(60):
      try: E('try{ document.querySelectorAll(".code-card,.gift-card").forEach(e=>e.remove()); PROF.shown=true; closeSheet(); const d=document.querySelector("#dlPack"); if(d) d.setAttribute("data-done",""); }catch(e){}'); break
      except Exception: time.sleep(3)
    for i in range(120):
      st=E('window.MZ_MAPX&&MZ_MAPX.st')
      if st in ('ok','fail'): break
      time.sleep(3)
    return st
  print('LOAD',load(),flush=True); open(LV+'/READY','w').write('1')
  G={'pg':pg,'E':E,'time':time,'load':load,'PORT':PORT}
  while True:
    for f in sorted(glob.glob(LV+'/*.py')):
      src=open(f).read(); os.rename(f,f+'.run'); o=io.StringIO()
      try:
        with contextlib.redirect_stdout(o): exec(src,G)
      except SystemExit: b.close(); os._exit(0)
      except Exception: o.write('\nEXC '+traceback.format_exc()[-1500:])
      open(f[:-3]+'.tmp','w').write(o.getvalue()); os.rename(f[:-3]+'.tmp',f[:-3]+'.out')
    time.sleep(.3)
