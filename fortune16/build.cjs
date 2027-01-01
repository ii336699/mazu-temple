'use strict'
if (process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH!=='main') process.exit(0)
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const gifts=require('./gifts.cjs')
const page='public/index.html',server='src/worker.js'
const text=p=>fs.readFileSync(p,'utf8')
let h=text(page),w=text(server)
if(h.includes('/* fortune16:live-v1 */')&&w.includes('/* fortune16:gifts-v1 */')) process.exit(0)
if(!h.includes('/* hair-extra:client-1 */')||!w.includes('/* hair-extra:server-1 */'))throw Error('Build after production wardrobe and hair.')
for(const id of gifts.ids){
 const b=fs.readFileSync('public/fortune16/'+id+'.webp')
 if(b.toString('ascii',8,12)!=='WEBP'||b.toString('ascii',12,16)!=='VP8X'||!(b[20]&16))throw Error('Missing transparent artwork '+id)
}
for(const id of ['new','old','deer']){
 const b=fs.readFileSync('public/fortune16/'+id+'.bin'),d=JSON.parse(b.toString('utf8',4,4+b.readUInt32LE(0)))
 if(id==='deer'?!d[0].clips.Shock:!d[0].halo||!d[1].steps)throw Error('Missing animation '+id)
}
;({h,w}=gifts(h,w))
function patch(a,b){
 const i=h.indexOf(a)
 if(i<0||i!==h.lastIndexOf(a))throw Error('Fortune game anchor changed: '+a.slice(0,82))
 h=h.slice(0,i)+b+h.slice(i+a.length)
}
const before=(a,b)=>patch(a,b+a),after=(a,b)=>patch(a,a+b)
before('class Avatar{',';\n'+text(path.join(__dirname,'runtime.js'))+';\n'+text(path.join(__dirname,'bridge.js'))+';\n')
after('_setLook(l){ NY27Coats.clear(this);',' FortuneEquip.clear(this);this._ftBuilding=true;')
after('dispose(){ NY27Coats.clear(this);',' FortuneEquip.clear(this);')
after('finally{ FPF=P0; try{ avMerge(this);','')
before('if(this._baked&&!this.autoBake) try{ bakeAvatar(this);','this._ftBuilding=false;FortuneEquip.sync(this);')
after('if(NY27Coats.style(silk)||','FortuneEquip.dress(silk)||')
after('function bakeAvatar(av){',' if(FortuneEquip.worn(av)){av._baked=0;return}')
after('Avatar.prototype.setAcc=function(eq){',' FortuneEquip.clear(this);')
before('CoutureVisual.hatId(eq[0])?CoutureVisual.head(this,eq[0]):','FortuneEquip.hat(eq[0])?new T.Group():')
before('eq[0]==="prismhat"||CoutureVisual.hatId(eq[0])','FortuneEquip.hat(eq[0])||')
after('if(this.glow) this.glow.position.y=1.46+this.accLift; try{ accLiftFit(this); }catch(e){}',' FortuneEquip.sync(this);')
before('this.incense.visible=!!this.hold&&this.root.visible;', 'if(this._ft16)FortuneEquip.pose(this,holding||k>.01||pray>0||throwA>0||!!this.custPose||this.act>=0||this.danceT>0||this._hop||this._moon||this.rise61||this.umb?.visible||this.innLie||this.flyCur>.3);\n    ')
after('sjUpdate(dt); fwUpdate(dt); updateSkyLanterns(dt);',' FortuneEquip.tick(dt);')
after('const SPON_RUN=new Set([','"ftwh","ftph","ftsh01","ftsh04","ftsh05","ftsh09",')
if(!h.includes('MZ_RUNHAT===2?sdSpd()')||!h.includes('av.accHead&&SPON_RUN.has(av.eq&&av.eq[0])?2:0'))throw Error('Sleigh pace changed')
before('${(idx===3&&isStyleX(i)&&!styleOwned(i))||!premOwned(idx,i)?','${FortuneEquip.pic(idx,i)}')
before('${names[i]}</button>`).join("")}</div>`;','${FortuneEquip.pic(idx,i)}')
// Backpack owns wardrobe changes. Keep new-player setup and the home closet.
before('</head>','<style>\n'+text(path.join(__dirname,'wardrobe.css'))+'\n</style>\n')
before('const folded67=new Set(["hat"]);',text(path.join(__dirname,'wardrobe.js'))+'\n')
after('keys,known,has,style,fixed,ownsStyle,','styleKey:v=>styles.get(v),')
patch('頭飾與背飾已放進背包，服裝可在「換造型」穿上。','請在背包的「頭飾」、「服裝」與「背飾」分別穿戴。')
patch('大衣在換造型的「服裝」','大衣在背包的「服裝」')
patch('在換造型的「服裝」或家中衣櫃穿上','在背包的「服裝」或家中衣櫃穿上')
patch('服裝在換造型的「服裝」或衣櫃換上','服裝在背包的「服裝」或衣櫃換上')
after('function renderLook(first){',' if(!first&&lookTab==="wear")lookTab="me";')
patch('["hair","髮型"],["wear","服裝"]];','["hair","髮型"]]; if(first)tabs.push(["wear","服裝"]);')
patch('data-act="randomLook">隨機一套','data-act="randomLook">${first?"隨機一套":"隨機造型"}')
after('if(!styleOwned(draftLook[3])) draftLook[3]=Math.floor(Math.random()*16);',
 ' if(!firstVisitPending)for(const i of [3,4,5,12,14])draftLook[i]=me.look[i];')
