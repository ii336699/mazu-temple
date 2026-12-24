# textures and the list for the viewing page
import json,base64,io,os
from PIL import Image
O='/home/claude/work/opt/'; V=O+'view2/'; X=json.load(open(O+'ext.view.json')); U=json.load(open(O+'view_tex.json')); XT=json.load(open(O+'view_xt.json')); T={}; tot=0
def put(name,u):
  global tot
  im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))); a=im.convert('RGBA'); al=a.getextrema()[3][0]<250; im=a if al else a.convert('RGB'); im.save(V+name+'.webp',quality=86,method=4); tot+=os.path.getsize(V+name+'.webp')
for t in U:
  e=X['T'][t]; put(f't{t}',e['u']); T[str(t)]={'f':f't{t}','rs':e['rs'],'rt':e['rt'],'rp':e['rp'],'of':e['of'],'ro':e['ro'],'fy':e['fy'],'en':e['en']}
for i,e in enumerate(XT): put(f'x{i}',e['u']); T[f'x{i}']={'f':f'x{i}','rs':1001,'rt':1001,'rp':[1,1],'of':[0,0],'ro':0,'fy':e['fy'],'en':3001}
I=json.load(open(O+'view_idx.json')); L=[]
for i in I: L.append({'a':i['a'],'n':i['n'],'f':i['f'],'k':i['k'],'x':round(i['x']),'y':round(i['y']),'z':round(i['z']),'w':round(i['w'],2),'q':i['q'],'b':i['b'],**({'d':i['d']} if i.get('d') else {}),**({'sp':i['sp']} if i.get('sp') else {}),**({'cl':i['cl']} if i.get('cl') else {}),**({'far':1,'cnt':i['cnt']} if i.get('far') else {})})
import glob
GN=json.load(open(O+'glbnames.json'))
for b,info in GN.items():
  R=json.load(open(O+f'glbab/{b}.json')); s=b.replace('__','/'); A='/'+('hats8b' if b=='hats8' else s)+'.glb'; B='/'+s+'-ph.glb'; whole=isinstance(info['n'],str)
  if whole: L.append({'a':info['a'],'n':info['n'],'ga':A,'gb':B,'x':info.get('t0') or round(sum(r['a'] for r in R)),'y':info.get('t1') or round(sum(r['b'] for r in R)),'w':round(max(r['worst'] for r in R)*100,2),'q':1}); continue
  for i,r in enumerate(R):
    if r['b']>r['a']*.94: continue
    n=info['n'][i] if isinstance(info['n'],list) else info['n'].get(r['nm'],r['nm'])
    L.append({'a':info['a'],'n':n,'ga':A,'gb':B,'nd':r['nm'],'x':round(r['a']),'y':round(r['b']),'w':round(r['worst']*100,2),'q':1})
OR='廟街禪沙林頭戲燈人'; L.sort(key=lambda i:OR.index(i['a']) if i['a'] in OR else 99)
def key(i): return (OR.index(i['a']), 1 if i['n'].startswith('民宅') else 0)
L.sort(key=key)
for k,i in enumerate(L): i['i']=k
json.dump({'t':T,'l':L},open(V+'list.json','w'),ensure_ascii=False,separators=(',',':')); print(len(L),'models, textures',len(T),tot//1024,'KB'); 
