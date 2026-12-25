# 船長的畫：從每個地點看出去的風景 → 裁成 2:1 → 撕成 3×3 片（檔名是亂碼，頁面猜不到）
import json,os,base64,random,hashlib,sys
from playwright.sync_api import sync_playwright
SEED=5; SITES=[(-32,-58),(36,-190),(36,38),(52,-130),(-112,-42),(8,-90),(64,-214),(44,-94),(76,38)]
OUT='/home/claude/desert/public/three-maps/hunt'; os.makedirs(OUT,exist_ok=True)
for f in os.listdir(OUT): os.remove(OUT+'/'+f)
CUT='''([x,z,sd])=>{const v=DES.viewDir(x,z),src=DES.sketch(x,z,v.a,768,576,{seed:sd*97+11}),W=768,H=384,oy=78;const base=document.createElement('canvas');base.width=W;base.height=H;base.getContext('2d').drawImage(src,0,-oy);
let q=sd*7919+3;const rn=()=>(q=(q*48271)%2147483647)/2147483647;const M=12,cw=W/3,ch=H/3,N=22;/* 撕開的邊：每一條線共用，拼起來剛好 */
const line=(amp)=>{const a=[];let y=0;for(let i=0;i<=N;i++){y=y*.55+(rn()-.5)*amp;a.push(y)}return a};const HL={},VL={};for(let r=1;r<3;r++)for(let c=0;c<3;c++)HL[r+'_'+c]=line(13);for(let c=1;c<3;c++)for(let r=0;r<3;r++)VL[c+'_'+r]=line(13);const K={};for(let r=0;r<=3;r++)for(let c=0;c<=3;c++)K[r+'_'+c]=[c>0&&c<3?(rn()-.5)*16:0,r>0&&r<3?(rn()-.5)*12:0];
const P=(r,c)=>{const k=K[r+'_'+c];return [c*cw+k[0],r*ch+k[1]]};const edge=(a,b,l,vert)=>{const o=[];for(let i=0;i<=N;i++){const t=i/N,w=Math.min(1,Math.min(t,1-t)*8),d=l?l[i]*w:0;o.push([a[0]+(b[0]-a[0])*t+(vert?d:0),a[1]+(b[1]-a[1])*t+(vert?0:d)])}return o};
const out=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const pts=[...edge(P(r,c),P(r,c+1),HL[r+'_'+c],false),...edge(P(r,c+1),P(r+1,c+1),VL[(c+1)+'_'+r],true),...edge(P(r+1,c),P(r+1,c+1),HL[(r+1)+'_'+c],false).reverse(),...edge(P(r,c),P(r+1,c),VL[c+'_'+r],true).reverse()];const cv=document.createElement('canvas');cv.width=cw+M*2;cv.height=ch+M*2;const g=cv.getContext('2d');g.translate(M-c*cw,M-r*ch);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.save();g.clip();g.drawImage(base,0,0);g.restore();g.strokeStyle='rgba(255,246,220,.85)';g.lineWidth=2.4;g.stroke();g.strokeStyle='rgba(90,56,28,.35)';g.lineWidth=.8;g.stroke();out.push(cv.toDataURL('image/webp',.72))}return {a:v.a,out,full:base.toDataURL('image/jpeg',.85)}}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'])
    pg=b.new_page(viewport={"width":320,"height":240}); pg.set_default_timeout(400000); E=[]; pg.on('pageerror',lambda e:E.append(str(e)[:400]))
    pg.goto('http://127.0.0.1:8940/three-maps/?zone=desert'); pg.wait_for_function("window.DES&&BD.zone==='desert'")
    lm=pg.evaluate("async s=>{DES.world=async()=>({seed:s,wreck:false});await Lake.ctx.enter('desert');await new Promise(r=>setTimeout(r,1500));return Lake.ctx.zone.landmarks.filter(o=>o.spot).map(o=>[o.spot,+o.x.toFixed(1),+o.z.toFixed(1)])}",SEED)
    res=[];tot=0
    for i,(x,z) in enumerate(SITES):
        r=pg.evaluate(CUT,[x,z,i+1]); names=[]
        for d in r['out']:
            raw=base64.b64decode(d.split(',')[1]); n=os.urandom(6).hex(); open(f'{OUT}/{n}.webp','wb').write(raw); names.append(n); tot+=len(raw)
        open(f'/tmp/des/F{i}.jpg','wb').write(base64.b64decode(r['full'].split(',')[1])); res.append(dict(at=[x,z],a=round(r['a'],3),img=names)); print(i,x,z,flush=True)
    json.dump(dict(seed=SEED,lm=lm,sites=res),open('/tmp/des/cut.json','w')); print('KB',tot//1024,E); b.close()
