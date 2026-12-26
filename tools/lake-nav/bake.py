"""重做雲湖走路地圖：python3 tools/lake-nav/bake.py
開一個看不見的瀏覽器把雲湖蓋出來，把大石頭、大松樹、亭子投到 25 公分的格子，再從入口走一遍，只留走得到的格子。
輸出 public/three-maps/lakenav.js（記得把 index.html 的 lakenav.js?v= 加一）。"""
import subprocess,time,json,os,sys
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); port=9797
srv=subprocess.Popen(['python3','-m','http.server',str(port),'-d',here+'/../../public'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':320,'height':200}); pg.set_default_timeout(300000)
        pg.add_init_script("localStorage.setItem('yunhu.story.v2',JSON.stringify({main:26,v:3,side:{},part:{stone:'洞'}}))")
        pg.goto(f'http://127.0.0.1:{port}/three-maps/?zone=cloudlake',wait_until='domcontentloaded')
        pg.wait_for_function("!!(window.LakeStory&&Lake.state().ready&&LakeStory.zone)",timeout=300000); time.sleep(3)
        r=pg.evaluate(open(here+'/bake.page.js',encoding='utf8').read()); r.pop('png'); json.dump(r,open('/tmp/nav.json','w')); print({k:v for k,v in r.items() if not k.startswith('rle')})
finally: srv.kill()
subprocess.check_call([sys.executable,here+'/pack.py','/tmp/nav.json'])
