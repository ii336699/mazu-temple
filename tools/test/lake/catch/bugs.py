from g import *
S={'v':4,'main':27,'shadow':1,'part':{'note':1}}
load('/three-maps/?zone=cloudlake',S); run(2500)
C='LakeStory.catch.dev.'
W={1:(52,17),2:(-19,50),3:(56,-52),4:(52,-24),5:(26,40),6:(27,37),7:(46,8),8:(53,15),9:(46,8),10:(46,8),11:(9,50),12:(-19,50),13:(2,-1.5),14:(-1.8,34),0:(-1.8,34)}
n=0; L=[]
for i in range(15):
    x,z=W[i]; put(x,z); run(200)
    ok=js("""(()=>{const c=LakeStory.catch.dev;for(const b of [...c.bugs]){b.m.visible=false;b.p.x=9e3}let b=null;for(let k=0;k<12&&!b;k++)b=c.bug(%d);window.__b=b;return b?[b.o.n,b.k,b.p.x,b.p.y,b.p.z]:null})()"""%i)
    if not ok: print(i,'放不出來'); continue
    run(300)
    q=js("(()=>{const b=__b,X=Lake.ctx;const p=X.near(b.p.x+(b.n?b.n.x*1.7:1.0),b.p.z+(b.n?b.n.z*1.7:1.2),4);return p&&[p[0],p[1],b.p.x,b.p.y,b.p.z]})()")
    if not q: print(i,ok,'站不到旁邊'); continue
    put(q[0],q[1],q[2],q[4]); js("(()=>{const b=__b,X=Lake.ctx;b.al=0;X.look(Math.atan2(b.p.x-X.x,X.z-b.p.z),Math.atan2(b.p.y-X.elev-1.55,Math.hypot(b.p.x-X.x,b.p.z-X.z)))})()"); run(500)
    js("(()=>{const b=__b,X=Lake.ctx;X.look(Math.atan2(b.p.x-X.x,X.z-b.p.z),Math.atan2(b.p.y-X.elev-1.55,Math.hypot(b.p.x-X.x,b.p.z-X.z)))})()"); run(60); shot('b%d'%i); L.append('b%d'%i)
    print(i,ok[:2],[round(v,1) for v in q],js("[__b.st,+Math.hypot(__b.p.x-Lake.ctx.x,__b.p.z-Lake.ctx.z).toFixed(2)]"),st()['acts'])
print(st()['err']); sheet('sh',5,360,*L)
