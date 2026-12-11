# Cute trailer compositor: trims the rendered clips, adds bouncy captions, emoji stickers, sparkles/hearts/snow/confetti,
# heart / star / flash transitions, the title and the end card. Output: one 1920x1080 30fps H.264 file, no sound.
import subprocess, math, random, os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS=1920,1080,30
O='/home/claude/work/vid/out/'
EMO='/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
def cjk(sz,black=True):
  path='/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'%('Black' if black else 'Bold')
  for i in range(10):
    try:
      f=ImageFont.truetype(path,sz,index=i)
      if 'TC' in f.getname()[0]: return f
    except Exception: break
  return ImageFont.truetype(path,sz)
_emo={}
def emoji(ch,size):
  k=(ch,size)
  if k in _emo: return _emo[k]
  f=ImageFont.truetype(EMO,109,layout_engine=ImageFont.Layout.BASIC)
  im=Image.new('RGBA',(160,160),(0,0,0,0)); ImageDraw.Draw(im).text((8,8),ch,font=f,embedded_color=True)
  bb=im.getbbox() or (0,0,1,1); im=im.crop(bb).resize((size,int(size*(bb[3]-bb[1])/max(1,bb[2]-bb[0]))),Image.LANCZOS)
  _emo[k]=im; return im
# ---------- little sprites ----------
def star_sprite(r,col):
  s=int(r*2+4); im=Image.new('RGBA',(s,s),(0,0,0,0)); d=ImageDraw.Draw(im); c=s/2
  pts=[]
  for i in range(8):
    a=i*math.pi/4; rr=r if i%2==0 else r*.28; pts.append((c+rr*math.sin(a),c-rr*math.cos(a)))
  d.polygon(pts,fill=col); g=im.filter(ImageFilter.GaussianBlur(r*.25)); return Image.alpha_composite(g,im)
def heart_sprite(r,col):
  s=int(r*2.4); im=Image.new('RGBA',(s,s),(0,0,0,0)); d=ImageDraw.Draw(im)
  pts=[]
  for i in range(60):
    t=i/60*2*math.pi; x=16*math.sin(t)**3; y=13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)
    pts.append((s/2+x*r/17,s/2-y*r/17))
  d.polygon(pts,fill=col); d.ellipse((s/2-r*.55,s/2-r*.55,s/2-r*.2,s/2-r*.2),fill=(255,255,255,140)); return im
def flake_sprite(r):
  s=int(r*2+4); im=Image.new('RGBA',(s,s),(0,0,0,0)); d=ImageDraw.Draw(im); d.ellipse((2,2,s-2,s-2),fill=(255,255,255,210)); return im.filter(ImageFilter.GaussianBlur(r*.3))
STARS=[star_sprite(r,c) for r in (10,16,24) for c in ((255,255,255,255),(255,236,140,255),(255,190,230,255))]
HEARTS=[heart_sprite(r,c) for r in (14,20,28) for c in ((255,105,150,235),(255,150,190,235),(255,80,110,235))]
FLAKES=[flake_sprite(r) for r in (3,5,7)]
CONF=[(255,99,132),(255,205,86),(75,192,192),(54,162,235),(153,102,255),(255,159,64),(255,120,200)]
def paste(img,sp,x,y,alpha=1.0,scale=1.0,rot=0):
  if scale!=1.0: sp=sp.resize((max(1,int(sp.width*scale)),max(1,int(sp.height*scale))),Image.BILINEAR)
  if rot: sp=sp.rotate(rot,expand=True,resample=Image.BILINEAR)
  if alpha<1: a=sp.split()[3].point(lambda v:int(v*alpha)); sp=sp.copy(); sp.putalpha(a)
  img.alpha_composite(sp,(int(x-sp.width/2),int(y-sp.height/2))) if 0<=int(x-sp.width/2) and 0<=int(y-sp.height/2) and int(x+sp.width/2)<W and int(y+sp.height/2)<H else _paste_clip(img,sp,int(x-sp.width/2),int(y-sp.height/2))
