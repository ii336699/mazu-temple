#!/usr/bin/env python3
"""石頭朋友：一顆被水磨圓、有稜面的石頭，頂上長青苔，小盞用毛筆畫了兩個眼睛。
輸出 stone.webp（方向貼圖，經緯展開）和 stone.json（每個方向的半徑），網頁用這兩個檔把石頭做出來。
用法：python3 stone.py 輸出資料夾"""
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=sys.argv[1]; rng=np.random.default_rng(12)
def dirs(w,h):
    u=(np.arange(w)+.5)/w*2*np.pi-np.pi; v=np.pi/2-(np.arange(h)+.5)/h*np.pi; U,V=np.meshgrid(u,v); return np.stack([np.sin(U)*np.cos(V),np.sin(V),np.cos(U)*np.cos(V)],-1)
G=rng.random((33,33,33))
def noise(p,f):
    q=p*f+7.3; i=np.floor(q).astype(int); t=q-i; t=t*t*(3-2*t); i%=32; r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): r=r+G[(i[...,0]+a)%32,(i[...,1]+b)%32,(i[...,2]+c)%32]*(t[...,0] if a else 1-t[...,0])*(t[...,1] if b else 1-t[...,1])*(t[...,2] if c else 1-t[...,2])
    return r
fbm=lambda p,f:noise(p,f)*.55+noise(p,f*2.1)*.28+noise(p,f*4.3)*.17
N=[(0,.92,.18,.300),(.62,.66,.42,.345),(-.66,.60,.44,.350),(.20,.55,-.82,.315),(0,.16,1,.330),(.86,.10,.52,.372),(-.88,.06,.47,.380),(1,-.10,-.35,.385),(-1,-.05,-.40,.380),(.35,-.05,-1,.335),(-.5,.1,-.95,.335),(0,-1,0,.205),(.7,-.62,.5,.345),(-.7,-.62,.5,.345),(0,-.6,-.9,.33),(.45,.93,-.2,.325),(-.42,.90,-.1,.322)]
def radius(D):
    k=16; acc=0
    for x,y,z,d in N:
        n=np.array([x,y,z]); n=n/np.linalg.norm(n); acc=acc+np.exp(-k*np.minimum(4,d/np.maximum(.05,D@n)/.36))
    r=-np.log(acc)/k*.36; return r*(1+.050*(fbm(D,2.2)-.5)+.022*(noise(D,7.)-.5))
w,h=64,40; u=np.linspace(-np.pi,np.pi,w+1); v=np.linspace(np.pi/2,-np.pi/2,h+1); U,V=np.meshgrid(u,v); D=np.stack([np.sin(U)*np.cos(V),np.sin(V),np.cos(U)*np.cos(V)],-1); R=radius(D)
json.dump(dict(w=w,h=h,r=[round(float(x),4) for x in R.ravel()]),open(OUT+'/stone.json','w'),separators=(',',':'))
W,H=1024,512; D=dirs(W,H); r=radius(D); P=D*r[...,None]
e=np.gradient(r); lap=sum(np.roll(r,s,a) for a in(0,1) for s in(-6,6))/4-r                # 稜線亮、凹處暗
g=fbm(D,3.); f=fbm(D,9.); c=np.zeros((H,W,3)); base=np.array([.60,.615,.60]); cool=np.array([.44,.475,.49]); warm=np.array([.72,.69,.615])
m=np.clip((g-.32)/.4,0,1)[...,None]; c=cool*(1-m)+base*m; m=np.clip((fbm(D+3,2.4)-.52)/.18,0,1)[...,None]; c=c*(1-.55*m)+warm*.55*m
c*=(.86+.30*f)[...,None]; c*=(1+np.clip(-lap*46,-.22,.26))[...,None]
vein=np.abs(fbm(D+9,2.1)-.5); c=c*(1-.24*np.clip(1-vein/.012,0,1))[...,None]
sp=rng.random((H,W)); sp=np.array(Image.fromarray((np.where(sp>.994,255,0)).astype('u1')).filter(ImageFilter.GaussianBlur(.9)))/255.; c=c*(1-1.2*sp)[...,None]; s2=rng.random((H,W)); s2=np.array(Image.fromarray((np.where(s2>.993,255,0)).astype('u1')).filter(ImageFilter.GaussianBlur(.8)))/255.; c=c+(1.0*s2)[...,None]*.5
c*=np.clip(.70+.55*(P[...,1]+.22)/.42,.66,1.06)[...,None]
# 青苔：頭頂和背後，邊緣一撮一撮
mo=np.clip((D[...,1]-.60+.30*(fbm(D+5,5.)-.5)*2+.16*np.clip(-D[...,2],0,1))/.13,0,1); mo*=np.clip((fbm(D+2,11.)-.24)/.22,.0,1); mt=np.clip(fbm(D+1,16.),0,1)[...,None]; mc=np.array([.27,.37,.17])*(1-mt)+np.array([.55,.65,.30])*mt; c=c*(1-mo[...,None])+mc*mo[...,None]
im=Image.fromarray((np.clip(c,0,1)*255).astype('u1'))
# 毛筆眼睛：一筆點下去，往下一頓再收
S=4; ink=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(ink); cx=W*S//2; cy=int(H*S*(.5-.075))
for s,k in((-1,1.0),(1,.92)):
    x0=cx+s*int(W*S*.0585); 
    for i in range(60):
        t=i/59; wd=(13+23*np.sin(np.pi*min(1,t*1.12+.10))**.8)*k*S/4*1.35; y=cy-46*k*S/4*1.3+t*104*k*S/4*1.3; x=x0+s*6*np.sin(t*2.6)*S/4; ln=16*S/4; d.ellipse([x-wd,y-ln,x+wd,y+ln],fill=255)
    d.line([(x0+s*4,cy+62*k*1.3*S/4),(x0+s*9,cy+88*k*1.3*S/4)],fill=255,width=int(8*S/4))
a=np.array(ink.filter(ImageFilter.GaussianBlur(2.2)).resize((W,H),Image.LANCZOS))/255.; yy,xx=np.mgrid[0:H,0:W]; q=np.stack([xx/9.,yy/34.,0*xx],-1); dry=noise(q,1.)*.6+noise(q*2.4,1.)*.4; edge=a*(1-a)*4; a=np.clip(a*1.15-edge*.5*(noise(np.stack([xx/4.,yy/4.,0*xx],-1),1.)>.55),0,1); a*=np.clip(1.25-np.clip((dry-.60)/.07,0,1)*.62*(yy>cy/S-4),0,1)
c=np.array(im)/255.; c=c*(1-a[...,None]*.95)+np.array([.085,.08,.09])*a[...,None]*.95
Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save(OUT+'/stone.webp',quality=90,method=6); print('ok',R.min(),R.max())
