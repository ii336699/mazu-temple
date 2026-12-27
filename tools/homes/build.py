"""把這個資料夾的零件組成遊戲用的 public/v35/town/homes.js。改完任何一個零件就跑：python3 tools/homes/build.py"""
import os,json,subprocess
H=os.path.dirname(os.path.abspath(__file__)); r=lambda f:open(os.path.join(H,f),encoding='utf-8').read()
P=[r(f) for f in ('rounded.js','kit.js','patterns.js','designs.js','roofs.js','yard.js')]
P+=[r('trees.js').replace('/*FORESTCOPY*/',r('forest-copy.js'),1),r('money.js'),r('core.js').replace('/*PLOTS*/',r('plots.json').strip(),1).replace('/*MATS*/',r('mats.js'),1),r('town.js'),r('gather.js'),r('editor.js').replace('/*CSS*/',json.dumps(r('editor.css'),ensure_ascii=False),1)]
API="return{Town,Gather,Editor,ENV,PLOTS,TIER,SIZES,plan,roomParts,roomBlocks,roomRects,LAYR,layOf,roomArea,priceOf,LOAN_DAYS,WARN,GWOOD,GSTONE,GW1,GS1,has:l=>AT.has(l),starter:(l,t)=>encode(starter(AT.get(l),t)),basic:(l,t)=>encode(basic(AT.get(l),t)),norm:(c,l)=>{const o=decode(c,PLOTS[AT.get(l)]);return o?encode(o):'';},valid:(c,l)=>{try{return!!decode(c,PLOTS[AT.get(l)]);}catch(e){return false;}},cost:(c,l)=>cost(decode(c,PLOTS[AT.get(l)])),owe:(c,l,bk)=>owe(decode(c,PLOTS[AT.get(l)]),bk),grant:(c,l,bk)=>grant(decode(c,PLOTS[AT.get(l)]),bk),refit:(c,l,t)=>{const p=PLOTS[AT.get(l)],o=decode(c,p);if(!o)return null;const n=o.it.length;o.s=t;fit(o,p);return{code:encode(o),lost:n-o.it.length};}};"
o="/* 自動產生：零件在 tools/homes/，改那邊再跑 build.py，不要直接改這個檔 */\nwindow.MZ_HOMES=function(T,opt){'use strict';\nconst GL1=!!(opt&&opt.gl1);\n"+'\n'.join(P)+'\n'+API+'\n};\n'
out=os.path.join(H,'..','..','public','v35','town','homes.js'); open(out,'w',encoding='utf-8').write(o)
print(len(o.encode())//1024,'KB'); x=subprocess.run(['node','--check',out],capture_output=True,text=True); print(x.stderr[:900] or 'OK')
