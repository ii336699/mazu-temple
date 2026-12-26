# 改之前、改之後
from g import *
import g as G_
exec(open('c32.py',encoding='utf-8').read().split("for sid in")[0].split("import sys")[1])
P={'gate':1,'eve':20000,'note':1,'cup':2,'bell':1,'tab':3,'steleOk':1}
def go_(base,tag):
    load(base+'/three-maps/?zone=cloudlake',{'v':4,'main':13,'shadow':0,'part':P}); js("window.YunhuWild&&(YunhuWild.tod=.12)"); tobrush(30); js("(()=>{const b=document.querySelector('#lkBrush .how .go');b&&b.click()})()")
    for i in range(8): run(400)
    shot(tag+'1')
    load(base+'/three-maps/?zone=cloudlake',{'v':4,'main':27,'shadow':1,'part':{'note':1}}); js("window.YunhuWild&&(YunhuWild.tod=.45)"); talkall(900); js("Lake.ctx.put(-24.5,59.5,-24.5,66)")
    for i in range(6): run(400)
    shot(tag+'2')
    load(base+'/three-maps/?zone=cloudlake',{'v':4,'main':1,'part':{'st':0}}); t=0
    while t<60000 and not js("!!LakeStory.H.brush"):
        if talking(500) is not None: talkall(700)
        else:
            q=js("(()=>{const g=LakeStory.H.goal;const q=typeof g==='function'?g():g;return q&&[q[0],q[1]]})()")
            if q: js("(()=>{const X=Lake.ctx,p=X.near(%g,%g,6);if(p)X.put(p[0],p[1],%g,%g)})()"%(q[0]+1.4,q[1]+1,q[0],q[1]))
            run(800); t+=800
            a=st()['acts']
            if a and '聊' not in a[0]: press(a[0]); run(800)
    for i in range(26):
        run(200)
        if '木頭人' in (st()['msg'] or '') or '一' in (st()['msg'] or '')[:8]: break
    run(200); shot(tag+'3')
import sys
go_('http://127.0.0.1:8785','o'); go_('http://127.0.0.1:8780','p')
sheet('sh',6,390,'o1','p1','o2','p2','o3','p3')
