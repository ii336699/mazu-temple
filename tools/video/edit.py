import sys, subprocess, os, math, random
sys.path.insert(0,'/home/claude/work/vid')
from fx import *
from fx import _paste_clip
from PIL import Image
PINK=(255,110,170); ORANGE=(255,150,60); BLUE=(70,160,255); GREEN=(60,190,120); PURPLE=(170,110,255); GOLD=(240,170,30)
def mid(clip,d):  # the steady middle of an older clip (its camera eased in and out)
  D=clipdur(clip); return (max(0,D*.5-d/2),d)
SEG=[
 dict(clip='t1_open',a=0,d=3.0,parts='sparkle',trans=None,title=('LOGO','歡迎光臨天后小鎮！')),
 dict(clip='t2_plaza',a=0,d=2.4,cap=('一起虔誠來拜拜！','','🙏',PINK),parts='sparkle',trans='flash'),
 dict(clip='t4_hall',a=.9,d=2.1,cap=('莊嚴的正殿','點香・擲筊・求籤','🏮',ORANGE),parts='twinkle',trans='circle'),
 dict(clip='t5_bow',a=.2,d=2.1,cap=('把心願說給媽祖聽','','💖',PINK),parts='hearts',trans='flash'),
 dict(clip='t3_cats',a=.1,d=2.3,cap=('招財貓扭蛋機','轉出百變頭飾','🐱',GOLD),parts='coins',trans='star'),
 dict(clip='n7_outfit',a=0,d=4.0,cap=('百變造型','頭飾、衣服，想怎麼換就怎麼換','👒',PURPLE),parts='sparkle',trans='heart',outfit=True),
 dict(clip='s12_hat',mid=2.0,cap=('每款頭飾都有專屬特效','','✨',GOLD),parts='sparkle',trans='flash'),
 dict(clip='s13_hat2',mid=1.6,parts='hearts',trans='flash'),
 dict(clip='s05_arch',mid=2.2,cap=('走出廟門','就是熱鬧的天后小鎮','🏮',ORANGE),parts='snow',trans='circle'),
 dict(clip='s07_statue',mid=2.2,cap=('巨像廣場','','🗿',BLUE),parts='snow',trans='flash'),
 dict(clip='s06_oldst',mid=2.4,cap=('老街商店林立','','🛍️',PINK),parts='snow',trans='flash'),
 dict(clip='s10_summit',mid=3.0,cap=('各種任務等你挑戰','','📜',GREEN),parts='sparkle',trans='star',task=True),
 dict(clip='n5_bike',a=0,d=3.0,cap=('騎上腳踏車','','🚲',BLUE),parts='snow',trans='flash',speed=True),
 dict(clip='n6_sled',a=0,d=3.0,cap=('坐上哈士奇雪橇','','🛷',PINK),parts='snow',trans='heart'),
 dict(clip='s08_fish',mid=3.0,cap=('溪釣、海釣','收集你的魚類圖鑑','🎣',BLUE),parts='bubbles',trans='circle'),
 dict(clip='n3_bugs',a=0,d=3.0,cap=('森林捕蟲','','🦋',GREEN),parts='butterfly',trans='flash',net=True),
 dict(clip='n4_dig',a=0,d=3.0,cap=('挖寶、挖化石','','⛏️',ORANGE),parts='sparkle',trans='star',dig=True),
 dict(clip='n1_view',a=0,d=3.0,cap=('登上天后山','整個小鎮盡收眼底','⛰️',BLUE),parts='snow',trans='flash'),
 dict(clip='s11_glide',mid=3.0,cap=('乘著滑翔傘','一路飛回小鎮','🪂',PURPLE),parts='sparkle',trans='circle'),
 dict(clip='s14_village',mid=2.2,cap=('天后新村','買一間自己的家','🏠',ORANGE),parts='twinkle',trans='flash'),
 dict(clip='n2_room',a=0,d=4.0,cap=('佈置你的小窩','','🛋️',PINK),parts='hearts',trans='heart'),
 dict(clip='s15_cafe',mid=2.2,cap=('海邊咖啡廳','','☕',BLUE),parts='sparkle',trans='flash'),
 dict(clip='s18_night',mid=2.2,cap=('入夜的小鎮','','🌙',PURPLE),parts='twinkle',trans='circle'),
 dict(clip='s19_fw',a=2.0,d=6.5,cap=('全服煙火秀','和大家一起抬頭看','🎆',PINK),capd=2.6,parts='twinkle',trans='star',end=('LOGO','跟我們一起來玩吧！')),
]
LOGO=Image.open('/home/claude/work/vid/cap/logo.png').convert('RGBA'); LOGO=LOGO.resize((960,int(960*LOGO.height/LOGO.width)),Image.LANCZOS)
_sub={}
def sub_img(text):
  if text in _sub: return _sub[text]
  f=cjk(66); d0=ImageDraw.Draw(Image.new('RGBA',(10,10))); b=d0.textbbox((0,0),text,font=f,stroke_width=10); w,h=b[2]-b[0]+40,b[3]-b[1]+40
  im=Image.new('RGBA',(w,h),(0,0,0,0)); sh=Image.new('RGBA',(w,h),(0,0,0,0)); ImageDraw.Draw(sh).text((20-b[0],26-b[1]),text,font=f,fill=(120,20,40,160),stroke_width=12,stroke_fill=(120,20,40,160)); sh=sh.filter(ImageFilter.GaussianBlur(6)); im.alpha_composite(sh)
  ImageDraw.Draw(im).text((20-b[0],20-b[1]),text,font=f,fill=(255,250,236),stroke_width=10,stroke_fill=(200,30,50))
  _sub[text]=im; return im
