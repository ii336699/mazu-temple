# 指定位置和看的方向：pv2.py 地圖 "x,z,tx,tz;x,z,tx,tz;…" [寬]
import sys
from g import *
z=sys.argv[1]; A=[tuple(float(v) for v in p.split(',')) for p in sys.argv[2].split(';')]; w=int(sys.argv[3]) if len(sys.argv)>3 else 300; S={'v':4,'main':27,'shadow':1,'part':{'note':1}}
load('/three-maps/?zone='+z,S); run(1500)
for i,p in enumerate(A):
    put(*p); run(700); shot('q%d'%i); run(20); shot('q%d'%i); run(20); shot('q%d'%i)
sheet('sh',int(1800/w),w,*['q%d'%i for i in range(len(A))])
