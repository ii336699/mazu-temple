# 小任務玩到一半按「先離開」：不會卡住，可以再玩
from g import *
import sys
S={'v':4,'main':27,'shadow':1,'part':{'note':1}}
def tobrush(mx=26):
    for _ in range(mx):
        if js("!!LakeStory.H.brush"): return True
        if talking(700) is not None: talkall(900); continue
        s=st(); A=[a for a in s['acts'] if '說話' not in a and '聊' not in a and a not in('釣魚','抓','挖挖看')]
        if A: press(A[0]); run(1500); continue
        g=js("(()=>{const Q=LakeStory,p=Q.points.filter(p=>p.at&&p.run!=null&&p.r>0)[0];let q=p&&(typeof p.at==='function'?p.at():p.at);if(!q&&Q.H.goal)q=typeof Q.H.goal==='function'?Q.H.goal():Q.H.goal;if(!q&&Q.H.scent)q=Q.H.scent;return q&&q[0]!=null?[q[0],q[1]]:null})()")
        if g: js("(()=>{const X=Lake.ctx,p=X.near(%g,%g,6);if(p)X.put(p[0],p[1],%g,%g)})()"%(g[0]+.9,g[1],g[0],g[1]))
        run(900)
    return js("!!LakeStory.H.brush")
for sid in sys.argv[1:]:
    load('/three-maps/?zone=cloudlake',S); bookbtn('[data-side=%s]'%sid); run(2600); act('說話'); ok=tobrush()
    if not ok: print(sid,'沒有進到小遊戲',st()['goal'],st()['acts'],js("LakeStory.S.part")); continue
    run(1200); js("(()=>{const b=document.querySelector('#lkBrush .how .go');b&&b.click()})()"); run(1500); h=hint()[0]
    r=js("(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='先離開'&&b.offsetParent);if(b){b.click();return 1}return 0})()"); run(2600); t=talkall(900); run(800); s=st()
    p0=s['at']; js("LakeStory.H.lock"); w=walk([p0[0]+2,p0[1]+1.5],1.2,6,9000); s2=st()
    ok2=js("[!!LakeStory.H.brush,!!LakeStory.H.lock,!!LakeStory.busy,document.getElementById('lkTalk').hidden,document.body.className]")
    # 再玩一次
    bookbtn('[data-side=%s]'%sid); run(2400); a=act('說話',5000); again=tobrush()
    print(sid,'|',h,'| 有離開鈕',r,'| 之後',ok2,'走路',p0,'→',s2['at'],'| 再玩',a,again,s2['err'] or '')