def _paste_clip(img,sp,x,y):
  x0,y0=max(0,x),max(0,y); x1,y1=min(W,x+sp.width),min(H,y+sp.height)
  if x1<=x0 or y1<=y0: return
  img.alpha_composite(sp.crop((x0-x,y0-y,x1-x,y1-y)),(x0,y0))
# ---------- particles ----------
class Particles:
  def __init__(s,kind,seed=1,n=None):
    s.kind=kind; R=random.Random(seed); s.R=R
    n=n or {'sparkle':42,'hearts':26,'snow':70,'confetti':90,'twinkle':55,'bubbles':22,'butterfly':6,'coins':16}[kind]
    s.p=[dict(x=R.uniform(0,W),y=R.uniform(0,H),v=R.uniform(.6,1.4),ph=R.uniform(0,6.3),k=R.randrange(9),sz=R.uniform(.9,1.7),rot=R.uniform(0,360)) for _ in range(n)]
  def draw(s,img,f):
    t=f/FPS
    for q in s.p:
      if s.kind in('sparkle','twinkle'):
        a=max(0,math.sin(t*4*q['v']+q['ph']));
        if a>.05: paste(img,STARS[q['k']%len(STARS)],q['x'],q['y'],alpha=a,scale=q['sz']*(.6+.6*a),rot=t*40*q['v'])
      elif s.kind=='hearts':
        y=(q['y']-t*120*q['v'])%(H+120)-60; x=q['x']+30*math.sin(t*2+q['ph'])
        paste(img,HEARTS[q['k']%len(HEARTS)],x,y,alpha=.9,scale=q['sz'],rot=10*math.sin(t*3+q['ph']))
      elif s.kind=='snow':
        y=(q['y']+t*90*q['v'])%(H+20); x=(q['x']+20*math.sin(t+q['ph']))%W
        paste(img,FLAKES[q['k']%3],x,y,alpha=.85)
      elif s.kind=='confetti':
        y=(q['y']-H*.6+t*260*q['v'])%(H+40)-20; x=(q['x']+40*math.sin(t*2+q['ph']))%W
        d=ImageDraw.Draw(img); c=CONF[q['k']%len(CONF)]; w=14*q['sz']; h=7*q['sz']*abs(math.sin(t*5+q['ph']))+2
        a=math.radians(q['rot']+t*200*q['v']); dx,dy=math.cos(a),math.sin(a)
        pts=[(x+dx*w-dy*h,y+dy*w+dx*h),(x-dx*w-dy*h,y-dy*w+dx*h),(x-dx*w+dy*h,y-dy*w-dx*h),(x+dx*w+dy*h,y+dy*w-dx*h)]; d.polygon(pts,fill=c+(255,))
      elif s.kind=='bubbles':
        y=(q['y']-t*80*q['v'])%(H+60); x=q['x']+15*math.sin(t*2+q['ph']); r=10*q['sz']+6
        d=ImageDraw.Draw(img); d.ellipse((x-r,y-r,x+r,y+r),outline=(255,255,255,200),width=3); d.ellipse((x-r*.5,y-r*.6,x-r*.1,y-r*.2),fill=(255,255,255,200))
      elif s.kind=='butterfly':
        x=(q['x']+t*160*q['v'])%(W+200)-100; y=q['y']*.7+60*math.sin(t*2.2+q['ph'])
        paste(img,emoji('🦋',70),x,y,scale=q['sz']*(.85+.15*abs(math.sin(t*14+q['ph']))),rot=15*math.sin(t*3+q['ph']))
      elif s.kind=='coins':
        y=(q['y']+t*200*q['v'])%(H+80)-40; x=q['x']
        paste(img,emoji('🪙',56),x,y,scale=q['sz'],rot=t*120*q['v'])
def burst(img,cx,cy,f,n=14,seed=3,col=None):  # a pop of stars flying outward, f = frames since the pop
  if f<0 or f>14: return
  R=random.Random(seed); k=f/14.0
  for i in range(n):
    a=i/n*2*math.pi+R.uniform(-.2,.2); d=40+260*(1-(1-k)**2)*R.uniform(.7,1.1)
    paste(img,STARS[R.randrange(len(STARS))],cx+d*math.cos(a),cy+d*math.sin(a),alpha=1-k,scale=1.2*(1-k*.5),rot=f*20)
  if f<6:
    d=ImageDraw.Draw(img); r=40+f*30; d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=(255,255,255,int(220*(1-f/6))),width=10)
