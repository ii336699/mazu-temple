'use strict'
const fs=require('node:fs'),path=require('node:path')
module.exports=function coutureAvatar(h){
  function patch(anchor,replacement){
    const i=h.indexOf(anchor)
    if(i<0||h.lastIndexOf(anchor)!==i)throw Error('Couture avatar anchor changed: '+anchor)
    h=h.slice(0,i)+replacement+h.slice(i+anchor.length)
  }
  const script='<script src="./prism-v13.js"></script>'
  patch(script,script+'\n<script src="./couture-v1/raven/TwinRavens.js"></script>\n<script src="./couture-v1/set.js"></script>')
  patch('class Avatar{',fs.readFileSync(path.join(__dirname,'visual.js'),'utf8')+'\nclass Avatar{')
  for(const key of ['_setLook(l)','dispose()']){
    patch(key+'{ PrismVisual.clear(this);',key+'{ CoutureVisual.clear(this); PrismVisual.clear(this);')
  }
  patch('if(silk===76||original||SilkV2.shopStyle(silk)){l=l.slice();',
    'if(CoutureVisual.style(silk)||silk===76||original||SilkV2.shopStyle(silk)){l=l.slice();')
  patch('if(silk===76)PrismVisual.gown(this);',
    'if(CoutureVisual.style(silk))CoutureVisual.outfit(this,silk);else if(silk===76)PrismVisual.gown(this);')
  patch('PrismVisual.sync(this,eq);','PrismVisual.sync(this,eq);CoutureVisual.sync(this,eq);')
  patch('this.accHead=eq[0]==="prismhat"?PrismVisual.head(this):buildAccHead(eq[0]);',
    'this.accHead=CoutureVisual.hatId(eq[0])?CoutureVisual.head(this,eq[0]):eq[0]==="prismhat"?PrismVisual.head(this):buildAccHead(eq[0]);')
  patch('if(eq[0]==="prismhat"){','if(eq[0]==="prismhat"||CoutureVisual.hatId(eq[0])){')
  const args='this,w,stride,holding||k>.01||pray>0||throwA>0||!!this.custPose||this.act>=0||this.danceT>0||this._hop||this._moon||this.rise61||this.umb?.visible||this.innLie||this.flyCur>.3'
  const tick='PrismVisual.tick('+args+');'
  patch(tick,tick+'\n    if(this._coutureHat||this._coutureBack||this._coutureCloth)CoutureVisual.tick('+args+');')
  return h
}
