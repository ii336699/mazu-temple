# 沉船可能埋在哪裡：從頁面讀沙丘的高度，算出每個地點要挖掉多少沙（cap），再把「站在船上看出去的風景」撕成九片。
# 用法：先在 public 開靜態伺服器（python3 -m http.server 8940 --directory public），再跑 python3 tools/desert/bake-sites.py
# 地點和沙丘形狀寫在 public/three-maps/des/pit.js 的 D.HUNT、D.DUNES；線索的文字寫在 tools/desert/clues.json（照地點順序，一個地點五句）。
import json,os,base64,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT=ROOT+'/public/three-maps/hunt'; CL=json.load(open(ROOT+'/tools/desert/clues.json',encoding='utf8'))
PORT=os.environ.get('PORT','8940'); TMP=os.environ.get('OUTDIR','/tmp/des'); os.makedirs(TMP,exist_ok=True)
CAP='''i=>{const D=DES,P=D.PIT,z=Lake.ctx.zone,[sx,sz,g]=D.DUNES[i],k=g-P.keel;let s='',sum=0,mx=0;for(let b=0;b<P.nz;b++)for(let a=0;a<P.nx;a++){const x=a+P.x0,q=b+P.z0,c=D.capAt(x,q,z.base(sx+x,sz+q)-k);sum+=c;mx=Math.max(mx,c);s+=String.fromCharCode(Math.min(255,Math.round(c/P.unit)))}return {cap:btoa(s),sum:Math.round(sum),mx:+mx.toFixed(2)}}'''
CUT='''([x,z,sd])=>{const v=DES.viewDir(x,z),src=DES.sketch(x,z,v.a,768,576,{seed:sd*97+11}),W=768,H=384,oy=78;const base=document.createElement('canvas');base.width=W;base.height=H;base.getContext('2d').drawImage(src,0,-oy);
let q=sd*7919+3;const rn=()=>(q=(q*48271)%2147483647)/2147483647;const M=12,cw=W/3,ch=H/3,N=22;/* 撕開的邊：每一條線共用，拼起來剛好 */
const line=(amp)=>{const a=[];let y=0;for(let i=0;i<=N;i++){y=y*.55+(rn()-.5)*amp;a.push(y)}return a};const HL={},VL={};for(let r=1;r<3;r++)for(let c=0;c<3;c++)HL[r+'_'+c]=line(13);for(let c=1;c<3;c++)for(let r=0;r<3;r++)VL[c+'_'+r]=line(13);const K={};for(let r=0;r<=3;r++)for(let c=0;c<=3;c++)K[r+'_'+c]=[c>0&&c<3?(rn()-.5)*16:0,r>0&&r<3?(rn()-.5)*12:0];
const P=(r,c)=>{const k=K[r+'_'+c];return [c*cw+k[0],r*ch+k[1]]};const edge=(a,b,l,vert)=>{const o=[];for(let i=0;i<=N;i++){const t=i/N,w=Math.min(1,Math.min(t,1-t)*8),d=l?l[i]*w:0;o.push([a[0]+(b[0]-a[0])*t+(vert?d:0),a[1]+(b[1]-a[1])*t+(vert?0:d)])}return o};
const out=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const pts=[...edge(P(r,c),P(r,c+1),HL[r+'_'+c],false),...edge(P(r,c+1),P(r+1,c+1),VL[(c+1)+'_'+r],true),...edge(P(r+1,c),P(r+1,c+1),HL[(r+1)+'_'+c],false).reverse(),...edge(P(r,c),P(r+1,c),VL[c+'_'+r],true).reverse()];const cv=document.createElement('canvas');cv.width=cw+M*2;cv.height=ch+M*2;const g=cv.getContext('2d');g.translate(M-c*cw,M-r*ch);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.save();g.clip();g.drawImage(base,0,0);g.restore();g.strokeStyle='rgba(255,246,220,.85)';g.lineWidth=2.4;g.stroke();g.strokeStyle='rgba(90,56,28,.35)';g.lineWidth=.8;g.stroke();out.push(cv.toDataURL('image/webp',.72))}return {a:v.a,out,full:base.toDataURL('image/jpeg',.85)}}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'])
    pg=b.new_page(viewport={"width":320,"height":240}); pg.set_default_timeout(400000); E=[]; pg.on('pageerror',lambda e:E.append(str(e)[:400]))
    pg.goto(f'http://127.0.0.1:{PORT}/three-maps/?zone=desert'); pg.wait_for_function("window.DES&&BD.zone==='desert'")
    seed,dunes,lm=pg.evaluate("async()=>{const D=DES;D.world=async()=>({seed:D.HUNT,wreck:false,swells:D.swells});await Lake.ctx.enter('desert');await new Promise(r=>setTimeout(r,2500));return [D.HUNT,D.DUNES,Lake.ctx.zone.landmarks.filter(o=>o.spot).map(o=>[o.spot,+o.x.toFixed(1),+o.z.toFixed(1)])]}")
    assert len(CL)==len(dunes),'線索的地點數跟沙丘不一樣'; pics='--no-pics' not in sys.argv; old=[]
    if not pics: old=json.load(open(TMP+'/pics.json'))
    else:
        os.makedirs(OUT,exist_ok=True)
        for f in os.listdir(OUT): os.remove(OUT+'/'+f)
    S=[];P=[];tot=0
    for i,(x,z,g) in enumerate(dunes):
        c=pg.evaluate(CAP,i); at=[x+8,z+.5]
        if pics:
            r=pg.evaluate(CUT,[at[0],at[1],i+1]); names=[]
            for d in r['out']:
                raw=base64.b64decode(d.split(',')[1]); n=os.urandom(6).hex(); open(f'{OUT}/{n}.webp','wb').write(raw); names.append(n); tot+=len(raw)
            open(f'{TMP}/F{i}.jpg','wb').write(base64.b64decode(r['full'].split(',')[1]))
        else: names=old[i]
        P.append(names); S.append(dict(ship=[x,z],at=at,img=names,clues=CL[i],cap=c['cap'])); print(i,x,z,'要挖',c['sum'],'立方公尺，最深',c['mx'],flush=True)
    json.dump(P,open(TMP+'/pics.json','w'))
    with open(ROOT+'/src/desert-sites.js','w',encoding='utf8') as f:
        f.write('// 沉船可能埋在哪裡。只有伺服器知道這一次是哪一個；頁面只拿得到已經挖到的那幾片畫。\n// 這個檔案是 tools/desert/bake-sites.py 產生的，不要用手改：地點和沙丘在 public/three-maps/des/pit.js，線索在 tools/desert/clues.json。\n// at 是敲得到的地方（船艙屋頂），ship 是船的原點，cap 是每一格要挖掉多少沙（一公尺一格，一個單位 0.055 公尺）。\n')
        f.write(f'export const HUNT_SEED = {seed};\nexport const LM = '+json.dumps({k:[a,b] for k,a,b in lm if k in('falcon','gate','oasis','sundial','pyramid','tomb','orrery','scarab','bazaar','pylons','sphinx','light','quarry','colossi','avenue','fallen','village','kiosk')})+';\nexport const SITES = [\n')
        for s in S: f.write('  '+json.dumps(s,ensure_ascii=False)+',\n')
        f.write('];\n')
    print('KB',tot//1024,E); b.close()
