# 晚上看每一個戶外的小遊戲
from g import *
import sys
exec(open('c32.py',encoding='utf-8').read().split("for sid in")[0].split("import sys")[1])
def night(): js("YunhuWild.tod=.12"); run(200)
def dark():
    js("YunhuWild.tod=.12")
    for i in range(5): run(400)
names=[]
for a in sys.argv[1:]:
    if a.startswith('cl_'):
        load('/three-maps/?zone=cloudlake',S); js("YunhuWild.tod=.12"); bookbtn('[data-side=%s]'%a); run(2600); act('說話'); ok=tobrush()
    else:
        i=int(a); P={'gate':1,'eve':20000,'note':1}
        if i>=13: P.update({'cup':2,'bell':1,'tab':3,'steleOk':1})
        if i>=15: P.update({'sh':2})
        if i>=16: P.update({'plate':1,'open':1,'stone':'洞','see':3,'tip':1})
        load('/three-maps/?zone=cloudlake',{'v':4,'main':i,'shadow':1 if i>=21 else 0,'part':P}); js("YunhuWild.tod=.12"); ok=tobrush(30)
    js("(()=>{const b=document.querySelector('#lkBrush .how .go');b&&b.click()})()"); dark(); n='m'+a; shot(n); names.append(n); print(a,ok,js("[YunhuWild.clock.phase,YunhuWild.clock.held]"),hint()[0],st()['goal'].replace('\n',' ')[:50] if st()['goal'] else '',st()['err'] or '')
sheet("sh",3,800,*names)