def logo(img,f,sub,big=None):  # the chair's logo pops in, bobs gently; the line under it pops a moment later
  if f<0: return
  s=ease_back(min(1,f/10.0)); bob=7*math.sin(f/FPS*3.2); rot=1.6*math.sin(f/FPS*2.1)
  L=LOGO.resize((max(1,int(LOGO.width*s)),max(1,int(LOGO.height*s))),Image.BILINEAR).rotate(rot,expand=True,resample=Image.BILINEAR)
  cy=H*.42+bob; _paste_clip(img,L,int(W/2-L.width/2),int(cy-L.height/2))
  if sub and f>=8:
    k=ease_back(min(1,(f-8)/9.0)); S=sub_img(sub); S=S.resize((max(1,int(S.width*k)),max(1,int(S.height*k))),Image.BILINEAR)
    _paste_clip(img,S,int(W/2-S.width/2),int(H*.42+LOGO.height/2-10+bob*.5))
ONLY=os.environ.get('ONLY','')
OUT=os.environ.get('OUTF',O+'trailer_v2.mp4')
enc=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','%dx%d'%(W,H),'-r','30','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',OUT+'.tmp.mp4'],stdin=subprocess.PIPE)
prev=None; total=0
for si,S in enumerate(SEG):
  if ONLY and S['clip'] not in ONLY.split(','): continue
  a,d=(mid(S['clip'],S['mid']) if 'mid' in S else (S['a'],S['d']))
  P=Particles(S['parts'],seed=si+7) if S.get('parts') else None
  n=int(round(d*FPS)); last=None
  for i,arr in enumerate(frames(S['clip'],a,d)):
    arr=pop(arr)
    tr=S.get('trans')
    if tr in ('flash',None) and i<7: arr=zoom(arr,1+.10*(1-i/7)**2)
    if tr in ('heart','star','circle') and prev is not None and i<10:
      k=(i+1)/10; k=1-(1-k)**2; m={'heart':heart_mask,'star':star_mask,'circle':circle_mask}[tr](k)
      arr=np.where(m[...,None]>0,arr,prev)
    img=Image.fromarray(arr).convert('RGBA')
    if S.get('speed'):
      dd=ImageDraw.Draw(img); R=random.Random(i)
      for k in range(10):
        y=R.uniform(100,H-100); x=R.uniform(0,W*.4); L=R.uniform(120,260); dd.line((x,y,x+L,y),fill=(255,255,255,120),width=R.choice([3,4,6]))
    if P: P.draw(img,i)
    if S.get('outfit') and i%12<14: burst(img,W/2,H*.40,i%12,seed=i//12)
    if S.get('net') and i%18>=4: burst(img,W*.62,H*.52,(i%18)-5,n=10,seed=i//18)
    if S.get('dig') and i>=48: burst(img,W*.5,H*.62,i-48,n=18,seed=5)
    if S.get('task'): task_card(img,i-6)
    if 'title' in S:
      if i>=2: logo(img,i-2,S['title'][1])
      if 2<=i<18: burst(img,W/2,H/2,i-2,n=20,seed=9)
    cd=int(S.get('capd',d)*FPS) if 'cap' in S else 0
    if 'cap' in S: draw_caption(img,i-3,cd-3,*S['cap'])
    if 'end' in S and i>=cd+4:
      e=i-cd-4; logo(img,e,S['end'][1])  # (12/11 17:15 主委「最後logo畫面不要彩帶」)
      if e<16: burst(img,W/2,H/2,e,n=22,seed=11)
    if tr=='flash' and i<4:
      wl=Image.new('RGBA',(W,H),(255,255,255,int(200*(1-i/4)))); img.alpha_composite(wl)
    if si==0 and i<8: img.alpha_composite(Image.new('RGBA',(W,H),(255,255,255,int(255*(1-i/8)))))
    out=np.asarray(img.convert('RGB'))
    if S is SEG[-1] and i>=n-20: out=(out.astype(np.float32)*((n-1-i)/20)).astype(np.uint8)  # fade out at the very end
    enc.stdin.write(out.tobytes()); last=arr if tr not in ('heart','star','circle') or i>=10 else np.asarray(img.convert('RGB')); total+=1
  prev=np.asarray(img.convert('RGB')) if last is not None else prev
  print(S['clip'],'%.1fs'%(total/FPS),flush=True)
enc.stdin.close(); rc=enc.wait()
if rc==0: os.replace(OUT+'.tmp.mp4',OUT)
print('done',total/FPS,'s')