# ---------- captions ----------
def ease_back(t):  # overshoot pop
  c1=1.9; c3=c1+1; return 1+c3*(t-1)**3+c1*(t-1)**2
_cap={}
def caption_img(text,sub,emo,col):
  k=(text,sub,emo,col)
  if k in _cap: return _cap[k]
  f1=cjk(76); f2=cjk(40,black=False); d0=ImageDraw.Draw(Image.new('RGBA',(10,10)))
  b1=d0.textbbox((0,0),text,font=f1,stroke_width=0); w1=b1[2]-b1[0]; h1=b1[3]-b1[1]
  w2=h2=0
  if sub: b2=d0.textbbox((0,0),sub,font=f2); w2=b2[2]-b2[0]; h2=b2[3]-b2[1]
  ew=120 if emo else 0; pw=max(w1,w2)+ew+110; ph=h1+(h2+28 if sub else 0)+86
  im=Image.new('RGBA',(pw+40,ph+40),(0,0,0,0)); d=ImageDraw.Draw(im)
  sh=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((24,30,pw+24,ph+30),radius=ph//2,fill=(90,30,60,110)); sh=sh.filter(ImageFilter.GaussianBlur(10)); im.alpha_composite(sh)
  d.rounded_rectangle((16,16,pw+16,ph+16),radius=ph//2,fill=(255,252,246,250),outline=col,width=9)
  for i,(x,y) in enumerate([(pw-30,26),(pw-8,52),(44,ph+2)]): paste(im,STARS[[1,4,7][i]],x,y,scale=.8)
  x0=16+46+ew; y0=16+38
  d.text((x0,y0-b1[1]),text,font=f1,fill=(92,44,36),stroke_width=3,stroke_fill=(255,255,255))
  if sub: d.text((x0+2,y0+h1+22-b2[1]),sub,font=f2,fill=col[:3])
  if emo: e=emoji(emo,104); im.alpha_composite(e,(16+30,int(16+ph/2-e.height/2)))
  _cap[k]=im; return im
def draw_caption(img,f,n,text,sub='',emo='',col=(255,120,170),pos='bl'):
  if f<0 or f>=n: return
  t_in=min(1,f/9.0); t_out=max(0,(f-(n-6))/6.0)
  s=ease_back(t_in)*(1-t_out**2);
  if s<=0.02: return
  c=caption_img(text,sub,emo,col); bob=6*math.sin(f/FPS*5)
  sp=c.resize((max(1,int(c.width*s)),max(1,int(c.height*s))),Image.BILINEAR).rotate(-2.5,expand=True,resample=Image.BILINEAR)
  if pos=='bl': cx,cy=90+c.width/2,H-80-c.height/2+bob
  else: cx,cy=W-90-c.width/2,110+c.height/2+bob
  _paste_clip(img,sp,int(cx-sp.width/2),int(cy-sp.height/2))
def title(img,f,text,sub,big=150):
  f1=cjk(big); f2=cjk(54,black=False); chars=list(text)
  d0=ImageDraw.Draw(Image.new('RGBA',(10,10))); ws=[d0.textbbox((0,0),c,font=f1)[2] for c in chars]; tot=sum(ws)+10*(len(chars)-1); x=W/2-tot/2; y=H/2-big*.85
  for i,c in enumerate(chars):
    ff=f-i*3
    if ff<0: continue
    s=ease_back(min(1,ff/8.0)); lay=Image.new('RGBA',(big+60,big+80),(0,0,0,0)); d=ImageDraw.Draw(lay)
    d.text((30,10),c,font=f1,fill=(255,214,90),stroke_width=12,stroke_fill=(214,60,110))
    d.text((30,10),c,font=f1,fill=(255,230,120),stroke_width=4,stroke_fill=(255,255,255))
    lay=lay.resize((max(1,int(lay.width*s)),max(1,int(lay.height*s))),Image.BILINEAR)
    cy=y+big/2+8*math.sin(f/FPS*4+i)
    _paste_clip(img,lay,int(x+ws[i]/2-lay.width/2+30*s*0),int(cy-lay.height/2+20))
    x+=ws[i]+10
  if sub and f>len(chars)*3+4:
    a=min(1,(f-len(chars)*3-4)/8); lay=Image.new('RGBA',(W,90),(0,0,0,0)); d=ImageDraw.Draw(lay); b=d.textbbox((0,0),sub,font=f2)
    d.text((W/2-(b[2]-b[0])/2,10),sub,font=f2,fill=(255,255,255,int(255*a)),stroke_width=6,stroke_fill=(214,60,110,int(255*a)))
    img.alpha_composite(lay,(0,int(H/2+big*.45)))
def task_card(img,f):
  if f<0: return
  t=min(1,f/10.0); x=W-560+int((1-ease_back(t))*700); y=150
  card=Image.new('RGBA',(500,430),(0,0,0,0)); d=ImageDraw.Draw(card)
  d.rounded_rectangle((8,8,492,422),radius=36,fill=(255,250,238,248),outline=(255,170,90),width=8)
  d.text((40,34),'📜',font=ImageFont.truetype(EMO,109,layout_engine=ImageFont.Layout.BASIC),embedded_color=True) if False else None
  card.alpha_composite(emoji('📜',70),(36,30)); d.text((122,40),'各種任務',font=cjk(56),fill=(120,60,30))
  items=['每日功課','聖誕任務冊','參拜指引','小鎮指引']
  for i,s in enumerate(items):
    yy=130+i*70; d.rounded_rectangle((40,yy,84,yy+44),radius=10,outline=(200,140,90),width=5)
    if f>12+i*8:
      k=min(1,(f-12-i*8)/6); ck=emoji('✅',int(52*ease_back(k)))
      card.alpha_composite(ck,(62-ck.width//2,yy+22-ck.height//2))
    d.text((104,yy-2),s,font=cjk(42,black=False),fill=(92,44,36))
  _paste_clip(img,card,x,y)
# ---------- transitions ----------
def heart_mask(k):
  m=np.zeros((H,W),np.uint8); r=k*1500; pts=[]
  for i in range(80):
    t=i/80*2*math.pi; x=16*math.sin(t)**3; y=13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)
    pts.append((W/2+x*r/16,H/2-y*r/16+r*.1))
  cv2.fillPoly(m,[np.array(pts,np.int32)],255); return m
def star_mask(k):
  m=np.zeros((H,W),np.uint8); r=k*1700; pts=[]
  for i in range(10):
    a=i*math.pi/5+k*1.5; rr=r if i%2==0 else r*.45; pts.append((W/2+rr*math.sin(a),H/2-rr*math.cos(a)))
  cv2.fillPoly(m,[np.array(pts,np.int32)],255); return m
def circle_mask(k):
  m=np.zeros((H,W),np.uint8); cv2.circle(m,(W//2,H//2),int(k*1150),255,-1); return m
# ---------- frames in, frames out ----------
def frames(clip,start,dur):
  n=int(round(dur*FPS)); p=subprocess.Popen(['ffmpeg','-v','error','-ss','%.3f'%start,'-i',O+clip+'.mp4','-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
  for i in range(n):
    b=p.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    yield np.frombuffer(b,np.uint8).reshape(H,W,3)
  p.stdout.close(); p.wait()
def clipdur(clip): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',O+clip+'.mp4']).decode())
def pop(arr):  # a touch more colour, cuter
  hsv=cv2.cvtColor(arr,cv2.COLOR_RGB2HSV); hsv[...,1]=cv2.convertScaleAbs(hsv[...,1],alpha=1.12); return cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB)
def zoom(arr,s):
  if s<=1.001: return arr
  h,w=int(H/s),int(W/s); y0,x0=(H-h)//2,(W-w)//2; return cv2.resize(arr[y0:y0+h,x0:x0+w],(W,H),interpolation=cv2.INTER_LINEAR)
