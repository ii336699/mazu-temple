const assert=require('assert'),path=require('path'),fs=require('fs');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'../../public/three-maps'));
const T=require(dir+'/three.min.js');
T.TextureLoader.prototype.loadAsync=async f=>{assert(fs.statSync(dir+'/'+f).size);return new T.Texture};
global.window=global;require(dir+'/scrolls.js');
(async()=>{
 for(const [id,path] of Object.entries({shuge:[[0,4.62],[0,0],[5.89,0],[-5.89,0]],taiye:[[0,23],[0,15],[0,11],[0,7],[-1.4,4],[-.6,0]],qianli:[[25,48],[31,48],[73,48],[78,48],[83,48]],bian:[[-23,31],[-19.4,25],[14,-16.3],[16,-19],[18,-22]]})){
 let g=await TianhouZones[id](T,new T.Scene());
 let prev,steps=0,fail=0,good=(x,z)=>g.walkable(x,z)&&Number.isFinite(g.ground(x,z))&&x>g.bounds[0]+.25&&x<g.bounds[1]-.25&&z>g.bounds[2]+.25&&z<g.bounds[3]-.25;
 assert(good(...g.spawn),id+' spawn');for(let l of g.landmarks)assert(good(l.x,l.z),l.name);
 if(id==='bian'||id==='qianli')assert(!good(46,8));
 path.push(...path.slice(0,-1).reverse());
 for(let i=1;i<path.length;i++){
 let [a,b]=path[i-1],[c,d]=path[i],n=Math.ceil(Math.hypot(a-c,b-d)/.09);
 for(let j=1;j<=n;j++){
 const x=a+(c-a)*j/n,z=b+(d-b)*j/n,y=g.ground(x,z);
 if(!good(x,z)||prev!=null&&Math.abs(y-prev)>=.79){if(fail++%15===0)console.log('block',x,z,y,prev);}
 prev=y;steps++
 }}
 console.log(id,'steps',steps,'spots',g.landmarks.length,'fail',fail);if(fail)process.exitCode=1;
 }
})()
