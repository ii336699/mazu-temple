from g import *
S={'v':4,'main':27,'shadow':1,'part':{'note':1}}
load('/three-maps/?zone=cloudlake',S); run(2500)
C='LakeStory.catch.dev.'; B='LakeStory.catch.busy.st.'
H=js(C+"holes.map(h=>[h.x,h.z,h.o.n,h.i])"); print([[round(h[0]),round(h[1]),h[2]] for h in H])
h=H[0]; q=js("(()=>{const p=Lake.ctx.near(%g+3.2,%g+2.4,4);return p})()"%(h[0],h[1])); put(q[0],q[1],h[0],h[1]); js("Lake.ctx.look(Lake.ctx.yaw,-.3)"); run(1500); shot('a0')
q=js("(()=>{const p=Lake.ctx.near(%g+1.2,%g+1.0,3);return p})()"%(h[0],h[1])); put(q[0],q[1],h[0],h[1]); run(900); print(st()['acts']); shot('a1')
act('挖挖看'); run(600); shot('a2')
at=js(B+'at()'); 
tap(*at); run(240); shot('a3'); run(300)
for i in range(3): tap(*js(B+'at()')); run(480)
print(js(B+'ph'),js(B+'left()')); run(200); shot('a4')
# 用手指來回撥
at=js(B+'at()'); mdown((at[0]-60,at[1]-20)); 
import math
for k in range(26):
    mmove((at[0]+60*math.sin(k*.9),at[1]-34+60*math.cos(k*.37))); run(40)
    if k==9: shot('a5')
mup(); print(js("LakeStory.catch.busy&&"+B+"ph"),js("LakeStory.catch.busy&&"+B+"left()"))
run(700); shot('a6'); t=until("!!document.getElementById('lkCatch')",6000,100); run(400); shot('a7'); print(t,js("document.querySelector('#lkCatch')?.innerText")); js("document.querySelector('#lkCatch button')?.click()"); run(1500); shot('a8'); print(js(C+'D.dug'),js("LakeStory.catch.counts"),st()['err'],st()['lock'])
sheet('sh',5,360,*['a%d'%i for i in range(9)])
