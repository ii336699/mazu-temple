"""無盡沙漠的機器人：從頭玩到尾，按真的按鈕，小遊戲用每一關自己的 auto()。
   先開靜態站：python3 -m http.server 8940 --directory public
   python3 tests/three-maps/play-desert.py [秒數上限] [直的寬x高] [拍照資料夾]
   SEED=77777 可以指定哪一片沙漠（每次跑都會先印出是哪一片，卡住的時候拿來重現）。
   BASE=http://127.0.0.1:8941 可以改打有伺服器的站（大家的沙漠）；靜態站等於連不上伺服器，會自己一個人玩。
   印出每一步花多久、有沒有錯；任務做完或時間到就停。"""
import sys, json, os
from playwright.sync_api import sync_playwright
LIM=int(sys.argv[1]) if len(sys.argv)>1 else 600; W,H=map(int,(sys.argv[2] if len(sys.argv)>2 else '390x700').split('x')); OUT=sys.argv[3] if len(sys.argv)>3 else ''; ONLY=sys.argv[4] if len(sys.argv)>4 else ''
BOT='''()=>{const B=BD,D=DES,X=Lake.ctx;B.quick=true;B.askPick=(l,o)=>Math.floor(Math.random()*o.length);window.__log=[];let last='',t0=performance.now(),busyT=0,fr=0,stepT=t0;
 const note=s=>{__log.push(((performance.now()-t0)/1000).toFixed(0)+'s '+s)};window.__done=false;
 setInterval(()=>{if(B.zone!=='desert'||window.__done||D.inside)return;const c=D.cur(),k=D.side?'小 '+D.side.name:c?c.k+c.n+' '+(typeof c.step.do==='function'?'':c.step.do):'大任務全部完成';if(k!==last){last=k;note(k);busyT=0;window.__step=k;stepT=performance.now()}busyT++;
  /* 同一步超過一分鐘：把現在的樣子印出來，才知道卡在哪 */if(performance.now()-stepT>60000){stepT=performance.now();const tk=B.ui.querySelector('.talk'),bk=B.ui.querySelector('.book');note('一分鐘沒進度 '+JSON.stringify({鎖住:B.lock,小遊戲:B.play?(B.play.auto?'有auto':'沒auto'):0,提示:(B.ui.querySelector('.play>p')||{}).textContent,講話:tk&&!tk.hidden?tk.innerText.slice(0,40):0,書:bk&&!bk.hidden,目標:D.goal&&D.goal.text,人:[+X.x.toFixed(1),+X.z.toFixed(1)],按鈕:B.acts().map(a=>a.label)}))}
  if(D.err&&!window.__err){window.__err=D.err;note('錯誤 '+D.err)}
  if(B.play&&!B.play.over){if(B.play.auto){try{B.play.auto()}catch(e){note('auto 錯 '+e.message)}}return}
  if(B.lock)return;
  const acts=B.acts();if(acts.length){const a=acts.find(a=>!/聊聊$|搭火車|公告板|船長的畫|駱駝隊|挖船的人|出去甲板|機關盒|看看架子|躺一下|敲船鐘|釣沙魚|瞭望台|轉動船舵|新題目|升降台|再翻譯|刷乾淨|過去拉/.test(a.label)&&!(D.S.n.king>2&&a.label==="進沙漠地下城")&&!D.SIDE.some(s=>s.name===a.label))||null;if(a){a.go();return}}
  /* 照石碑挖寶：站到地點前面，按住挖 */const sq=D.side&&D.side.id==='s16'&&D.S.stq;if(sq&&D.S.maps.some(m=>m.id===sq.id)){if(!window.__dg||performance.now()-window.__dg>3500){window.__dg=performance.now();X.put(sq.p[0],sq.p[1]+1.75,sq.p[0],sq.p[1]);const ev=t=>D.digBtn.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1}));setTimeout(()=>ev('pointerdown'),150);setTimeout(()=>ev('pointerup'),3000)}return}
  if(!c&&!D.side){const s=D.SIDE.find(s=>!D.S.side[s.id]&&(!s.need||s.need()));if(!s){if(!window.__done){window.__done=true;note('全部做完')}return}const n=B.byName(s.who);X.put(...D.near(n.x+1.4,n.z+1.4,5),n.x,n.z);D.startSide(s);return}
  const at=D.goal&&D.goal.at&&B.pos(D.goal.at);if(at&&Math.hypot(at[0]-X.x,at[1]-X.z)>1.6){const q=D.near(at[0]+(Math.random()-.5)*2,at[1]+(Math.random()-.5)*2,6);X.put(q[0],q[1],at[0],at[1])}
  if(busyT===240)note('卡很久 '+k+' lock='+B.lock+' play='+!!B.play+' goal='+(D.goal&&D.goal.text));
 },110)}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']); pg=b.new_page(viewport={'width':W,'height':H}); pg.set_default_timeout(300000); E=[]
    pg.on('pageerror',lambda e:E.append(str(e)[:300])); pg.on('console',lambda m:E.append(m.text[:300]) if m.type=='error' else None)
    pg.goto(os.environ.get('BASE','http://127.0.0.1:8940')+'/three-maps/?zone=desert'); pg.wait_for_function('window.DES&&BD.zone==="desert"'); pg.evaluate("()=>{if("+json.dumps(ONLY)+"){const S=DES.S,o=JSON.parse("+json.dumps(ONLY or '{}')+");Object.assign(S.n,o.n||o);if(o.side)o.side.forEach(k=>{S.side[k]=1})}else DES.S.n={water:0,ship:0,king:0};DES.S.part={};DES.save();const sd="+(os.environ.get('SEED') or 'null')+";if(sd!=null)DES.world=async()=>({seed:sd});Lake.ctx.enter('desert')}"); pg.wait_for_timeout(4500); print('沙漠',pg.evaluate("()=>Lake.ctx.zone.seed"),flush=True)
    if not OUT: pg.evaluate("()=>{const R=Lake.ctx.renderer;R.setPixelRatio(.12);R.shadowMap.enabled=false}") # 不拍照的時候畫小一點，跑得快
    pg.evaluate(BOT); last=''
    n=0; seen=0
    for i in range(LIM*2):
        pg.wait_for_timeout(500); s=pg.evaluate("()=>[window.__step,window.__done,!!BD.play,__log.slice("+str(seen)+")]")
        for l in s[3]: print(l,flush=True)
        seen+=len(s[3])
        if OUT and s[2] and i%3==0: pg.screenshot(path=f'{OUT}/r{n:03d}.jpg',type='jpeg',quality=70); n+=1
        if s[1] or '全部完成' in (s[0] or '') and not pg.evaluate('DES.SIDE.length'): break
    print('錯誤',list(dict.fromkeys(E))[:6]); print(pg.evaluate("()=>JSON.stringify({鎖住:BD.lock,小遊戲:!!BD.play,忙:BD.busy,裡面:!!DES.inside,小任務:DES.side&&DES.side.id,目標:DES.goal&&DES.goal.text,錯:DES.err||null,地圖:BD.zone,按鈕:BD.acts().map(a=>a.label)})")); print(pg.evaluate("()=>JSON.stringify([DES.S.n,Object.keys(DES.S.side),DES.S.got.map(g=>g.name)])")); b.close()
