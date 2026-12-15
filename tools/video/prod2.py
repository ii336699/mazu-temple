exec(open('/home/claude/work/vid/film.py').read())
import math
MODE=os.environ.get('MODE','preview'); ONLY=[x for x in os.environ.get('ONLY','').split(',') if x]
def tw(h,m=0): return '2026-12-11T%02d:%02d'%(h,m)
def go(x,z,n=45,ry=None):
  E(f'meAv.pos.set({x},{z}); meAv.target.set({x},{z}); meAv.path=[];'+(f'meAv.rotY={ry}; meAv.root.rotation.y={ry};' if ry is not None else '')); step(n)
def L3(a,b): return lambda t: lerp(a,b,ease(t))
def cam_lin(p0,p1,t0,t1,fov=50): return lambda t:(lerp(p0,p1,ease(t)),lerp(t0,t1,ease(t)),fov)
def cam_orbit(c,r,h,a0,a1,look_dy=0,fov=50): return lambda t:([c[0]+r*math.sin(a0+(a1-a0)*ease(t)),h,c[2]+r*math.cos(a0+(a1-a0)*ease(t))],[c[0],c[1]+look_dy,c[2]],fov)
CAMJS='__CAMJS'
def follow(off,look_dy=1.0,fov=50):  # camera rides along with the player
  return lambda t: CAMJS+'(()=>{ const p=meAv.root.position; __CAM.fov=%f; __CAM.updateProjectionMatrix(); __CAM.position.set(p.x+%f,p.y+%f,p.z+%f); __CAM.lookAt(p.x,p.y+%f,p.z); __CAM.updateMatrixWorld(); })()'%(fov,off[0],off[1],off[2],look_dy)
def orbit_me(r,dy,a0,a1,look_dy=0,fov=45):
  return lambda t: CAMJS+'(()=>{ const p=meAv.root.position, a=%f+(%f)*%f; __CAM.fov=%f; __CAM.updateProjectionMatrix(); __CAM.position.set(p.x+%f*Math.sin(a),p.y+%f,p.z+%f*Math.cos(a)); __CAM.lookAt(p.x,p.y+%f,p.z); __CAM.updateMatrixWorld(); })()'%(a0,a1-a0,ease(t),fov,r,dy,r,look_dy+1.1)
