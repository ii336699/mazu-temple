// Integrated west trail, using the town's shipped height field and geometry.
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=n=>fs.readFileSync(path.join(root,'v35',n));
const map=JSON.parse(read('forest/layout.json')),h=read('forest/heights.f32');
const [x0,x1,z0,z1]=map.bounds,ww=map.shape[1];
const raw=(x,z)=>h.readFloatLE(4*((z-z0)*2*ww+(x-x0)*2));
const T=require(path.join(root,'lib/three128a.js'));
const forest=read('forest.js').toString();
const window={},document={};
vm.runInNewContext(read('yunhu-trail.js').toString(),{window,document});
const yunhu=window.MZ_YUNHU_TRAIL;
function section(from,to){
 const a=forest.indexOf(from),b=forest.indexOf(to,a);
 assert.ok(a>0&&b>a);
 return forest.slice(a,b);
}
const mesh=vm.runInNewContext([
 section(' const xs=[],zs=[];',' const group=new T.Group();group.name=\'北岸森林'),
 section(' function bedHeight(x,z){',' // The original topology'),
 'const surface=geo(p,ix),surfMat=new T.MeshBasicMaterial(),group=new T.Group();',
 section(' const terrainRoot=new T.Group();',' const releaseSurface='),
 '({apron,ground,oldGround,terrainBatches,surface,landX,zs})'
].join('\n'),{T,x0,x1,z0,z1,raw,yunhu,onDeck:()=>false,clamp:T.MathUtils.clamp});
const {apron,ground,oldGround,terrainBatches,surface,landX,zs}=mesh;
test('西山兩邊共用原地形頂點、法線和材質，銜接處沒有缺面',()=>{
 const col=landX.indexOf(x0),stride=landX.length;
 const pos=surface.attributes.position;
 const counts=new Map();
 for(const tile of terrainBatches){
  assert.equal(tile.material,terrainBatches[0].material);
  assert.equal(tile.geometry.attributes.normal,surface.attributes.normal);
  assert.equal(tile.geometry.attributes.position,pos);
  const idx=tile.geometry.index.array;
  for(let k=0;k<idx.length;k+=3){
   const tri=idx.subarray(k,k+3);
   const edge=Array.from(tri).filter(v=>v%stride===col);
   if(edge.length===2){const j=Math.floor(Math.min(...edge)/stride);counts.set(j,(counts.get(j)||0)+1)}
  }
 }
 for(let j=0;j<zs.length-1;j++)if(zs[j]>=apron.first&&zs[j]<apron.last)assert.equal(counts.get(j),2,'z='+zs[j]);
 assert.ok(!surface.attributes.normal.array.some(x=>!Number.isFinite(x)));
});
test('起坡至月洞門的腳底高度連續，保留進出口和原路',()=>{
 for(let side of [-1.4,0,1.4]){
  let prev;
  for(let k=0;k<=600;k++){
   const x=-92-.05*k,z=yunhu.center(x)+side,y=ground(x,z);
   if(k>0)assert.ok(Math.abs(y-prev)<.055,'第 '+k+' 格');
   prev=y;
   if(side===0){assert.ok(yunhu.walk(x,z));assert.ok(apron.road(x,z)>.93)}
   if(x>=-99)assert.equal(y,oldGround(x,z));
  }
  assert.equal(prev,4.8);
 }
 assert.ok(yunhu.walk(yunhu.x+3.8,yunhu.z));
 assert.ok(!yunhu.walk(-125,-180));
 for(const z of [-270,-143,-137])assert.equal(ground(-108,z),oldGround(-108,z));
});
test('延伸的土路遮罩保留原本每個像素的取樣位置，草皮覆蓋舊邊界',()=>{
 let patch;
 const ctx={fillRect(){},drawImage(){},getImageData:(u,v,width,height)=>({width,height,data:new Uint8ClampedArray(4*width*height)}),putImageData:(a,u,v)=>{patch={a,u,v}}};
 document.createElement=()=>({getContext:()=>ctx});
 const width=549,height=359,mask={image:{width,height}};
 const [left,right]=apron.paint(mask,map.bounds);
 const pixel=x=>mask.image.width*(x-left)/(right-left);
 for(const x of [-108,-93,0,166])assert.ok(Math.abs(pixel(x)-(mask.image.width-width)-width*(x-x0)/(x1-x0))<1e-9);
 const {a,u,v}=patch;
 for(const x of [-120,-112,-108,-99,-94]){
  const sample=z=>a.data[4*(Math.floor(pixel(x))-u+(Math.floor((z-z0)*height/(z1-z0))-v)*a.width)];
  assert.ok(sample(yunhu.center(x))>235);
  assert.equal(sample(yunhu.center(x)+4),0);
 }
});
for(const phone of [false,true])test('樹和灌木落在坡面，避開入口與通道 '+(phone?'手機':'桌機'),()=>{
 window.MZ_PHONE=phone;
 let trees=0;
 const check=(x,z,s,y)=>{
  assert.ok(Number.isFinite(y)&&s>0);
  assert.equal(yunhu.walk(x,z),false);
  assert.ok(Math.abs(y-ground(x,z)+.12)<.00001)
 };
 apron.plant((...v)=>{trees++;check(...v)},check,ground);
 assert.ok(trees>26&&trees<80);
});
