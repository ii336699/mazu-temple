# 主遊戲圖鑑的「雲湖」分頁：照手指的順序按
import json,time
from playwright.sync_api import sync_playwright
MOCK=open('/home/claude/dungeon/tools/test/mock.js',encoding='utf-8').read().replace('<script>','').replace('</script>','')
DEX={'v':1,'got':{'cl_f0':[3,21.4,1],'cl_f12':[1,15.2,1],'cl_f14':[1,100.5,1],'cl_b2':[2,5.1,1],'cl_b7':[1,6.2,1],'cl_d14':[1,6.1,1],'cl_d4':[4,1.8,1]}}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']); cx=b.new_context(viewport={'width':390,'height':844},has_touch=True,locale='zh-TW'); g=cx.new_page(); g.set_default_timeout(150000); er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:200])); g.add_init_script(MOCK)
    g.add_init_script("localStorage.setItem('mz.me',JSON.stringify({name:'測試',look:[0,3,1,0,7,1,0,0,1,0,1,0,0]}));localStorage.setItem('mz.npc','false');localStorage.setItem('yunhu.dex',%s)"%json.dumps(json.dumps(DEX)))
    g.goto('http://127.0.0.1:8783/',wait_until='domcontentloaded'); g.wait_for_timeout(9000); g.mouse.click(195,655)
    for k in range(60):
        g.wait_for_timeout(2500)
        g.evaluate("(()=>{for(const t of ['我截好了','收起報紙','知道了','關閉']){const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===t&&b.offsetParent);if(b)b.click()}})()")
        ok=g.evaluate("(()=>{if(/正在|請選擇/.test((document.body.innerText||'').slice(0,90)))return false;let q=document.querySelector('[data-act=lfDexTab]');if(q)return true;const b=document.createElement('button');b.dataset.act='bagTab';b.dataset.v='dex';(document.querySelector('#sheetBody')||document.body).append(b);b.click();b.remove();return !!document.querySelector('[data-act=lfDexTab]')})()")
        if ok: print('開得起來',k*2.5,'秒'); break
    print('載入',er[:3],g.evaluate("' '+!!(window.LAKEDEX&&LAKEDEX.on)"))
    g.wait_for_timeout(700); g.screenshot(path='/tmp/lk/s/d0.jpg',type='jpeg',quality=85)
    print([x.inner_text().replace('\n',' ') for x in g.query_selector_all('[data-act=lfDexTab]')])
    g.evaluate("document.querySelector('[data-act=lfDexTab][data-v=lake]').click()"); g.wait_for_timeout(900); g.screenshot(path='/tmp/lk/s/d1.jpg',type='jpeg',quality=85)
    g.evaluate("document.querySelector('[data-act=lfDexTab][data-v=lb]').click()"); g.wait_for_timeout(900); g.screenshot(path='/tmp/lk/s/d2.jpg',type='jpeg',quality=85)
    g.evaluate("document.querySelector('[data-act=lfDexTab][data-v=ld]').click()"); g.wait_for_timeout(900); g.screenshot(path='/tmp/lk/s/d3.jpg',type='jpeg',quality=85)
    g.evaluate("document.querySelector('[data-act=lakeDexOne][data-v=cl_d14]').click()"); g.wait_for_timeout(900); g.screenshot(path='/tmp/lk/s/d4.jpg',type='jpeg',quality=85)
    g.evaluate("document.querySelector('[data-act=lfDex]').click()"); g.wait_for_timeout(500); g.evaluate("document.querySelector('[data-act=lfDexTab][data-v=lf]').click()"); g.wait_for_timeout(400); g.evaluate("document.querySelector('[data-act=lakeDexOne][data-v=cl_f13]').click()"); g.wait_for_timeout(700); g.screenshot(path='/tmp/lk/s/d5.jpg',type='jpeg',quality=85)
    # 回到別的分頁還正常嗎
    g.evaluate("document.querySelector('[data-act=lfDex]').click()"); g.wait_for_timeout(300)
    for v in ('town','hill56','s','lake'): g.evaluate("document.querySelector('[data-act=lfDexTab][data-v=%s]').click()"%v); g.wait_for_timeout(500); print(v,g.evaluate("document.querySelector('#sheet h3,#sheet h2,.sheet h3,.sheet h2')?.innerText"),[x.inner_text().replace('\n',' ') for x in g.query_selector_all('[data-act=lfDexTab][aria-pressed=true]')])
    print('錯誤',er[:5]); b.close()
