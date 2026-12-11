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
DAY=.2; GOLD=.37; DUSK=.45; NIGHT=.72
FACE=lambda ry: (lambda t,i: 'meAv.rotY=%f; meAv.root.rotation.y=%f;'%(ry,ry))
setup(tw(12))
E('window.__CAMON=1; try{ accState().head=""; }catch(e){}')
step(30)
CC=json.loads(E('JSON.stringify([CATS.c.x,CATS.c.y,CATS.c.z,HZ])')); print('CATS',CC,flush=True); CX,CZ=CC[0],CC[2]
# ---------- temple ----------
run('s01_open',5,DAY,lambda:go(0,30),cam_lin([-30,20,112],[-10,19,80],[0,9,0],[0,8,0],50))
run('s02_plaza',4,DAY,None,cam_lin([12,8,46],[-12,8,46],[0,5,5],[0,5,5],50))
run('s20_cats',4,DAY,None,lambda t:(lerp([CX-2,3,CZ+14],[CX+6,3,CZ+13],ease(t)),[CX+3,2,CZ-1],50))
run('s03_hall',4.5,DAY,None,cam_lin([0,3.4,9],[0,2.8,-3],[0,3.3,-14],[0,3.2,-14],55))
run('s04_bow',3.5,DAY,lambda:(go(0.8,-5,30,math.pi),E('meAv.hold=1; try{ renderHold(); }catch(e){} meAv.bow();')),cam_lin([3.2,1.9,-1.8],[2.4,1.7,-2.6],[0.6,1.3,-7],[0.6,1.4,-7],45))
# ---------- town ----------
def totown():
  E('MZ_GOTOWN()')
  for i in range(40):
    step(30)
    if E('TOWNX.on'): break
  step(60)
run('s05_arch',4,DAY,lambda:(totown(),go(29,-56,90)),cam_lin([29.1,3.6,-41],[29.1,3.0,-57],[29.1,3.2,-70],[29.1,2.8,-75],55))
run('s07_statue',4,DAY,lambda:go(10,-80,90),cam_orbit([0,21,-62],28,20,-0.45,0.45,0,55))
run('s06_oldst',5,GOLD,lambda:go(48,-77,90),cam_lin([36,4.2,-76],[54,3.4,-77.5],[70,2.5,-78],[82,2,-78],50))
run('s12_hat',4,DAY,lambda:(go(52,-77.2,60,math.pi),E('accState().head="hb_gold"; meAv.setAcc(myEq());')),cam_orbit([52,1.25,-77.2],2.7,1.7,-0.7,0.7,0,40),per=FACE(0),warm=60)
run('s13_hat2',3,DAY,lambda:E('accState().head="hb_cake"; meAv.setAcc(myEq());'),cam_orbit([52,1.25,-77.2],2.5,1.8,0.5,-0.3,0,40),per=FACE(0),warm=60)
run('s18_night',4,NIGHT,lambda:(E('accState().head=""; meAv.setAcc(myEq());'),go(60,-78,60)),cam_lin([70,2.6,-78.5],[62,2.4,-77.8],[44,2.2,-77],[40,2.2,-77],50))
run('s09_forest',4,DAY,lambda:go(52,-150,90),cam_lin([30,24,-128],[40,22,-138],[66,4,-178],[68,4,-180],55))
run('s14_village',4,GOLD,lambda:go(-55,-85,120),cam_lin([-30,14,-70],[-40,12,-100],[-62,2,-85],[-62,2,-100],55))
run('s10_summit',4.5,DAY,lambda:go(66,-205,150),cam_orbit([66,35,-205],9,39,0.6,1.5,-2,55))
run('s11_glide',5,GOLD,lambda:(go(66,-205.4,30),E('HANDLERS.lfChuteGo()'),step(60)),follow([-4.5,1.6,5.5],0.8,55),warm=10)
run('s15_cafe',4,GOLD,lambda:go(18,90,120),cam_lin([14,4,70],[18,3.5,74],[24,1.5,92],[24,1.5,94],55))
run('s08_fish',4.5,DAY,lambda:(E('try{ if(window.CHUTE_END) CHUTE_END(); }catch(e){}'),go(50,-134,60,math.pi),print('ME',E('JSON.stringify([meAv.pos.x,meAv.pos.y,meAv.root.position.y,meAv.root.visible,!!meAv.gliding])'),flush=True),E('LIFE.hold("koi",.9)')),orbit_me(3.2,1.6,-0.5,0.4,0,45),per=FACE(0),warm=450)
run('s19_fw',9,NIGHT,lambda:(go(-4,52,120),E('fwStart(777,45000,0,"")'),step(60)),cam_lin([-22,6,92],[-10,8,78],[0,28,-10],[0,30,-10],50),warm=10)
print('ALL DONE',flush=True)
