import sys,cv2,numpy as np
# sheet2.py out.jpg 欄數 每格寬 圖...
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[]
for f in sys.argv[4:]:
    a=cv2.imread(f); h=int(a.shape[0]*w/a.shape[1]); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); cv2.putText(a,f.split('/')[-1].rsplit('.',1)[0],(6,h-8),cv2.FONT_HERSHEY_SIMPLEX,.5,(0,0,255),2); I.append(a)
H=max(a.shape[0] for a in I); I=[cv2.copyMakeBorder(a,0,H-a.shape[0],0,0,cv2.BORDER_CONSTANT) for a in I]
while len(I)%cols: I.append(np.zeros_like(I[0]))
cv2.imwrite(out,cv2.vconcat([cv2.hconcat(I[i:i+cols]) for i in range(0,len(I),cols)]),[1,84])
