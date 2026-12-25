#!/usr/bin/env python3
"""把雲湖 45 種蒐集物的立體模型拍成圖鑑用的小圖（透明底 webp）。
用法：先在專案根目錄開 python3 -m http.server 8782 ，再跑 python3 tools/lake/icons.py"""
import base64,io,os,sys
from playwright.sync_api import sync_playwright
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/three-maps/catch'); os.makedirs(OUT,exist_ok=True); tot=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); g=b.new_page(); g.goto('http://127.0.0.1:8782/tools/lake/icon.html')
    for k in 'fbd':
        w,h=(256,160) if k=='f' else (192,192)
        for i in range(15):
            d,_=g.evaluate('([a,w,h])=>snap(a,w,h,1.2)',['cl_%s%d'%(k,i),w*2,h*2]); im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
            # 先乘上透明度再縮小，邊緣才不會有黑邊
            im=im.convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA'); f=os.path.join(OUT,'cl_%s%d.webp'%(k,i)); im.save(f,quality=86,method=6); tot+=os.path.getsize(f)
    b.close()
print('45 張，共 %d KB'%(tot//1024))
