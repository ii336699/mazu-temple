import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
port=int(sys.argv[2]) if len(sys.argv)>2 else 8780
srv=subprocess.Popen(['python3','-m','http.server',str(port),'-d',__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../public')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
BOT="""()=>{const Q=LakeStory,X=Lake.ctx,H=Q.H,G=LakeGames;Q.quick(true);window.LakeQuick=1.6;let last=null,ent=false,log=window.__log=[];const side=window.__side;
 const near=(a,k=1.2)=>{const p=X.near(a[0]+k,a[1],8);if(p)X.put(p[0],p[1],a[0],a[1])};
 window.__iv=setInterval(async()=>{try{
  if(H.brush){if(!H.brush.did){H.brush.did=1;log.push('brush');H.brush.auto()}return}
  const game=!document.getElementById('lkGame').hidden;if(game){if(G.current&&G.current!==last){last=G.current;const g=last;log.push('game '+g.title);setTimeout(()=>g.alive&&g.auto&&g.auto(),150)}return}
  if(!document.getElementById('lkTalk').hidden||ent)return;
  if(window.__side!=null){const q=Q.SIDE[window.__side];if(!q){return}if(Q.S.side[q.id]){log.push('SIDE ok '+q.name);window.__side++;return}}
  const m=Q.MAIN[Q.S.main];const zone=window.__side!=null?'cloudlake':m&&m.zone;if(!zone)return;
  if(Lake.state().zoneId!==zone){ent=true;await X.enter(zone);X.into();ent=false;return}if(Lake.state().viewing58){X.into();return}
  if(H.lock)return;
  /* 明天見：不等過午夜 */if(m&&m.k==='dawn'&&Q.S.part.eve===Q.today()&&window.__side==null){Q.S.part.eve--;log.push('隔天');return}
  /* 第二天：一件一件幫完 */if(m&&m.k==='help'&&window.__side==null&&!Q.sideOn){const q=Q.todo()[0];if(q&&Q.busy){log.push('幫 '+q.name);Q.startSide(q);return}}
  if(window.__side!=null&&!Q.busy){const q=Q.SIDE[window.__side],n=Q.cast.byName(q.who);if(q.id==='cl_s12'&&!YunhuWild.legends().length)YunhuWild.record('f',YunhuWild.fishBy.lake_longli,121);if(n)Q.startSide(q);return}
  if(H.ducks){const d=H.ducks.filter(d=>!d.in&&d.n.G.visible).sort((a,b)=>Math.hypot(a.n.x-H.pen[0],a.n.z-H.pen[1])-Math.hypot(b.n.x-H.pen[0],b.n.z-H.pen[1]))[0];if(d){const dx=d.n.x-H.pen[0],dz=d.n.z-H.pen[1],l=Math.hypot(dx,dz)||1;const p=X.near(d.n.x+dx/l*2.6,d.n.z+dz/l*2.6,3);if(p)X.put(p[0],p[1],d.n.x,d.n.z)}return}
  if(H.aim){const a=H.aim;X.put(a.p[0],a.p[1]);X.look(a.yaw,a.pi);return}
  if(H.target){const s=H.target;const c=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]].map(([a,b])=>[s.x+a*1.1,s.z+b*1.1]).filter(p=>X.walk(...p)).sort(()=>Math.random()-.5)[0];if(c){X.put(c[0],c[1],s.x,s.z);setTimeout(()=>{const p=Q.points.find(p=>p.any);if(p){const v=p.any();log.push('hit '+(v!=null&&Math.abs(X.zone.stalks[v].x-s.x)<.01));if(v!=null)p.fn(v)}},500)}else log.push('NO SIDE OF STALK');return}
  if(m&&m.k==='find'&&window.__side==null){if(H.quarry){const q=H.quarry(),w=window.__w=(window.__w||0)+1.3,p=X.near(q.at[0]+1.4*Math.cos(w-1.3),q.at[1]+1.4*Math.sin(w-1.3),5)||q.at;X.put(p[0],p[1],...q.at);setTimeout(()=>{const p=Q.points.find(p=>p.any);if(p&&H.quarry){const v=p.any();log.push('ask '+(v===H.quarry().m));if(v)p.fn(v)}},120)}return}
  const a=Q.acts.find(a=>!a.cls&&!a.label.startsWith('跟')&&a.label!=='回畫閣'&&!['水上飄','飄回渡口'].includes(a.label)&&a.label!=='小盞，敲鐘！'&&a.label!=='看看石頭')||Q.acts.find(a=>a.label==='小盞，敲鐘！');if(a){log.push('press '+a.label);a.go();if(a.label==='小盞，敲鐘！')setTimeout(()=>near([52,-1.5],0),900);return}
  const p=Q.points.filter(p=>p.at&&p.run!=null&&p.r>0)[0];if(p&&p.label!=='小盞，敲鐘！'){let q=typeof p.at==='function'?p.at():p.at;/* 小盞在帶路：跟著他走 */if(!q&&H.goal)q=typeof H.goal==='function'?H.goal():H.goal;if(q)near(q,p.r<1.2?0:1.2)}else if(p)near([48,-10]);else if(H.goal){/* 沒有按鈕、只有目標：走過去 */const q=typeof H.goal==='function'?H.goal():H.goal;if(q&&q[0]!=null)near(q,(window.__w=((window.__w||0)+1)%3)*.7+.6)}
 }catch(e){log.push('BOT '+e.message)}},260)}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':300,'height':420}); pg.set_default_timeout(150000)
    pg.on('pageerror',lambda e:print('PAGEERR',str(e)[:400],flush=True)); pg.on('console',lambda m:m.type=='error' and '404' not in m.text and print('C',m.text[:500],flush=True))
    st=json.loads(sys.argv[1]); 
    if st: pg.add_init_script("if(!sessionStorage.z){sessionStorage.z=1;localStorage.setItem('yunhu.story.v2',%s)}"%json.dumps(json.dumps(st['S'])))
    pg.goto(f'http://127.0.0.1:{port}/three-maps/?zone=cloudlake',wait_until='domcontentloaded')
    for _ in range(60):
        time.sleep(1.5)
        if pg.evaluate("!!(window.LakeStory&&Lake.state().ready&&LakeStory.zone)"): break
    if st.get('side') is not None: pg.evaluate(f"window.__side={st['side']}")
    pg.evaluate(BOT); prev=None; t0=time.time(); lastc=time.time(); lim=float(sys.argv[3]) if len(sys.argv)>3 else 520
    while time.time()-t0<lim:
        time.sleep(2); s=pg.evaluate("[LakeStory.S.main,window.__side??-1,LakeStory.H.lastError||null,JSON.stringify({...LakeStory.S.part,mix:undefined,paint:undefined,wow:undefined}).slice(0,260)]")
        if s!=prev: print(round(time.time()-t0),s,pg.evaluate("__log.splice(0).slice(-9).join(' / ')")[:400],flush=True); prev=s; lastc=time.time()
        if s[0]>=pg.evaluate('LakeStory.MAIN.length') and s[1]<0 or s[1]>=12: print('DONE',pg.evaluate("LakeStory.S.got.map(g=>g.name).join('、')")); break
        if time.time()-lastc>420: print('STUCK',s,pg.evaluate("JSON.stringify([__log.slice(-14),Lake.state(),LakeStory.busy,LakeStory.H.lock,LakeStory.points.length,document.getElementById('lkGoal').innerText,LakeStory.S.part])")[:1500],flush=True); pg.screenshot(path='/tmp/zq_stuck.png'); break
    else: print('TIME',pg.evaluate("JSON.stringify([__log.slice(-14),Lake.state(),LakeStory.busy,LakeStory.H.lock,LakeStory.points.length,document.getElementById('lkGoal').innerText,document.getElementById('lkTalk').innerText,document.getElementById('lkTalk').hidden,LakeStory.S.part])")[:1500],flush=True); pg.screenshot(path='/tmp/zq_time.png')
finally: srv.kill()
