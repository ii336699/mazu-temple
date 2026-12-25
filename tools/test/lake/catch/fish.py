from g import *
S={'v':4,'main':27,'shadow':1,'part':{'note':1}}
load('/three-maps/?zone=cloudlake',S); run(2500)
C='LakeStory.catch.dev.'; B='LakeStory.catch.busy.st.'
put(-1.8,30.6,-2,18); run(5000); act('釣魚'); run(900)
print(js(C+"shoal.map(s=>[s.f.n,+s.x.toFixed(1),+s.z.toFixed(1),s.st,+s.o.toFixed(2)])")); shot('a0')
def bot(mx=60000):  # 照人的玩法收線：白線低於中間就按、高於中間就放
    t=0
    while t<mx:
        r=js("(()=>{const b=LakeStory.catch.busy;if(!b||!b.st)return null;const s=b.st;if(s.ph!=='fight')return s.ph;s.tn<s.gc?s.down():s.up();return 'fight'})()")
        if r!='fight': return r,t
        run(90); t+=90
    return 'x',t
# 對準一個影子丟
s=js("(()=>{const c=LakeStory.catch.dev.shoal.filter(s=>s.st==='swim'&&!s.big);const X=Lake.ctx;let b=null,m=99;for(const s of c){const d=Math.hypot(s.x-X.x,s.z-X.z);if(d>3.4&&d<11&&d<m){m=d;b=s}}if(!b)return null;X.look(Math.atan2(b.x-X.x,X.z-b.z)+.12,-.16);return [b.f.n,m]})()"); print('對準',s)
js(B+'down()'); run(int(1400*max(0.02,min(1,((s[1] if s else 6)-3-.4)/9)))); js(B+'up()'); run(1600); print(js(B+'ph'),js("document.querySelector('#lkFish p').textContent")); shot('a1')
t=until(B+"ph==='nib'",30000,150); shot('a2'); t2=until(B+"ph==='bite'",9000,50); js(B+'down()'); run(1200); shot('a3'); r=bot(); print('收線',t,t2,r,js(B+'f.n'))
run(500); shot('a4'); run(700); shot('a5'); t=until("!!document.getElementById('lkCatch')",5000,100); run(500); shot('a6'); print(js("document.querySelector('#lkCatch').innerText"))
js("document.querySelector('#lkCatch button').click()"); run(900); shot('a7'); print(js(B+'ph'),js("localStorage.getItem('yunhu.dex')"),st()['err'])
sheet('sh',4,450,*['a%d'%i for i in range(8)])
