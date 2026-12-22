// v67 offline UI check. WebGL and image decoding are simulated.
const tests={
 badlands:'badlands',desert:'desert',cloudlake:'cloudlake',shuge:'shuge',taiye:'taiye',qianli:'qianli',bian:'bian'
};
const id=process.argv[3];
if(!tests[id])throw Error('Choose '+Object.keys(tests).join(' | '));
const route='?v=75&zone='+tests[id];
const fs=require('fs'),p=require('path'),vm=require('vm'),assert=require('assert');
const root=p.resolve(process.argv[2]||p.join(__dirname,'../../public/three-maps'));const T=require(root+'/three.min.js');
const game=global.window=global; global.self=global;global.THREE=T;
const canvasCtx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:47})},{get:(o,k)=>o[k]||(()=>{})});
global.Image=class{constructor(){this.width=256;this.height=1}set src(x){queueMicrotask(()=>this.onload())}};
T.TextureLoader.prototype.load=function(url,done){if(!/^(blob:|data:)/.test(String(url)))assert(fs.existsSync(root+new URL(url,document.baseURI).pathname),String(url));let t=new T.Texture();if(done)queueMicrotask(()=>done(t));return t;};
global.document={baseURI:'https://map.test/',currentScript:{src:'https://map.test/forest.js'},createElement:()=>({getContext:()=>canvasCtx})};global.Path2D=class{};
function bytes(f){const b=fs.readFileSync(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}
global.fetch=async address=>{const file=p.join(root,new URL(address,document.baseURI).pathname);return{ok:fs.existsSync(file),json:async()=>JSON.parse(fs.readFileSync(file)),arrayBuffer:async()=>bytes(file)};};
T.TextureLoader.prototype.loadAsync=async url=>{assert(fs.statSync(root+new URL(url,document.baseURI).pathname).size>0);return new T.Texture();};
function run(name){vm.runInThisContext(fs.readFileSync(root+'/'+name,'utf8'),{filename:name});}
run('load.js');
function noTextures(raw){const len=raw.readUInt32LE(12),j=JSON.parse(raw.subarray(20,20+len));delete j.images;delete j.textures;
 for(let m of (j.materials||[])){for(let k of Object.keys(m))if(k.endsWith('Texture'))delete m[k];for(let k of Object.keys(m.pbrMetallicRoughness||{}))if(k.endsWith('Texture'))delete m.pbrMetallicRoughness[k];delete m.extensions;}
 const s=JSON.stringify(j),pad=' '.repeat((4-s.length%4)%4),b=Buffer.from(s+pad),h=Buffer.from(raw.subarray(0,20));h.writeUInt32LE(b.length,12);const all=Buffer.concat([h,b,raw.subarray(20+len)]);all.writeUInt32LE(all.length,8);return all.buffer.slice(all.byteOffset,all.byteOffset+all.length);}
T.GLTFLoader.prototype.loadAsync=function(url){const loader=this;return new Promise((res,rej)=>loader.setMeshoptDecoder(global.MeshoptDecoder).parse(noTextures(fs.readFileSync(root+new URL(url,document.baseURI).pathname)),'',res,rej));};
class Element {
 constructor(){this.hidden=false;this.children=[];this.listeners={};this.className='';this.classList={toggle(){},remove(){},add(){}};this.textContent='';this.style={setProperty(){}};this.attrs={};}
 setAttribute(k,v){this.attrs[k]=v;} append(...el){this.children.push(...el);} replaceChildren(...el){this.children=el;}
 querySelector(){return (this._inner||=new Element());} addEventListener(k,f){this.listeners[k]=f;} setPointerCapture(){} focus(o){this.focusOptions=o;}
 getBoundingClientRect(){return {width:108,height:108,left:0,top:0};}
}
let frame,renderCam,renderScene,canvas,offscreen=0,draws=0;const dprs=[];const docEvents={},winEvents={};
class Renderer { constructor(){this.domElement=canvas=new Element;this.shadowMap={};this.target=null;this.xr={enabled:false};this.info={autoReset:true,render:{calls:0,triangles:0},reset(){this.render.calls=this.render.triangles=0;}};} setSize(){}setPixelRatio(r){dprs.push(r);} getRenderTarget(){return this.target;} setRenderTarget(o){this.target=o;} clear(){} render(a,b){assert(a?.isScene);assert(b?.isCamera);this.info.render.calls++;this.info.render.triangles+=1000;if(this.target)offscreen++;else{renderCam=b;renderScene=a;draws++;}} }
T.WebGLRenderer=Renderer;
global.innerWidth=393;global.innerHeight=852;global.location={search:route};global.devicePixelRatio=3;global.requestAnimationFrame=fn=>{frame=fn;return 1};global.addEventListener=(k,f)=>{winEvents[k]=f;};
const els=new Map(),el=q=>{if(!els.has(q))els.set(q,new Element());return els.get(q);};
Object.assign(document,{body:new Element(),addEventListener(k,f){docEvents[k]=f;},head:{append(s){const name=s.src.split('?')[0];assert.ok(!name.includes('..')&&name.endsWith('.js'));document.currentScript={src:'https://map.test/'+s.src};run(name);s.onload();}},
 querySelector:q=>q==='#landmarks ul'?el('#landmarks').querySelector('ul'):el(q),createElement:type=>type==='canvas'?{getContext:()=>canvasCtx}:new Element()});
Object.assign(el('#topomap'),{width:260,height:190,getContext:()=>canvasCtx});
const page=fs.readFileSync(p.join(root,'index.html'),'utf8');
const app=page.match(/src="(walker\.js\?v=\d+)"/)[1];
document.currentScript={src:'https://map.test/'+app};
const choices=el('#choices58');choices.append(new Element(),new Element(),new Element(),new Element(),new Element());
run('manifest.js');run('walker.js');
(async()=>{
 for(let i=0;i<1000&&!el('#atlas').hidden;i++)await new Promise(r=>setImmediate(r));
 assert(el('#atlas').hidden,el('#status').textContent);
 assert.equal(el('#gameVersion').textContent,'v76');
 if(['qianli','taiye','bian'].includes(id))el('#enter58').onclick();
 frame(1000);
 const bells=renderScene.getObjectByName('風鈴廊・1');
 const pose=()=>bells?.instanceMatrix.array.slice(0,16);
 const before=pose(),b=renderScene.userData.bian60;
 const px=b?.hulls.map(h=>[h.px,h.pz]),people=b?.matrices.slice();
 for(let k=1;k<=15;k++)frame(1000+k*30);
 let extra='';
 if(id==='moon'){
   assert(bells?.visible&&bells.count===72);assert.notDeepEqual(before,pose());extra='moved chime matrices x'+bells.count;
 }
 if(id==='bian'){
   assert(b&&b.seconds()>0);
   const ships=b.hulls.filter((h,i)=>h.speed&&Math.hypot(px[i][0]-h.px,px[i][1]-h.pz)>.01);
   assert(ships.length>0);
   assert.notDeepEqual(people,b.matrices);
   extra='sailing boats '+ships.length;
 }
 if(id==='lake')assert(offscreen>0);
 assert(renderCam.position.toArray().every(Number.isFinite));
 assert(draws>=16);
 console.log('PASS',id,el('#zoneTitle').textContent,'frames',draws,'offscreen requests',offscreen,extra);
 process.exit(0);
})().catch(e=>{console.error(e.stack);process.exit(1)});

