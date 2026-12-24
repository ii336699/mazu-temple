import http.server,threading,time,sys,json,base64,os
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a,**k): super().__init__(*a,directory='/tmp/mv',**k)
  def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8898),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
LIB={'three.min.js':'three.min.js','GLTFLoader.js':'GLTFLoader.js','meshopt_decoder.js':'meshopt_decoder.js'}
def route(r):
  u=r.request.url; n=u.split('/')[-1].split('?')[0]
  for d in ('/root/mz-sim/','/tmp/lib/'):
    if os.path.exists(d+n): r.fulfill(path=d+n,content_type='application/javascript'); return
  print('MISS',u); r.abort()
