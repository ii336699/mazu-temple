from PIL import Image, ImageDraw, ImageFilter, ImageFont
import sys
SERIF='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
def font(sz):
  for idx in range(0,8):
    f=ImageFont.truetype(SERIF,sz,index=idx)
    if 'TC' in f.getname()[0]: return f
  return ImageFont.truetype(SERIF,sz)
def cap(path,line1,line2='',center=False,big=False):
  W,H=1920,1080; im=Image.new('RGBA',(W,H),(0,0,0,0)); f1=font(120 if big else 64); f2=font(46 if big else 36)
  lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
  b1=d.textbbox((0,0),line1,font=f1); w1=b1[2]-b1[0]; h1=b1[3]-b1[1]
  if center: x1=(W-w1)//2; y1=H//2-h1-(10 if line2 else -h1//2)
  else: x1=120; y1=H-230 if line2 else H-180
  # soft dark glow behind the words
  sh=Image.new('RGBA',(W,H),(0,0,0,0)); ds=ImageDraw.Draw(sh)
  ds.text((x1,y1),line1,font=f1,fill=(20,6,0,230),stroke_width=10,stroke_fill=(20,6,0,230))
  if line2:
    b2=d.textbbox((0,0),line2,font=f2); w2=b2[2]-b2[0]; x2=(W-w2)//2 if center else x1+4; y2=y1+h1+(46 if big else 34)
    ds.text((x2,y2),line2,font=f2,fill=(20,6,0,220),stroke_width=8,stroke_fill=(20,6,0,220))
  sh=sh.filter(ImageFilter.GaussianBlur(14)); im=Image.alpha_composite(im,sh); im=Image.alpha_composite(im,sh)
  d=ImageDraw.Draw(im)
  d.text((x1,y1),line1,font=f1,fill=(255,226,140,255),stroke_width=2,stroke_fill=(120,60,10,255))
  if not center: d.rectangle((x1,y1+h1+(18 if not line2 else 14)+ (0 if not line2 else 0),x1+min(w1,260),y1+h1+(21 if not line2 else 17)),fill=(255,214,120,200)) if not line2 else None
  if line2: d.text((x2,y2),line2,font=f2,fill=(255,246,226,255))
  im.save(path)