after('function openSheet(kind,title,html){',' if(sheetKind==="bag"&&kind!=="bag")BagWardrobe.leave(); sheet.classList.toggle("bwOpen",kind==="bag"&&bagTab==="wear");')
after('function closeSheet(){ sheet.classList.remove("peek");',' if(sheetKind==="bag")BagWardrobe.leave(); sheet.classList.remove("bwOpen");')
after('HANDLERS.bagTab=v=>{',' if(bagTab==="wear"&&v!=="wear")BagWardrobe.leave();')
patch('if(v!=="tool") bagSub="all"; openBag();','if(v!=="tool") bagSub="all"; openBag();sheetBody.scrollTop=0;')
after('function openBag(){','\n  const styles=BagWardrobe.owned();')
before('const cols=window.innerWidth>=480?5:4;', 'cnt.wear=styles.length;\n  ')
const tabs=h.split('\n').find(l=>l.includes('<div class="inv-tabs" role="tablist">')&&l.includes('tab("hat","頭飾")'))
if(!tabs)throw Error('Inventory tabs changed')
patch(tabs,'    ${tabsHTML}')
before('  const html=`<div class="inv-top"><span class="inv-coin">',[
 '  const tabsHTML=`'+tabs.trim().replace('${tab("hat","頭飾")}', '${tab("hat","頭飾")}${tab("wear","服裝")}')+'`;',
 '  if(bagTab==="wear"){openSheet("bag","背包",tabsHTML+BagWardrobe.render(styles));return}',
 ''
].join('\n'))
before('${groups.map(renderGrid67).join("")}${all.length?"":det}', '${bagTab==="all"?`<button class="bag-fold67" data-act="bagTab" data-v="wear"><span>服裝 <small>${styles.length}</small></span><span>${esc(STYLES[me.look[3]])}　›</span></button>`:""}')
// Reuse the full-body camera without setting customizing, changing presence,
// rotating the saved avatar, leaving a seat or spawning a second renderer.
before('if(!customizing){ const d=wrapA(camYaw-meAv.rotY);','const bagFit=BagWardrobe.active()&&!customizing&&!LAKE.on&&!fwView&&!window.GODCAM;\n  ')
patch('if(!customizing){ const d=wrapA(camYaw-meAv.rotY);','if(!customizing&&!bagFit){ const d=wrapA(camYaw-meAv.rotY);')
patch('if(customizing){\n    if(pvSpin>0){','if(customizing||bagFit){\n    if(!bagFit&&pvSpin>0){')
patch('let freeH=H, freeTop=64, offX=0, offY=0;', 'let freeH=H, freeTop=bagFit?98:64, offX=0, offY=0;')
patch('const face=pvMode==="face"; const subj=face?.9:1.55;', 'const face=!bagFit&&pvMode==="face"; const subj=bagFit?1.88*meAv.root.scale.y:face?.9:1.55;')
patch('fy=face?.97:.66; if(meAv.label) meAv.label.visible=false; pitch=face?.02:.06; yaw=meAv.rotY+pvYaw;',
 'fy=bagFit?meAv.root.position.y+.86*meAv.root.scale.y:face?.97:.66; if(!bagFit&&meAv.label) meAv.label.visible=false; pitch=face?.02:.06; yaw=meAv.rotY+(bagFit?BagWardrobe.angle(dt):pvYaw);')
h=require('./facepics.cjs')(h)

for(const [,s] of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(s)
new vm.Script(w.replace(/^import .*$/gm,'').replace('export default {','const __builtWorker={').replaceAll('export class ','class '))
fs.writeFileSync(page,h)
fs.writeFileSync(server,w)
console.log('Fortune16: 3 chair bundles, 12 items, 6 sleigh hats, 15 alpha icons, 3 effects')
