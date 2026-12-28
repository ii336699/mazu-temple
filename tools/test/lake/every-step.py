# 每一關都從中間重新開：有目標字、有方向、沒有錯誤；第一個能按的按鈕按下去也不會壞
from g import *
import sys
a,bb=int(sys.argv[1]),int(sys.argv[2])
load('/three-maps/?zone=cloudlake',{'v':5,'main':0}); M=js("LakeStory.MAIN.map(m=>[m.zone,m.k||'',m.name||m.t||''])"); print(len(M))
for i in range(a,bb):
    z=M[i][0]
    P={0:{},1:{},2:{}}.get(i,{'statue':1,'hide':6,'tag':1,'asked':2})
    k=lambda n: next(j for j,m in enumerate(M) if m[1]==n)
    if i>=k('dawn'): P={'gate':1,'eve':20000,'note':1}
    if i>=k('wheels'): P.update({'cup':2,'bell':1,'tab':3,'steleOk':1})
    if i>=k('plates'): P.update({'sh':5})
    if i>=k('top'): P.update({'plate':1,'open':1,'stone':'洞','see':3,'tip':1})
    load('/three-maps/?zone=%s'%z,{'v':5,'main':i,'shadow':1 if i>M.index(next(m for m in M if m[1]=='stroke')) else 0,'part':P}); t=talkall(1800); run(1500); s=st()
    print(i,z,M[i][1],'|',(s['goal'] or '').replace('\n',' ')[:90],'|',s['acts'],'|',(t[0] if t else '-')[:40],'|',js("!!LakeStory.H.brush"),s['err'] or '')