def run(name,secs,tod,setup_js,cam,per=None,warm=45):
  if ONLY and name not in ONLY:
    if name=='s05_arch': totown()
    return
  if MODE=='render' and os.path.exists(OUT+'/'+name+'.mp4'):
    print('skip',name,flush=True)
    if name=='s05_arch' and ONLY: totown()
    return
  E('window.MZ_TOD=%f'%tod)
  if setup_js: 
    if callable(setup_js): setup_js()
    else: E(setup_js)
  step(max(warm,150))
  n=int(round(secs*30)); keep={0,n//2,n-1}; e=Enc(name) if MODE=='render' else None; t0=time.time()
  for i in range(n):
    t=i/(n-1); c=cam(t); js=per(t,i) if per else ''
    if isinstance(c,str): camset=c[len(CAMJS):]
    else: cp,ct,fov=c; camset='__CAM.fov=%f; __CAM.updateProjectionMatrix(); __CAM.position.set(%f,%f,%f); __CAM.lookAt(%f,%f,%f); __CAM.updateMatrixWorld();'%(fov,cp[0],cp[1],cp[2],ct[0],ct[1],ct[2])
    grab = MODE=='render' or i in keep
    d=E('(()=>{ %s; window.__CAMON=1; __V.step(1000/30); %s; %s })()'%(js,camset,'return __GRAB();' if grab else 'return "";'))
    if MODE=='render': e.add(d)
    elif grab: open(OUT+'/p_%s_%d.jpg'%(name,sorted(keep).index(i)),'wb').write(base64.b64decode(d.split(',')[1]))
  if e: e.close()
  print(name,'done %.0fs'%(time.time()-t0),flush=True)
def totown():
  E('MZ_GOTOWN()')
  for i in range(40):
    step(30)
    if E('TOWNX.on'): break
  step(60)
DAY=.2; GOLD=.37; DUSK=.45; NIGHT=.72
FACE=lambda ry: (lambda t,i: 'meAv.rotY=%f; meAv.root.rotation.y=%f;'%(ry,ry))
def lin(p0,p1,t0,t1,fov=50): return lambda t:(lerp(p0,p1,t),lerp(t0,t1,t),fov)
def orb(c,r,h,a0,a1,look_dy=0,fov=50): return lambda t:([c[0]+r*math.sin(a0+(a1-a0)*t),h,c[2]+r*math.cos(a0+(a1-a0)*t)],[c[0],c[1]+look_dy,c[2]],fov)
def flw(off0,off1,look_dy=1.0,fov=50):
  return lambda t: CAMJS+'(()=>{ const p=meAv.root.position; __CAM.fov=%f; __CAM.updateProjectionMatrix(); __CAM.position.set(p.x+%f,p.y+%f,p.z+%f); __CAM.lookAt(p.x,p.y+%f,p.z); __CAM.updateMatrixWorld(); })()'%(fov,*lerp(off0,off1,t),look_dy)
def orbme(r,dy,a0,a1,look_dy=0,fov=45):
  return lambda t: CAMJS+'(()=>{ const p=meAv.root.position, a=%f; __CAM.fov=%f; __CAM.updateProjectionMatrix(); __CAM.position.set(p.x+%f*Math.sin(a),p.y+%f,p.z+%f*Math.cos(a)); __CAM.lookAt(p.x,p.y+%f,p.z); __CAM.updateMatrixWorld(); })()'%(a0+(a1-a0)*t,fov,r,dy,r,look_dy+1.1)
HATS=["hat_catbell","h_shark","h_frog","h_sheep","hb_moon","h_luckycat","hb_peacock","h_astro","hb_butterfly","h_lion","hb_candy","h_xantler","hat_tiger","h_onigiri"]
def outfit(t,i):
  js='meAv.rotY=0; meAv.root.rotation.y=0;'
  if i%12==0:
    h=HATS[(i//12)%len(HATS)]
    js+='accState().head="%s"; try{ meAv.setLook(randomLook()); }catch(e){} meAv.setAcc(myEq());'%h
  return js
setup(tw(12))
E('window.__CAMON=1; try{ accState().head=""; meAv.setAcc(myEq()); }catch(e){}')
step(30)
CC=json.loads(E('JSON.stringify([CATS.c.x,CATS.c.y,CATS.c.z])')); CX,CZ=CC[0],CC[2]
# ---------- temple (re-shot: no far-crowd tint, steady moves) ----------
run('t1_open',3,DAY,lambda:go(0,30),lin([-24,18,100],[-6,12,64],[0,8,0],[0,6,0],50))
run('t2_plaza',2.5,DAY,None,lin([14,7,44],[-8,6,40],[0,5,5],[0,5,5],50))
run('t3_cats',2.5,DAY,None,lin([CX-2,3,CZ+14],[CX+6,3,CZ+12],[CX+3,2,CZ-1],[CX+3,2,CZ-1],50))
run('t4_hall',3,DAY,None,lin([0,3.4,9],[0,2.9,-1],[0,3.3,-14],[0,3.2,-14],55))
run('t5_bow',2.5,DAY,lambda:(go(0.8,-5,30,math.pi),E('meAv.hold=1; try{ renderHold(); }catch(e){} meAv.bow();')),lin([3.2,1.9,-1.8],[2.4,1.7,-2.8],[0.6,1.3,-7],[0.6,1.4,-7],45))
def outfit_pre():
  E('meAv.hold=0; try{ renderHold(); }catch(e){}'); go(0,30,60,0)
  for h in HATS: E('accState().head="%s"; meAv.setAcc(myEq());'%h); step(12)
  time.sleep(2); step(20)
run('n7_outfit',4,DAY,outfit_pre,lin([0,1.55,33.6],[0,1.45,32.6],[0,1.15,30],[0,1.15,30],40),per=outfit,warm=60)
# ---------- town ----------
def bike_on():
  E('accState().head="h_racer"; meAv.setAcc(myEq()); LIFE.dbg2.LF().bike=1;'); go(38,-77.2,90,math.pi/2)
  E('const c=document.getElementById("bikeChip"); if(c) c.click();'); step(5)
  E('meAv.target.set(80,-77.2); meAv.path=[];'); step(25)
totown()
run('n5_bike',3,DAY,bike_on,flw([2.4,2.1,3.8],[3.2,1.9,2.8],0.9,50),per=lambda t,i:'meAv.target.set(80,-77.2);',warm=5)
def sled_on():
  E('const c=document.getElementById("bikeChip"); if(c&&/下|收/.test(c.textContent||"")) c.click(); accState().head="h_xsanta2"; meAv.setAcc(myEq()); LIFE.dbg2.LF().sled=1;'); go(25,-80,90,math.pi)
  E('const c=document.getElementById("sledChip"); if(c) c.click();'); step(5)
  E('meAv.target.set(25,-125); meAv.path=[];'); step(25)
run('n6_sled',3,DAY,sled_on,flw([-3.2,1.6,-2.6],[-3.6,1.5,-1.6],0.8,50),per=lambda t,i:'meAv.target.set(25,-125);',warm=5)
TP=[None]
def talk_pre():
  E('const c=document.getElementById("sledChip"); if(c) c.click(); accState().head="hat_catbell"; meAv.setAcc(myEq());'); go(60,-69,120)
  n=json.loads(E('(()=>{ const N=LIFE.npcs(); const q=N.tu||Object.values(N)[0]; return JSON.stringify([q.av.pos.x,q.av.pos.y]); })()'))
  TP[0]=n; go(n[0]+1.3,n[1]+0.6,30); print('TALK',n,flush=True)
def talk_per(t,i):
  return '(()=>{ const N=LIFE.npcs(); const q=N.tu||Object.values(N)[0]; const a=Math.atan2(q.av.pos.x-meAv.pos.x,q.av.pos.y-meAv.pos.y); meAv.rotY=a; meAv.root.rotation.y=a; })();'
def talk_cam(t):
  n=TP[0] or [60,-69]; c=[n[0]+.65,1.0,n[1]+.3]
  return ([c[0]+3.6*math.sin(0.9+0.7*t),1.7,c[2]+3.6*math.cos(0.9+0.7*t)],[c[0],1.0,c[2]],45)
run('n8_talk',3,DAY,talk_pre,talk_cam,per=talk_per)
def bugs_pre():
  E('window.__SHOWQ=0; const d=LIFE.dbg2.LF(); d.net=d.net||{}; d.net.t=1; d.net.u=60; d.net.st=d.net.st||{};'); go(50,-133.5,120,0)
  for k in range(5): E('LIFE.bugSpawn(true,true,[meAv.pos.x+%f,meAv.pos.y+%f])'%(1.2*math.cos(k*1.3),1.2*math.sin(k*1.3)+.8))
  step(10)
def bugs_per(t,i):
  return 'if(%d%%18===4){ const c=document.getElementById("bugChip"); if(c&&!c.hidden) c.click(); }'%i
run('n3_bugs',3,DAY,bugs_pre,orbme(3.0,1.7,-0.4,0.3,0,48),per=bugs_per,warm=20)
def dig_pre():
  E('LIFE.dbg2.LF().sh={u:60};'); go(54,-133,60,0); E('LIFE.digSpawn([meAv.pos.x+.9,meAv.pos.y+.6])'); step(30)
def dig_per(t,i):
  return 'if(%d===3||%d===50){ const c=document.getElementById("digChip"); if(c&&!c.hidden) c.click(); else if(%d===50) LIFE.digTest(); }'%(i,i,i)
run('n4_dig',3,DAY,dig_pre,orbme(3.0,1.4,0.5,-0.1,0,48),per=dig_per,warm=10)
run('n1_view',3,DAY,lambda:go(66,-204,150,0),lin([70,39,-199],[67,38.5,-193],[38,4,-100],[36,4,-98],50))
def room_pre():
  E(r"""(()=>{ const R=ROOMX, F=R.FURN; const pick=(c,n,okf)=>F.map((f,i)=>[f,i]).filter(([f])=>f.c===c&&!f.hide&&(!okf||okf(f))).slice(0,n);
    try{ R.size(10,8); }catch(e){}
    const it=[]; let x=-4.4; const back=[...pick("bed",1),...pick("cabinet",2,f=>!f.wall),...pick("appl",2,f=>!f.wall),...pick("plant",2,f=>!f.wall)];
    back.forEach(([f,i])=>{ const w=f.w||1; if(x+w>4.6) return; it.push([i,+(x+w/2).toFixed(2),+(-4+(f.d||1)/2+.1).toFixed(2),0]); x+=w+.2; });
    const mid=[...pick("table",2,f=>!f.wall&&!f.small),...pick("chair",3,f=>!f.wall)]; mid.forEach(([f,i],k)=>{ it.push([i,[-1.6,1.6,-2.6,2.6,0][k],[.6,.6,.6,.6,1.8][k]||1,0]); });
    const side=[...pick("plant",8,f=>!f.wall).slice(2),...pick("deco",6,f=>!f.wall&&!f.small),...pick("cabinet",4,f=>!f.wall).slice(2)]; side.forEach(([f,i],k)=>{ const L=k%2===0; const z=-2.6+Math.floor(k/2)*1.3; if(z>3.4) return; it.push([i,L?-4.4:4.4,z,0]); });
    const sm=pick("deco",30,f=>f.small).slice(0,4); sm.forEach(([f,i],k)=>{ it.push([i,[-1.6,1.6,-1.4,1.8][k],[.6,.6,.5,.7][k],0]); });
    const wl=[...pick("pic",3),...pick("wall",2),...pick("curtain",1)]; wl.forEach(([f,i],k)=>{ it.push([i,-3.6+k*1.45,1.75,0]); });
    window.__ROOM={n:"展示",room:{it}}; R.open(__ROOM); return it.length; })()""")
  step(120)
  print('ROOMCAM',E('(window.MZ_VIEW&&MZ_VIEW.cam)?JSON.stringify([MZ_VIEW.cam.position.x,MZ_VIEW.cam.position.y,MZ_VIEW.cam.position.z]):"none"'),flush=True)
RC=[None]
def room_cam(t):
  return CAMJS+'(()=>{ const c=(window.__LASTS&&__LASTS.c)||__CAM; if(!window.__RC0) window.__RC0=c.position.clone(); const p=__RC0, k=%f; __CAM.fov=52; __CAM.updateProjectionMatrix(); __CAM.position.set(-3.6+6.2*k, 3.7-.7*k, 5.4-.9*k); __CAM.lookAt(0,.7,-1.2); __CAM.updateMatrixWorld(); })()'%t
run('n2_room',4,DAY,room_pre,room_cam,warm=10)
print('ALL DONE',flush=True)
