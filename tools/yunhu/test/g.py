# 測試小工具：時間停住，一段一段往前走
import json,urllib.request,time,subprocess,sys,os
PORT=int(os.environ.get('P','8801'))
def c(d):
    r=json.loads(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%d/'%PORT,data=json.dumps(d).encode(),method='POST'),timeout=900).read())
    for k in('fail','err'):
        if k in r:
            print('!!',k,str(r[k])[:260])
            if k=='fail': sys.exit('停')
    return r
def js(s): return c({'js':s}).get('v')
def run(ms): c({'run':ms})
def until(cond,mx=20000,step=200):
    t=0
    while t<mx:
        if js('!!('+cond+')'): return t
        run(step); t+=step
    return None
def shot(n): c({'shot':'/tmp/cave/s/%s.jpg'%n,'ck':1})
def tap(x,y): c({'tap':[x,y]}); 
def st(): return js('HU.st()')
def load(url='/three-maps/?zone=cloudlake',S=None,how=False,extra=None):
    store={'yunhu.story.v2':dict({'main':0,'part':{},'side':{},'got':[],'seed':12345,'track':'main','v':5},**(S or {}))}
    if not how: store['yunhu.how']={k:1 for k in ('敲竹子','蘭花仙的扇子','看影子','四個人一首歌','五個茶杯','轉經輪','照影子','畫影子','補敲晨鐘','坐好','泡茶','聞聞看','接花瓣','編花環','聽竹子','送山羊過湖','釣擬龍魚')}
    else: store['yunhu.how']=None
    if extra: store.update(extra)
    c({'clear':1}); r=c({'goto':url,'store':store}); js(open('/tmp/cave/human.js',encoding='utf-8').read()); time.sleep(.4); js("Lake.state().viewing58&&Lake.ctx.into()"); c({'clock':'install','pause':1}); run(1200); return r.get('sec')
def walk(at,r=1.6,lim=60,mx=90000):
    js("(()=>{HU.r=null;HU.walk(%s,%g,%g).then(v=>HU.r=v==null?'?':v)})()"%(at if isinstance(at,str) else json.dumps(at),r,lim)); until('HU.r!==null',mx,400); return js('HU.r')
def talk(mx=60000):
    js("(()=>{HU.r=null;HU.talk().then(v=>HU.r=v)})()"); until('HU.r!==null',mx,400); return js('HU.r')
def hint(): return js("[document.querySelector('#lkBrush p')?.textContent,document.querySelector('#lkBrush .mid')?.innerText,[...document.querySelectorAll('.zside,.znote')].map(e=>e.textContent).join()]")
def sheet(out,cols,w,*n): subprocess.run(['python3','/tmp/cave/sheet2.py','/tmp/cave/s/%s.jpg'%out,str(cols),str(w)]+['/tmp/cave/s/%s.jpg'%x for x in n])
def press(l): return js("HU.press('%s')"%l)
def go(s): return c({'js':'void(%s)'%s}).get('v')
def auto(): go("LakeStory.H.brush&&LakeStory.H.brush.auto&&LakeStory.H.brush.auto()")

def mdown(p): c({'mdown':p})
def mmove(p): c({'mmove':p})
def mup(): c({'mup':1})
def goto_goal(): js("(()=>{const b=[...document.querySelectorAll('#lkGoal button')].find(b=>b.textContent.includes('直接'));b&&b.click()})()"); run(3400); return st()
def put(x,z,lx=None,lz=None): js("Lake.ctx.put(%g,%g%s)"%(x,z,'' if lx is None else ',%g,%g'%(lx,lz))); run(400)
def b(expr='st'): return js("(()=>{const b=LakeStory.H.brush;return b?b.%s:null})()"%expr)

def scr(expr,up=0):  # 場景裡的點 → 畫面座標。expr 是 [x,y,z] 或物件
    return js("(()=>{const o=(%s),v=o.isObject3D?o.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(...o);v.y+=%g;v.project(Lake.ctx.camera);return [(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight]})()"%(expr,up))
def has(t,mx=20000,step=100): return until("document.querySelector('#lkBrush p')?.textContent.includes('%s')"%t,mx,step)
def act(label,mx=9000):  # 等按鈕出現再按
    t=until("[...document.querySelectorAll('#lkAct button')].some(b=>b.textContent.includes('%s'))"%label,mx,150)
    if t is None: print('沒有按鈕',label,st()['acts'],st()['goal']); return None
    return press(label)
def talking(mx=9000): return until("!document.getElementById('lkTalk').hidden",mx,150)
def talkall(gap=2600):
    out=[]
    for _ in range(20):
        if talking(gap) is None: break
        out+=talk()
    return out
AFTER={'main':31,'shadow':1,'part':{'note':1}}
def bookbtn(sel): js("(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='任務簿');b.click()})()"); run(400); js("document.querySelector('%s').click()"%sel)
def side(id,S=None):
    load('/three-maps/?zone=cloudlake',S or AFTER); bookbtn('[data-side=%s]'%id); run(2600); r=act('說話'); t=talking(9000); return r,t
def picks(): return js("[...document.querySelectorAll('#lkBrush .pick button')].map(b=>b.textContent)")
def pick_(i): js("document.querySelectorAll('#lkBrush .pick button')[%d].click()"%i)
def brush(mx=12000): return until("LakeStory.H.brush&&!document.querySelector('#lkBrush .how')",mx,200)
def begin(): run(400); js("!!document.querySelector('#lkBrush .how')") and tap(195,700); run(500)
