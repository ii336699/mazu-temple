import json,sys
from playwright.sync_api import sync_playwright
JS='''async(seed)=>{const D=DES,X=Lake.ctx;D.world=async()=>({seed,wreck:false});await X.enter('desert');await new Promise(r=>setTimeout(r,1500));const z=X.zone,out=[];const lm=z.landmarks.map(o=>[o.spot,+o.x.toFixed(1),+o.z.toFixed(1)]);
let xs=[1e9,-1e9],zs=[1e9,-1e9],area=0;for(let x=-130;x<=130;x+=4)for(let q=-270;q<=120;q+=4)if(X.walk(x,q)){area+=16;xs[0]=Math.min(xs[0],x);xs[1]=Math.max(xs[1],x);zs[0]=Math.min(zs[0],q);zs[1]=Math.max(zs[1],q)}lm.push(['walk',...xs,...zs,area]);
for(let x=-120;x<=120;x+=4)for(let q=-262;q<=112;q+=4){if(z.landmarks.some(o=>{const c=o.lookAt||o.marker;return Math.hypot(o.x-x,o.z-q)<25||Math.hypot(c[0]-x,c[1]-q)<30}))continue;let lo=1e9,hi=-1e9,l2=1e9,h2=-1e9,ok=1;for(let i=-18;i<=18&&ok;i+=3)for(let j=-12;j<=12;j+=3){const h=z.base(x+i,q+j);if(h<.6||!X.walk(x+i,q+j)){ok=0;break}lo=Math.min(lo,h);hi=Math.max(hi,h);if(Math.abs(i)<=9&&Math.abs(j)<=3){l2=Math.min(l2,h);h2=Math.max(h2,h)}}if(!ok||hi-lo>3.6||h2-l2>1.3)continue;const v=D.viewDir(x,q),s=D.seen(x,q);out.push([x,q,+(hi-lo).toFixed(2),v.n,+v.score.toFixed(2),+v.a.toFixed(2),s.filter(o=>Math.abs(Math.atan2(Math.sin(o.a-v.a),Math.cos(o.a-v.a)))<.5).map(o=>o.s+Math.round(o.d)),+(h2-l2).toFixed(2)])}
return {seed,lm,out}}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'])
    pg=b.new_page(viewport={"width":320,"height":240}); pg.set_default_timeout(400000); E=[]; pg.on('pageerror',lambda e:E.append(str(e)[:400]))
    pg.goto('http://127.0.0.1:8940/three-maps/?zone=desert'); pg.wait_for_function("window.DES&&BD.zone==='desert'")
    R=[]
    for s in map(int,sys.argv[1:]):
        r=pg.evaluate(JS,s); R.append(r); good=[o for o in r['out'] if o[3]>=2 and o[4]>.25]; print(s,len(r['out']),len(good),r['lm'][-1],flush=True)
    json.dump(R,open('/tmp/des/sites.json','w')); print(E[:5]); b.close()
