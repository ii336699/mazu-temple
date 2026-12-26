# 大任務玩到一半按「先離開」：不會卡住，按「繼續」可以接著玩
from g import *
import sys
exec(open('c32.py',encoding='utf-8').read().split("for sid in")[0].split("import sys")[1])
Z={5:'qianli',25:'zhulin',26:'zhulin'}
for i in [int(x) for x in sys.argv[1:]]:
    P={0:{},1:{}}.get(i,{'statue':1,'hide':6,'tag':1,'asked':2})
    if i>=10: P={'gate':1,'eve':20000,'note':1}
    if i>=13: P.update({'cup':2,'bell':1,'tab':3,'steleOk':1})
    if i>=15: P.update({'sh':2})
    if i>=20: P.update({'plate':1,'open':1,'stone':'洞','see':3,'tip':1})
    load('/three-maps/?zone=%s'%Z.get(i,'cloudlake'),{'v':4,'main':i,'shadow':1 if i>=21 else 0,'part':P}); ok=tobrush(34)
    if not ok: print(i,'沒有進到小遊戲',(st()['goal'] or '').replace('\n',' ')[:80],st()['acts'],js("LakeStory.S.part")); continue
    run(900); js("(()=>{const b=document.querySelector('#lkBrush .how .go');b&&b.click()})()"); run(1200); h=hint()[0]
    r=js("(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='先離開'&&b.offsetParent);if(b){b.click();return 1}return 0})()"); run(2800); t=talkall(900); run(800); s=st(); ok2=js("[!!LakeStory.H.brush,!!LakeStory.H.lock,!!LakeStory.busy,document.getElementById('lkTalk').hidden,document.body.className]")
    p0=s['at']; w=walk([p0[0]+2,p0[1]+1.5],1.2,6,9000); s2=st(); lab=[a for a in s2['acts'] if '繼續' in a]
    if lab: press(lab[0]); run(1500)
    again=tobrush(34); print(i,'|',h,'| 離開鈕',r,'| 之後',ok2,'走路',p0,'→',s2['at'],'按鈕',s2['acts'],'| 接著玩',again,js("LakeStory.S.main"),st()['err'] or '')
