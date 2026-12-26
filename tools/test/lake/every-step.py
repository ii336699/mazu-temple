# 每一關都從中間重新開：有目標字、有方向、沒有錯誤；第一個能按的按鈕按下去也不會壞
from g import *
import sys
Z=['cloudlake']*28
a,bb=int(sys.argv[1]),int(sys.argv[2])
load('/three-maps/?zone=cloudlake',{'v':4,'main':0}); M=js("LakeStory.MAIN.map(m=>[m.zone,m.k||'',m.name||m.t||''])"); print(len(M))
for i in range(a,bb):
    z=M[i][0]
    P={0:{},1:{},2:{}}.get(i,{'statue':1,'hide':6,'tag':1,'asked':2})
    if i>=10: P={'gate':1,'eve':20000,'note':1}
    if i>=13: P.update({'cup':2,'bell':1,'tab':3,'steleOk':1})
    if i>=15: P.update({'sh':2})
    if i>=20: P.update({'plate':1,'open':1,'stone':'洞','see':3,'tip':1})
    load('/three-maps/?zone=%s'%z,{'v':4,'main':i,'shadow':1 if i>=21 else 0,'part':P}); t=talkall(1800); run(1500); s=st()
    print(i,z,M[i][1],'|',(s['goal'] or '').replace('\n',' ')[:90],'|',s['acts'],'|',(t[0] if t else '-')[:40],'|',js("!!LakeStory.H.brush"),s['err'] or '')
