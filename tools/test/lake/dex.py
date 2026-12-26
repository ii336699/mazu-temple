# 主遊戲：回小鎮收進背包、圖鑑「雲湖」三頁
import json,time
from playwright.sync_api import sync_playwright
MOCK=open('/home/claude/dungeon/tools/test/mock.js',encoding='utf-8').read().replace('<script>','').replace('</script>','')
now=int(time.time()*1000)
W={'v':1,'who':'','b':{'lake_baici':[1,1.4,now]},'f':{'lake_tideng':[1,24.3,now],'lake_yunyao':[1,120,now]},'d':{'clover':[2,now],'idol':[1,now],'bi':[1,now]},'q':{'b':[['lake_baici',1.4,now]],'f':[['lake_tideng',24.3,now],['lake_yunyao',120,now]],'d':[['clover',now],['clover',now],['idol',now],['bi',now]],'net':{},'bait':{},'sh':2,'en':12,'cast':2},'fd':{'d':0,'n':0},'spots':{},'pick':{}}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']); cx=b.new_context(viewport={'width':390,'height':844},has_touch=True,locale='zh-TW'); g=cx.new_page(); g.set_default_timeout(150000); er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:200])); g.add_init_script(MOCK)
    g.add_init_script("if(!localStorage.getItem('_t')){localStorage.setItem('_t','1');localStorage.setItem('mz.me',JSON.stringify({name:'測試',look:[0,3,1,0,7,1,0,0,1,0,1,0,0]}));localStorage.setItem('mz.npc','false');localStorage.setItem('yunhu.wild.v1',%s)}"%json.dumps(json.dumps(W)))
    g.goto('http://127.0.0.1:8780/',wait_until='domcontentloaded'); g.wait_for_timeout(9000); g.mouse.click(195,655); seen=[]
    for k in range(80):
        g.wait_for_timeout(1500)
        t=g.evaluate("(document.querySelector('#toast,.toast')||{}).innerText||''")
        if t and t not in seen: seen.append(t)
        g.evaluate("(()=>{for(const t of ['我截好了','收起報紙','知道了','關閉']){const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===t&&b.offsetParent);if(b)b.click()}})()")
        q=g.evaluate("(()=>{const w=JSON.parse(localStorage.getItem('yunhu.wild.v1')||'{}');return w.q&&w.q.d.length})()")
        if q==0: print('收好了',k*1.5,'秒'); break
    g.wait_for_timeout(600); g.screenshot(path='/tmp/lk/s/e0.jpg',type='jpeg',quality=85); print('提示',seen[-3:],g.evaluate("(document.querySelector('#toast,.toast')||{}).innerText||''"))
    print(g.evaluate("(()=>{const X=window.MZ_LIFEX,d=X.LF(),i=X.GI();return {背包:Object.keys(i).filter(k=>i[k]>0).map(k=>k+'×'+i[k]),yd:d.yd,魚:d.inv,鏟:d.sh,今天挖:[d.dgD,d.dgN],體力:X.bag().en}})()"))
    g.evaluate('MZ_LIFEX.HANDLERS.lfDex()'); g.wait_for_timeout(900); ok=g.evaluate("!!document.querySelector('[data-act=lfDexTab][data-v=yunhu]')")
    print('圖鑑',ok,[x.inner_text().replace('\n',' ') for x in g.query_selector_all('[data-act=lfDexTab]')])
    g.evaluate("document.querySelector('[data-act=lfDexTab][data-v=yunhu]').click()"); g.wait_for_timeout(900); g.screenshot(path='/tmp/lk/s/e1.jpg',type='jpeg',quality=85)
    g.evaluate("document.querySelector('[data-act=yunhuTab][data-v=b]').click()"); g.wait_for_timeout(900); g.screenshot(path='/tmp/lk/s/e2.jpg',type='jpeg',quality=85)
    g.evaluate("document.querySelector('[data-act=yunhuTab][data-v=d]').click()"); g.wait_for_timeout(900); g.screenshot(path='/tmp/lk/s/e3.jpg',type='jpeg',quality=85)
    g.evaluate("document.querySelector('[data-act=yunhuOne][data-v=bi]').click()"); g.wait_for_timeout(900); g.screenshot(path='/tmp/lk/s/e4.jpg',type='jpeg',quality=85)
    g.evaluate("document.querySelector('[data-act=yunhuTab][data-v=d]').click()"); g.wait_for_timeout(400); g.evaluate("document.querySelector('[data-act=yunhuOne][data-v=mirror]').click()"); g.wait_for_timeout(700); g.screenshot(path='/tmp/lk/s/e5.jpg',type='jpeg',quality=85)
    print('錯誤',er[:5]); b.close()
from PIL import Image
S=Image.new('RGB',(390*3,844*2))
for i in range(6): S.paste(Image.open('/tmp/lk/s/e%d.jpg'%i),(390*(i%3),844*(i//3)))
S.save('/tmp/lk/s/sh.jpg',quality=86)
