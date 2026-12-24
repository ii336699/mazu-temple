import json,base64
print(E(open('/home/claude/work/opt/misc.js').read().strip()))
E('gameAsleep=true;1')
def sv(tag,r):
  for i,q in enumerate(r['R']):
    for k in 'ab': open(f'/home/claude/work/opt/misc/{tag}_{i}{k}.jpg','wb').write(base64.b64decode(q[k]))
  r['R']=[q['d'] for q in r['R']]; json.dump(r,open(f'/home/claude/work/opt/misc/{tag}.json','w')); print(tag,{k:v for k,v in r.items() if k!='R'},[round(x*100,2) for x in r['R']])
for v in (1,3,5,7,10,14,20,22,24):
  try: sv(f'hair{v}',json.loads(E(f'JSON.stringify(MISC.hair({v}))')))
  except Exception as e: print(v,str(e)[:200])
for i in range(6):
  try: sv(f'npc{i}',json.loads(pg.evaluate('c=>window.__ev(c)','(async()=>JSON.stringify(await MISC.npc()))()')))
  except Exception as e: print(i,str(e)[:300])
print(E('JSON.stringify((MZ_MAPX.zone.townLots||[]).map(l=>[l.key,l.kind,l.x,l.z,l.w,l.name||l.sign||l.title||""]))'))
print(E('''(()=>{ const T=THREE,M=MZ_MAPX,by=new Map(); for(const e of M.lod) if(e.iv!=null) (by.get(e.parent)||by.set(e.parent,[]).get(e.parent)).push(e); window.LAN=[...by].map(([p,L])=>({p,L})); return JSON.stringify(LAN.map(({p,L})=>{ const q=[]; let o=p; while(o&&o!==scene){ if(o.name) q.unshift(o.name); o=o.parent; } return [q.join("/").slice(-50),p.count,(p.geometry.index?p.geometry.index.count:p.geometry.attributes.position.count)/3,L.length,L[0].L.map(l=>l?l.g.index.count/3:0)]; })); })()'''))
E('''window.LANT=(k,img)=>{ const T=THREE,M=MZ_MAPX,{p,L}=LAN[k],m=new T.Matrix4(),c=new T.Vector3(),W=480; const R=[]; let i=(p.count*.4)|0; p.getMatrixAt(i,m); if(!p.geometry.boundingSphere) p.geometry.computeBoundingSphere(); c.copy(p.geometry.boundingSphere.center).applyMatrix4(m).applyMatrix4(p.matrixWorld); const r=p.geometry.boundingSphere.radius*m.getMaxScaleOnAxis(); for(const [d,a,h] of [[Math.max(1.6,r*4),.4,.1],[Math.max(4,r*8),1.7,.2],[12,3.3,.25],[25,4.6,.3],[45,.9,.35]]){ const cam=new T.PerspectiveCamera(34.6,1,.08,600); cam.position.set(c.x+Math.sin(a)*d,Math.max(1.2,c.y+h*d*.6-.4),c.z+Math.cos(a)*d); cam.lookAt(c); cam.updateMatrixWorld(); M.zone.update(performance.now()/1000,.02,cam,renderer); for(let q=p;q;q=q.parent) q.visible=true; p.layers.enable(0); for(const e of L) e.o.visible=false; const A=MISC.snap(scene,cam); p.layers.disableAll(); let t1=0; for(const e of L){ e.o.visible=true; const bs=e.g0.boundingSphere; const w=bs.center.clone().applyMatrix4(e.o.matrixWorld), dd=Math.max(.1,cam.position.distanceTo(w)-bs.radius); let lv=0; for(let q=e.L.length-1;q>=0;q--) if(e.L[q]&&e.L[q].err*770/dd<.9){ lv=q+1; break; } e.o.geometry=lv?e.L[lv-1].g:e.g0; t1+=e.o.geometry.index.count/3*e.o.count; } const B=MISC.snap(scene,cam); R.push({a:MISC.jpg(A),b:MISC.jpg(B),d:MISC.diff(A,B),t1}); } const g=p.geometry; return JSON.stringify({t0:(g.index?g.index.count:g.attributes.position.count)/3*p.count,t1:R[2].t1,R}); };1''')
NL=E('LAN.length')
for k in range(NL):
  try: r=json.loads(E(f'LANT({k})')); r['n']=E(f'(()=>{{ let o=LAN[{k}].p; const q=[]; while(o&&o!==scene){{ if(o.name) q.unshift(o.name); o=o.parent; }} return q.join("/"); }})()'); r['a']='燈'; r['e']=f"{E(f'LAN[{k}].p.count')} 個"; sv(f'lan{k}',r)
  except Exception as e: print(k,str(e)[:300])
