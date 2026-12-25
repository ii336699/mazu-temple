'use strict'
const fs=require('node:fs'), path=require('node:path')
module.exports=function installPrismAvatar(h){
  function patch(anchor,replacement) {
    const at=h.indexOf(anchor)
    if(at<0 || at!==h.lastIndexOf(anchor)) throw Error('Prism avatar anchor changed: '+anchor)
    h=h.slice(0,at)+replacement+h.slice(at+anchor.length)
  }
  patch('class Avatar{', fs.readFileSync(path.join(__dirname,'visual.js'),'utf8')+'\nclass Avatar{')
  patch('_setLook(l){ SilkV2.clear(this);','_setLook(l){ PrismVisual.clear(this); SilkV2.clear(this);')
  patch('dispose(){ SilkV2.clear(this);','dispose(){ PrismVisual.clear(this); SilkV2.clear(this);')
  // Build the game's normal fallback rig underneath the bespoke fabric.
  patch('if(original||SilkV2.shopStyle(silk)){l=l.slice();','if(silk===76||original||SilkV2.shopStyle(silk)){l=l.slice();')
  patch('if(original)Originals.fit(this,silk,','if(silk===76)PrismVisual.gown(this);else if(original)Originals.fit(this,silk,')
  patch('if(this.back59?.parent)this.back59.parent.remove(this.back59);',
    'PrismVisual.sync(this,eq);\n  if(this.back59?.parent)this.back59.parent.remove(this.back59);')
  patch('this.accHead=buildAccHead(eq[0]);',
    'this.accHead=eq[0]==="prismhat"?PrismVisual.head(this):buildAccHead(eq[0]);')
  patch('if(this.accHead.userData.bald){ const all=',`if(eq[0]==="prismhat"){
      this.baldHid=this.head.children.filter(o=>o.visible&&o.name.startsWith('hat-'));
      this.baldHid.forEach(o=>o.visible=false);
    } else if(this.accHead.userData.bald){ const all=`)
  // Apply updates after character actions, before final incense and hand placement.
  patch('if(this._silk)this._silk.pose();this.incense.visible=',
    'if(this._silk)this._silk.pose();\n    if(this._prismHat||this._prismBack||this._prismGown)PrismVisual.tick(this,w,stride,holding||k>.01||pray>0||throwA>0||!!this.custPose||this.act>=0||this.danceT>0||this._hop||this._moon||this.rise61||this.umb?.visible||this.innLie||this.flyCur>.3);\n    this.incense.visible=')
  return h
}
