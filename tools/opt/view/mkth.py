import cv2,numpy as np,json,os
V='/home/claude/work/opt/view2/'; n=len(json.load(open(V+'list.json'))['l']); S=168
for k in range((n+63)//64):
  A=np.full((8*S,8*S,3),(0xcb,0xd3,0xdd),np.uint8)
  for i in range(k*64,min(n,k*64+64)): m=cv2.resize(cv2.imread(f'/home/claude/work/opt/th2/{i}_b.png'),(S,S),interpolation=cv2.INTER_AREA); r,c=divmod(i%64,8); A[r*S:r*S+S,c*S:c*S+S]=m
  cv2.imwrite(f'{V}th{k}.webp',A,[cv2.IMWRITE_WEBP_QUALITY,80]); print(k,os.path.getsize(f'{V}th{k}.webp')//1024,'KB')
