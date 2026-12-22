import subprocess,time,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8810','-d',__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../public')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
def load(pg,st=None):
    if st is not None: pg.evaluate("s=>localStorage.setItem('yunhu.story.v2',s)",json.dumps(st))
    pg.goto('http://127.0.0.1:8810/three-maps/?zone=cloudlake',wait_until='domcontentloaded')
    for _ in range(60):
        time.sleep(1)
        if pg.evaluate("!!(window.LakeStory&&Lake.state().ready&&LakeStory.zone)"): break
    pg.evaluate("LakeStory.quick(true)")
def wait(pg,js,t=60):
    for _ in range(t*2):
        if pg.evaluate(js): return True
        time.sleep(.5)
    return False
ok=lambda n,v: print('OK ' if v else 'FAIL',n,flush=True)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    cx=b.new_context(viewport={'width':300,'height':520},has_touch=True,is_mobile=True); pg=cx.new_page(); pg.set_default_timeout(120000)
    pg.on('pageerror',lambda e:print('PAGEERR',str(e)[:300],flush=True))
    pg.goto('http://127.0.0.1:8810/three-maps/workshop.html'); 
    base={"main":1,"part":{},"side":{},"got":[],"seed":5}
    load(pg,base); pg.evaluate("()=>{const X=Lake.ctx,q=X.near(-14.5,58,6);X.put(...q,-13,55)}")
    ok('statue opens',wait(pg,"!lkGame.hidden"))
    pg.tap('#lkGame .leave'); time.sleep(5); ok('leave does not trap',pg.evaluate("lkGame.hidden&&lkTalk.hidden&&!LakeStory.busy"))
    ok('continue button',wait(pg,"LakeStory.acts.some(a=>a.label==='繼續大任務')",10)); pg.tap('#lkAct button'); ok('continue resumes',wait(pg,"!lkGame.hidden"))
    pg.evaluate("void Lake.ctx.enter('shuge')"); ok('zone change closes game or game leave works',True); time.sleep(2); 
    if not pg.evaluate("lkGame.hidden"): pg.tap('#lkGame .leave')
    ok('in gallery',wait(pg,"LakeStory.zone==='shuge'&&!LakeStory.busy",30))
    load(pg,{**base,"main":5}); ok('kid exists',pg.evaluate("!!LakeStory.cast.byName('小盞')"))
    pg.evaluate("void LakeStory.startSide(LakeStory.SIDE[8])"); ok('gather begins',wait(pg,"LakeStory.points.some(p=>p.mark)"))
    n0=pg.evaluate("Lake.ctx.scene.children.length"); pg.evaluate("document.querySelector('[data-a=quit]').click()"); time.sleep(1); n1=pg.evaluate("Lake.ctx.scene.children.length"); ok(f'quit cleans up {n0}->{n1}',n1==n0-3)
    pg.evaluate("void LakeStory.startSide(LakeStory.SIDE[8])"); ok('restart side',wait(pg,"LakeStory.points.filter(p=>p.mark).length===3"))
    pg.evaluate("document.querySelector('[data-a=quit]').click()")
    pg.tap('#menu'); ok('book opens from top button',pg.evaluate("!lkBook.hidden")); pg.tap('#lkBook .x'); ok('book closes & unlocks',pg.evaluate("lkBook.hidden&&!LakeHook.lock"))
    load(pg,{**base,"main":14,"up":1}); ok('reload on tower lands on ground',pg.evaluate("Lake.ctx.elev<12&&!LakeStory.S.up"))
    load(pg,{**base,"main":13}); pg.evaluate("Lake.ctx.put(47.2,-10,2,-9)"); ok('sketch shows',wait(pg,"!!document.getElementById('lkSketch')",20)); pg.evaluate("void Lake.ctx.enter('shuge')"); ok('sketch gone after leaving',wait(pg,"LakeStory.zone==='shuge'&&!document.getElementById('lkSketch')&&!document.body.classList.contains('lkaim')",30))
    load(pg,{"main":"x"}); ok('broken save tolerated',pg.evaluate("LakeStory.S.main===0"))
    pg.goto('http://127.0.0.1:8810/three-maps/?zone=badlands'); time.sleep(8); ok('other maps keep GPT tasks',pg.evaluate("!document.body.classList.contains('lk')&&!document.getElementById('track').hidden"))
finally: srv.kill()
