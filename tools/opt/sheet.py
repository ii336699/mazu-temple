import cv2,numpy as np,sys
def pair(tag,g,i,s=1.0):
  a,b=[cv2.imread(f'/home/claude/work/opt/ab/{tag}_{g}_{i}{k}.jpg') for k in 'ab']; r=np.hstack([a,b]); cv2.putText(r,f'{g}/{i}',(6,20),0,.6,(0,0,255),2); return cv2.resize(r,None,fx=s,fy=s) if s!=1 else r
def sheet(tag,L,out,cols=2,s=.8):
  P=[pair(tag,g,i,s) for g,i in L]; 
  while len(P)%cols: P.append(np.zeros_like(P[0]))
  cv2.imwrite(out,np.vstack([np.hstack(P[k:k+cols]) for k in range(0,len(P),cols)]))
if __name__=='__main__': sheet(sys.argv[1],[x.split('/') for x in sys.argv[2:]],'/home/claude/work/opt/t.jpg')
