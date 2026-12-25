from g import *
S={'v':4,'main':27,'shadow':1,'part':{'note':1}}
c({'size':[800,390]}); load('/three-maps/?zone=cloudlake',S); run(2500)
C='LakeStory.catch.dev.'; B='LakeStory.catch.busy.st.'
print(js('LakeStory.catch.guest()')); put(28,-52,24,-47); run(4000); print(js(C+"shoal.map(s=>[s.f.n,+s.x.toFixed(1),+s.z.toFixed(1),s.big||0,+s.o.toFixed(2)])"),st()['acts'],js("document.querySelector('#lkMsg').textContent")); shot('a0')
q=js("(()=>{const X=Lake.ctx;let b=null,m=99;for(let x=20;x<40;x+=1)for(let z=-54;z<-34;z+=1)if(X.walk(x,z)){const d=Math.hypot(x-22,z+42);if(d<m){m=d;b=[x,z]}}return [b,m]})()"); print('最近的岸',q)
put(28,-52,24,-47); run(1500); act('釣魚'); run(700)
def aim(): return js("(()=>{const s=LakeStory.catch.dev.shoal.find(s=>s.big),X=Lake.ctx;if(!s)return null;const d=Math.hypot(s.x-X.x,s.z-X.z);X.look(Math.atan2(s.x-X.x,X.z-s.z)+.10,-.16);return [s.f.n,d,s.st]})()")
def bot(mx=90000):
    t=0
    while t<mx:
        r=js("(()=>{const b=LakeStory.catch.busy;if(!b||!b.st)return null;const s=b.st;if(s.ph!=='fight')return s.ph;s.tn<s.gc?s.down():s.up();return 'fight'})()")
        if r!='fight': return r,t
        run(90); t+=90
        if t==2700: shot('a3')
    return 'x',t
for k in range(4):
    s=aim(); print('大影子',s)
    if not s: run(3000); continue
    if s[1]>12.5: run(2500); continue
    js(B+'down()'); run(int(1400*max(.02,min(1,(s[1]-3-1.0)/9)))); js(B+'up()'); run(1500); print(js("document.querySelector('#lkFish p')?.textContent")); shot('a1')
    if js(B+'ph')!='wait' and js(B+'ph')!='nib': run(2500); continue
    if until(B+"ph==='nib'||"+B+"ph==='ready'",30000,150) is None or js(B+'ph')=='ready': continue
    print('上來的是',js(B+'f.n')); shot('a2'); until(B+"ph==='bite'",12000,50); js(B+'down()'); run(100); print(bot()); 
    if js("LakeStory.catch.busy&&"+B+"ph")=='land':
        run(900); shot('a4'); until("!!document.getElementById('lkCatch')",5000,100); run(500); shot('a5'); print(js("document.querySelector('#lkCatch').innerText").replace('\n',' / ')); js("document.querySelector('#lkCatch button').click()"); run(600); break
    run(2200)
js("document.querySelector('#lkFish .out')?.click()"); run(500); print(st()['lock'],st()['err'])
for w in ('老漁翁','菊花仙','行腳僧'): print(js("LakeStory.catch.news('%s')"%w))
js("[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='任務簿').click()"); run(400); js("[...document.querySelectorAll('#lkBook h4')].find(h=>h.textContent==='蒐集')?.scrollIntoView()"); shot('a6')
c({'size':[390,844]})
sheet('sh',2,800,*['a%d'%i for i in range(7) if __import__('os').path.exists('/tmp/lk/s/a%d.jpg'%i)])
