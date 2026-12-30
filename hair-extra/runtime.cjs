'use strict'
// Run code extracted from the real assembled client. Stub scenery, UI and
// unrelated data tables only. Both codecs, LIFE, GXL, fitting & presence are live.
module.exports=function runtime(h){
  const all=h.split('\n')
  function line(s,n=1){
    const i=all.findIndex(x=>x.startsWith(s))
    if(i<0)throw Error('Missing '+s)
    return all.slice(i,i+n).join('\n')
  }
  function through(a,b){
    const i=h.indexOf(a),j=h.indexOf(b,i+a.length)
    if(i<0||j<i)throw Error(a+' .. '+b)
    return h.slice(i,h.indexOf('\n',j))
  }
  return `
const noop=()=>{}, save=noop, saveBag=noop,markDirty=noop, cleanName=x=>x, myLabel=noop, SP_NAME='x', SP_OLD='y', PrismGift={outfit:x=>x},
  me={name:'小盞',no:315,look:Array(19).fill(0)}, empty=()=>Array(12).fill(null),
  bag={coins:88123,items:{fu:2},poems:[12,30],snk:{drink:5},lf:{own:{},inv:[],fish:{},bait:Array(20).fill(0)},pfit:{r:{}}},
  L={},LIFE=L,LF=()=>bag.lf,GD2=()=>({seed:{},crop:{},beds:empty(),beds2:empty(),beds3:empty()}),
  SEEDS=[['p']],NPCS=[{id:'n'}], FISH=[{id:"fish",sz:[10,20]}],ACC_IDS=Array.from({length:79},(_,i)=>'a'+i),
  accState=()=>({owned:{a78:1}}),ROOMX=null,DQ={pack:()=>[[1,1]],unpack:get=>({ok:get(1)}),title:noop},TRICKS=[],Dye55={custom:n=>Number.isInteger(n)&&n>=16&&n<=16777231},
  SilkV2={shopStyle:()=>true,has:()=>false},EYE_DROP=()=>false,CoutureGift={fixed:()=>false},
  SKIN=Array(8),STYLES=Array(89),OUTFIT=Array(9),HATS=Array(20),EYES=Array(90),MOUTHS=Array(90),EXTRA=Array(8),GEAR=Array(8),NOSES=Array(12),
  sheetKind='',myEq=()=>[],HANDLERS={},kindOf=()=>'h',SLOT={h:[1,25]},priceOf=()=>10,OWN=()=>bag.lf.own,
  owned2=()=>false,fuWorn=noop,threadOn=noop,meAv={rotY:0,headGoal:0,setLook:noop,setName:noop,setAmulet:noop,setThread:noop},
  presenceGoal=()=>[0,0],MZ_VER=1,SPH=()=>false,customizing=false,chairHidden=false,ISL={on:false},umbMine=noop,
  myBow=0,myJiao=0,myBurn=0,myOffers=0,myWhip=0,myMsg=0,myChat=0,myPlant=0,myGF=0,myFx=0,myWish=0,mySj=0,mySparkler=0,
  myShow=0,myFwShow=0,myEmo=0,myAct=0,mySL=0,myMassSL=0,myFly=0,myCs=0,INN={},MO={},SIZE={},HAIR2_WAIT=new Set(),CUR_AV=null;
let draftLook=null;
${through('const HAIRS=','const HAIR_PRESET_COLOR=')}
${line('const HEADS=')}
${line('const LOOK_RANGE=')}
${line('function sanitizeLook(')}
${line('const ownHas=(b,')}
${line('const ownKey=')}
${line('const OWN_N=')}
${through('L.pack=put=>','g[K]=o[K]')}
const GXL=[${line('  ["hst",')}];
${through('L.giftCats=','L.giftApply=')}
${through('const SNACK_KEYS=','return {look,coins:')}
${line('function applySnap(',3)}
${line('HANDLERS.lfBuy=')}
${line('function presencePayload(')}
${line('const PF_R=')}
${line('const PF2_R=')}
${line('function pfClean(')}
${line('function pf2Clean(')}
${line('function pfWorn(',4)}
${line('function pfHair(',2)}
${line('function pfSet(')}
${line('const PF_HAT_ROWS=')}
${line('const FIT2=')}
${line('const FIT2_KEYS=',3)}
${line('const hairDyed=')}
${line('const HAIR3={}',5)}
${line('const HEAD2=',6)}
${line('function buildHair(').split('if(v>=HAIR2_AT)')[0]}}
return {hairReceive:typeof hairReceive==="function"?hairReceive:noop,me,bag,L,meAv,HAIRS,HAIR3_AVG,HAIR3,HEAD2,FIT2,lookCode,readCode,applySnap,sanitizeLook,canWearHairC,localHairC,premOwned,isHairCGift,
  hairWire:typeof hairWire==='function'?hairWire:l=>l,model:typeof hairModel==='function'?hairModel:x=>x,HAIR3_AT,
  HANDLERS,presencePayload,pfHair,myPf2,pfSet,pf2Clean,PF2_R,PF_HAIR_ROWS,dyeGain,dyeSteps,hairOwn,buildHair,head2Dress,hair3Load,head2Load}
`
}
