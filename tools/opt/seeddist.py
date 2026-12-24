# distance grid: for every 0.5 m cell column, walkable eye points; exported for node as seeds; node uses a coarse 3D distance field
from lib import *
from cv2 import distanceTransform
S=np.fromfile('seeds.bin',np.float32).reshape(-1,3)
# voxel 1 m distance field to camera points (eye .6..3.2 m above feet)
O=np.array([-136,-16,-306.]); N=np.array([308,66,458]); G=np.full(N,1e9,np.float32)
A=np.ones(N,bool)
for h in (-.9,0,1.0,1.7):
  q=np.floor(S+[0,h,0]-O).astype(int); ok=((q>=0)&(q<N)).all(1); q=q[ok]; A[q[:,0],q[:,1],q[:,2]]=False
from scipy.ndimage import distance_transform_edt as edt
D=edt(A).astype(np.float32); D.transpose(2,1,0).tofile('dist.bin'); print(D.max(),D.mean())
