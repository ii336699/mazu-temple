from cam import *
P={'gate':1,'eve':20000,'note':1,'cup':2,'bell':1,'tab':3,'steleOk':1,'sh':2,'plate':1,'open':1,'stone':'洞','see':3,'tip':1}
def go(tg,tag):
    load('/three-maps/?zone=cloudlake',{'v':4,'main':21,'shadow':1,'part':dict(P,tg=tg)})
    js("Lake.ctx.put(-1.2,35.6,0,30)"); run(1200); t=0
    while t<60000:
        if js("!document.getElementById('lkTalk').hidden"): js("document.getElementById('lkTalk').click()"); run(120); js("document.getElementById('lkTalk').click()"); run(300); t+=420; continue
        g=js("LakeStory.H.goalText||''")
        if '踩' in g or '樹蔭' in g: break
        js("(()=>{const g=LakeStory.H.goal,q=typeof g==='function'?g():g,X=Lake.ctx;if(q){const p=X.near(q[0]+1.3,q[1]+.8,6);if(p)X.put(p[0],p[1],q[0],q[1])}})()"); run(400); t+=400
    print(tg,js("LakeStory.H.goalText"),js("JSON.stringify(LakeStory.sunShade())"))
    for i in range(4):
        js("(()=>{const X=Lake.ctx,k=LakeStory.cast.byName('小盞');const p=X.near(k.x-1.4,k.z-3.2,2);if(p&&%d!==1)X.put(p[0],p[1],k.x,k.z)})()"%tg); run(1500 if i else 600); shot('%s%d'%(tag,i)); print(js("[LakeStory.H.goalText,Lake.ctx.pitch.toFixed(2)]"))
go(0,'tga'); go(1,'tgb'); go(2,'tgc')
