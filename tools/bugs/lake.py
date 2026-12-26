#!/usr/bin/env python3
"""雲湖 20 種昆蟲：把主委的四張圖（每張五隻、已去背）切成一隻一張，放進 public/bugs/。
只有切割和縮小，圖本身沒有改。用法：python3 tools/bugs/lake.py 圖01-05 圖06-10 圖11-15 圖16-20"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
ID='danqing liuli junzi hexin yanyu zhuanjing denghua lanqun songzhen yuzan modian yunsha jumian hushui meifen chahua baici cuizhu muyu wuyu'.split()
SIZE,PAD=384,12
def main(files):
    n=0
    for f in files:
        im=Image.open(f).convert('RGBA');a=np.array(im)[:,:,3]
        l,_=nd.label(nd.binary_dilation(a[::5,::5]>40,iterations=5))
        bs=[(s[1].start*5,s[0].start*5,s[1].stop*5,s[0].stop*5) for s in nd.find_objects(l)]
        bs=sorted([b for b in bs if (b[2]-b[0])*(b[3]-b[1])>40000],key=lambda b:((b[1]+b[3])/2>im.height/2,b[0]))
        assert len(bs)==5,(f,bs)
        for b in bs:
            c=im.crop(b);t=c.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();c=c.crop(t)
            # 先把透明處的顏色換成旁邊的顏色，縮小以後邊緣才不會泛白
            p=np.array(c).astype(np.float32);al=p[:,:,3:]/255;pre=np.concatenate([p[:,:,:3]*al,p[:,:,3:]],2)
            k=(SIZE-2*PAD)/max(c.size);w,h=round(c.width*k),round(c.height*k)
            ch=[np.array(Image.fromarray(pre[:,:,i]).resize((w,h),Image.LANCZOS)) for i in range(4)]
            A=np.clip(ch[3],0,255);rgb=np.stack([np.clip(ch[i]*255/np.maximum(A,1),0,255) for i in range(3)],2)
            idx=nd.distance_transform_edt(A<24,return_distances=False,return_indices=True);rgb=rgb[idx[0],idx[1]]
            o=np.zeros((SIZE,SIZE,4),np.uint8);x0,y0=(SIZE-w)//2,(SIZE-h)//2
            full=np.zeros((SIZE,SIZE),bool);full[y0:y0+h,x0:x0+w]=1;o[y0:y0+h,x0:x0+w,:3]=rgb;o[y0:y0+h,x0:x0+w,3]=A
            idx=nd.distance_transform_edt(~full,return_distances=False,return_indices=True);o[:,:,:3]=o[idx[0],idx[1],:3]
            Image.fromarray(o).save(f'public/bugs/lake_{ID[n]}.webp',quality=88,method=6,exact=True);n+=1
    print(n,'隻')
main(sys.argv[1:])
