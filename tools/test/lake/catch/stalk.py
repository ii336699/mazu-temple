# 抓昆蟲：每種放一隻在 7 公尺外，每一格都用真的走路速度靠近（快、慢各一次）
from g import *
import sys
S={'v':4,'main':27,'shadow':1,'part':{'note':1}}
load('/three-maps/?zone=cloudlake',S); run(2500)
W={0:(-6,38),1:(50,13),2:(-14,50),3:(54,-50),5:(22,40),7:(44,8),9:(44,8),11:(4,49),12:(-14,50),14:(-6,38)}
js("""window.__go=(b,slow)=>{const X=Lake.ctx,C=LakeStory.catch;let l=performance.now();const t0=l,o=window.__o={r:null,al:0,t:0};const f=()=>{if(o.r||window.__b!==b)return;const n=performance.now(),dt=Math.min(.05,(n-l)/1000);l=n;o.t=(n-t0)/1000;o.al=Math.max(o.al,b.al);
 if(document.getElementById('lkCatch')){o.r='抓到';return}if(!C.dev.bugs.includes(b)&&!C.busy){o.r='飛走不見了';return}
 if(!C.busy){const dx=b.p.x-X.x,dz=b.p.z-X.z,d=Math.hypot(dx,dz),stop=slow&&b.al>.6;o.stop=stop||o.stop&&b.al>.25;X.look(Math.atan2(dx,-dz),Math.max(-.5,Math.min(.5,Math.atan2(b.p.y-X.elev-1.55,d))));const v=(slow&&d<7?1.5:4.3)*dt;if(d>2.0&&b.st==='idle'&&!(slow&&o.stop)){const nx=X.x+dx/d*v,nz=X.z+dz/d*v;if(X.walk(nx,nz)){const y=X.yaw,q=X.pitch;X.put(nx,nz,null,null,q);X.look(y,q)}else{for(const k of [.6,-.6,1.2,-1.2]){const a=Math.atan2(dx,dz)+k,mx=X.x+Math.sin(a)*v,mz=X.z+Math.cos(a)*v;if(X.walk(mx,mz)){const y=X.yaw,q=X.pitch;X.put(mx,mz,null,null,q);X.look(y,q);break}}}}
 if(b.st==='idle'&&d<2.4){const a=document.querySelector('#lkAct button.bug');if(a&&(!slow||b.al<.5))a.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}}requestAnimationFrame(f)};f()}""")
for slow in (0,1):
    for i in [0,2,3,5,7,11,12,14]:
        x,z=W[i]; js("document.querySelector('#lkCatch button')?.click()"); put(x,z); run(500)
        ok=js("(()=>{const c=LakeStory.catch.dev;for(const b of [...c.bugs])b.p.x=9e3;let b=null;for(let k=0;k<30&&!b;k++){b=c.bug(%d);if(b){const d=Math.hypot(b.p.x-Lake.ctx.x,b.p.z-Lake.ctx.z);if(d<5||d>14){b.p.x=9e3;b=null}}}window.__b=b;if(b)__go(b,%d);return b&&b.o.n})()"%(i,slow))
        if not ok: print(i,'沒放成'); continue
        until('__o.r',26000,300); print('慢慢走' if slow else '用跑的',ok,js("[__o.r,+__o.t.toFixed(1),'跑掉',__b.esc,'警覺最高',+__o.al.toFixed(2)]")); js("window.__b=null")
print(js("LakeStory.catch.counts"),st()['err'])
