// node tools/test/unit/yunhu-edges.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const read=name=>fs.readFileSync(path.join(root,'three-maps',name+'.js'),'utf8');
function part(src,from,to){
  const a=src.indexOf(from),b=src.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return src.slice(a,b);
}
// Same triangle heights and geometry as the map. No WebGL or save data.
const map=read('cloudlake'),window={Lake:{ctx:{x:-17,z:81}}};
const zone=new Function('T',[
  part(map,'const V=(','let rs='),part(map,'const cx=-4,','const sunDir='),
  part(map,'const anchors=','function mesh(g,m,'),
  part(map,'const g=new T.PlaneGeometry(259','const grassA='),
  'for(let i=0;i<pp.count;i++)pp.setY(i,h(pp.getX(i),pp.getZ(i)));',
  part(map,'function surface(x,z)','const stand='),
  part(map,'const dockLine=','const rope='),
  part(map,'function way46(','for(let j=0;j<2;j++)'),
  'const blossomTrees=[],pavilion=new T.Group();pavilion.position.set(59,14.85,-66);pavilion.updateMatrixWorld();',
  part(map,'function onBridge46(','const sights='),
  'return {navAreas,caveWall,ground,walkable,way46,lipX,lipZ,shoreX,stand:{length:811}};'
].join('\n'))(T);
const nav=new Function('window',read('lakenav')+'\nconst LakeNav=window.LakeNav;return LakeNav')(window);
assert.ok(nav.use(zone),'terrain signature');
test('baked walk grid preserves the full inner span of the curved bridge and both rails',()=>{
  assert.ok(zone.walkable(10,-9.35));
  for(let x=9.5;x<=zone.shoreX;x+=.04)for(const sign of [-1,1]){
    const z=zone.way46(x);
    assert.ok(zone.walkable(x,z+sign*1.259),'blocked deck '+x);
    assert.ok(!zone.walkable(x,z+sign*1.261),'crossed rail '+x);
    assert.ok(zone.ground(x,z+sign*1.259,true)>1.4);
  }
});
test('cave approach keeps camera distance on slopes and still blocks walls and the stone gate',()=>{
  const me={pos:{x:0,y:0},root:{position:new T.Vector3()}};
  const {slopeCamera,open}=new Function('zone','me',[
    'const {min,max,hypot,abs}=Math,ox=6000,id="cloudlake",EM={walk:zone.walkable};',
    part(read('host'),'const ground=(x,z)=>','/* ---------- 人的燈'),
    'return {slopeCamera,open}'
  ].join('\n'))(zone,()=>me);
  const {lipX,lipZ}=zone;
  const dx=-.759256602,dz=-.650791374;
  for(let i=-40;i<40;i++){
    const x=78.49+i*.04*dx,z=17.01+i*.04*dz;
    me.pos.x=6000+x+.55*dx;me.pos.y=z+.55*dz;
    me.root.position.y=zone.ground(me.pos.x-6000,me.pos.y,true);
    const from=new T.Vector3(6000+x,zone.ground(x,z,true)+1,z);
    const to=from.clone().add(new T.Vector3(-dx*4.49,1.01,-dz*4.49));
    const eye=slopeCamera(from,to,new T.Vector3());
    assert.ok(Math.abs(from.distanceTo(eye)-from.distanceTo(to))<.001);
    assert.ok(eye.y>=zone.ground(eye.x-6000,eye.z,true)+.32);
  }
  assert.ok(open(6000+lipX+1,lipZ));
  assert.ok(!open(6000+lipX+1,lipZ+3));
  zone.dyn.push((x,z)=>Math.abs(x-lipX-1)<.75&&Math.abs(z-lipZ)<4.5);
  assert.ok(!open(6000+lipX+1,lipZ));
  zone.dyn.pop();
});
test('goat ferry leaves clearance for the bow on either steering limit and lands on the centreline',()=>{
  const {at,lim,D}=new Function('T','X',[
    'const W=.5,{min,max,hypot,floor}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;',
    part(read('lakeside'),'const cv=new T.CatmullRomCurve3([[3.6',"const gt=F.make('goat')"),
    'return {at,lim,D}'
  ].join('\n'))(T,{zone});
  assert.deepEqual(lim(D),[0,0]);
  for(let i=0;i<=600;i++){
    const s=i*D/600,[l,r]=lim(s);
    assert.ok(l<=0&&r>=0);
    for(const u of [l,r]){
      const [cx,cz]=at(s,u);
      // Half-length 2.25m plus the cap on the curved gunwale, for any yaw.
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12,x=cx+2.30*Math.cos(a),z=cz+2.30*Math.sin(a);
        assert.ok(Math.hypot(x-2,z+9)>=7.72,'tower collision at '+s);
        assert.ok(zone.ground(x,z,true)<.50,'shore collision at '+s);
      }
    }
  }
});
