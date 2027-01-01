// node tools/test/unit/yunhu-tea.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const noop=()=>{};

function node(tag){
  return {tag,style:{},children:[],classList:{add:noop},setAttribute:noop,
    append(child){child.remove();child.parent=this;this.children.push(child)},
    remove(){if(this.parent)this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null},
    set textContent(s){for(const child of [...this.children])child.remove();this.text=s},
    replaceChildren(){this.textContent=''}};
}

for(const [width,height] of [[1280,720],[390,844],[844,390]]){
 test('關公巡城每圈都標對杯口，按住不消失 '+width+'×'+height,async()=>{
   const window={},document={createElement:node,createElementNS:(_,tag)=>node(tag)};
   for(const file of ['lakeplay.js','lakeside.js']){
     const source=fs.readFileSync(path.join(root,'three-maps',file),'utf8');
     vm.runInNewContext(source,{window,document,performance,requestAnimationFrame:noop});
   }
   const H={},cam=new T.PerspectiveCamera(63,width/height,.15,900),scene=new T.Scene();
   const env={H,T,X:{camera:cam},wait:async()=>{},G:{ear:noop,tone:noop,buzz:noop,good:noop}};
   const PL=window.LakePlay(env),side=window.LakeSide(env,PL),el=node('div'),mid=node('div');
   Object.assign(el,{clientWidth:width,clientHeight:height,querySelector:()=>mid});
   const c={cam,el,near:i=>i,thump:noop,hint:noop,mid:t=>mid.textContent=t,finish:v=>c.done=v,
     add(o,...p){o.position.set(...p);scene.add(o)},drop:o=>scene.remove(o)};
   // 使用關卡自己的鏡位與三個實際杯子，只替換輸入與計時。
   const eye=new T.Vector3(),focus=new T.Vector3();
   PL.play=(_,o,body)=>{
     focus.set(...o.c);eye.copy(focus).addScaledVector(new T.Vector3(...o.dir).normalize(),PL.fit(o.R,o.w));
     return body(c);
   };
   await side.pour(1);
   const cups=scene.children.filter(o=>o.userData.fill);
   assert.equal(cups.length,3);
   const labels=el.children;
   let time=0;
   function frame(frames){
     for(let i=0;i<frames;i++){
       // 小鎮每幀先套用走路鏡頭。換到桌邊後，投影發生在首次 render 之前。
       cam.position.set(59,18,-61);cam.lookAt(focus);cam.updateMatrixWorld();
       cam.position.copy(eye);cam.lookAt(focus);
       c.tick(1/60,time+=1/60);
     }
   }
   const arrows=()=>labels.filter(l=>!l.hidden&&l.children.some(n=>n.tag==='svg'));
   function check(i){
     assert.equal(H.brush.st.want,i);
     assert.equal(arrows().length,1);
     const marker=arrows()[0];
     assert.equal(marker,labels[i]);
     const world=cups[i].position,scale=cups[i].scale.y;
     const project=z=>world.clone().add(new T.Vector3(0,.143*scale,z*scale)).project(cam);
     cam.updateMatrixWorld();
     assert.equal(parseInt(marker.style.left),Math.round(width*(1+project(0).x)/2));
     assert.equal(parseInt(marker.style.top),Math.round(height*(1-project(-.108).y)/2));
   }
   frame(1);check(0);
   c.down(1);assert.match(mid.text,/左邊/);assert.equal(H.brush.st.used,0);
   for(const order of [[0,1,2],[2,1,0],[0,1,2]]){
     for(const [at,i] of order.entries()){
       frame(1);check(i);
       if(at===0)c.down(i);else c.move(i);
       frame(45);check(i);
       frame(50);
     }
     c.up();assert.equal(arrows().length,0);
     await new Promise(setImmediate);
   }
   assert.deepEqual([...H.brush.st.lv],[.8,.8,.8]);
   assert.equal(c.done,true);assert.equal(labels.length,0);
 });
}
