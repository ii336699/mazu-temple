// Fit the circlet and the fixed pin lights in the head's own coordinate
// system after a hairstyle change. No work is needed in the frame loop.
(function(){
const snapshots=new WeakMap();
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
window.fitPrismHair=function(av,fx){
 const crown=fx.crown.geometry, stars=fx.spark.geometry, p=crown.attributes.position, s=stars.attributes.position;
 let snap=snapshots.get(fx);
 if(!snap){
  const k=stars.attributes.spark;
  let n=0;
  while(n<k.count&&k.getY(n)>0)n++;
  snap={xyz:p.array.slice(),lights:s.array.slice(0,n*3)};
  snapshots.set(fx,snap);
 }
 const hair=av.head.children.find(o=>/^hair-\d+$/.test(o.name));
 p.array.set(snap.xyz);s.array.set(snap.lights);
 if(hair&&![0,4,7,14,16].includes(av.hairId)){
  // Angular envelope of the hair, with padding across adjacent longitudes
  // to bridge modelling seams and avoid kinks at braid boundaries.
  const N=72, M=19, TAU=2*Math.PI, A=N/TAU;
  const l=new Float32Array(N*M);
  function sample(mesh,mat){
   mesh.updateMatrix(); const m=mat.clone().multiply(mesh.matrix);
   if(mesh.isMesh){
    const P=mesh.geometry.attributes.position,V=mesh.position.clone();
    for(let i=0;i<P.count;i++){
     V.fromBufferAttribute(P,i).applyMatrix4(m);
     const y=V.y;if(y<-.21||y>.38)continue;
     const r=Math.hypot(V.x,V.z);if(r<.09)continue;
     const j=Math.round(A*Math.atan2(V.x,V.z)+N)%N,
           k=clamp(Math.round((y+.175)/.03125),0,M-1);
     const h=k*N+j;l[h]=Math.max(l[h],Math.min(.457,r))
    }
   }
   for(const o of mesh.children)sample(o,m)
  }
  sample(hair,hair.matrix.clone().identity());
  const d=new Float32Array(l.length);
  for(let k=0;k<M;k++)for(let j=0;j<N;j++){
   const i=k*N+j; let r=0;
   for(let v=-2;v<=2;v++)for(let u=-3;u<=3;u++){
    const z=l[clamp(k+v,0,M-1)*N+(j+u+N)%N];
    r=Math.max(r,z-.0032*(u*u+v*v))
   }
   d[i]=r
  }
  for(let n=0;n<3;n++){
   for(let k=0;k<M;k++)for(let j=0;j<N;j++){
    const i=k*N+j;
    l[i]=.34*d[i]+.22*(d[k*N+(j+N-1)%N]+d[k*N+(j+1)%N])+
       .11*(d[Math.max(0,k-1)*N+j]+d[Math.min(M-1,k+1)*N+j])
   }
   d.set(l)
  }
  function adjust(src,dst){
   for(let i=0;i<src.length;i+=3){
    const x=src[i],y=src[i+1],z=src[i+2],r=Math.hypot(x,z);
    const a=Math.atan2(x,z)*A+N,b=clamp((y+.175)/.03125,0,M-1.001);
    const j=Math.floor(a)%N,k=Math.floor(b),t=a%1,u=b-k;
    const row=h=>d[h*N+j]*(1-t)+d[h*N+(j+1)%N]*t;
    const h=row(k)*(1-u)+row(k+1)*u;
    const back=clamp((.08-z)/.17,0,1);
    const scale=Math.max(0,h+.011-(.286*back+.288*(1-back)));
    const t0=clamp((.37-y)/.16,0,1);
    dst[i]=x+Math.sign(x)*Math.min(back*.085+.042,Math.abs(x/r)*scale)*t0;
    dst[i+2]=z+(z/r)*scale*t0;
   }
  }
  adjust(snap.xyz,p.array);adjust(snap.lights,s.array)
 }
 p.needsUpdate=s.needsUpdate=true;
 crown.computeVertexNormals();crown.computeBoundingSphere();
}
})();
