# which piece belongs to which model on the viewing page → mods.json
import json,re
src=open('gallery.py').read(); i=src.index('lots='); j=src.index('items=[]'); O='/home/claude/work/opt/'
exec("import json,os\n"+src[i:j])
X=json.load(open('ext.view.json')); IT=json.load(open('gal2/items.json')); NM={x['g']:x for x in IT if 'g' in x}; M=json.load(open('e_meta.json')); S={o['g']:o for o in json.load(open('simp.json'))}; empty=set(json.load(open('empty.json')))
def keyof(o):
  x,y,z=o['box'][:3]; b=lot(x,z); return b
MOD={}; order=[]
def lots_of(o):
  # a merged piece can be the walls of two or three neighbours: it belongs to each of them
  x,z=o['box'][0],o['box'][2]; w,d=o['box'][3],o['box'][5]; x0,x1,z0,z1=x-w/2,x+w/2,z-d/2,z+d/2; R=[]
  for k,kd,lx,lz,lw,nm in lots:
    if lx is None or not lw: continue
    ov=min(x1,lx+lw/2)-max(x0,lx-lw/2)
    if ov>.55*lw and z0-1<lz+(4 if lz>-77 else -4) <z1+1 and w<30: R.append((k,kd,nm,ov))
  return R
def mod(k,a,n):
  if k not in MOD: MOD[k]={'k':k,'a':a,'n':n,'parts':[]}; order.append(k)
  return MOD[k]
SN=['偏殿 財神爺','偏殿 月下老人']
def sd(q,o):
  if q!='側殿': return 'in'+q,'廟',q
  x,_,z=o['box'][:3]
  if abs(x)<12: return 'in側殿','廟','側殿 兩邊共用'
  q={(1,0):'文昌殿 文昌帝君',(-1,0):'福德祠 福德正神',(1,1):SN[0],(-1,1):SN[1],(1,2):'太歲殿 斗姥元君',(-1,2):'地藏殿 地藏王菩薩'}[(1 if x>0 else -1, 0 if z>0 else 1 if z>-25 else 2)]; return 'in'+q,'廟',q
def place(o):
  if '/Scene/' in o['p'] and 'temple interiors' in o['p']:
    x,y,z=o['box'][:3]; return sd('側殿' if abs(x)>=12 else '後殿' if z<-30 else '正殿',o)
  a,n=name(o); 
  if a=='廟':
    if n in ('廟身大型構件','屋頂瓦片','屋頂剪黏雙龍','廟外觀構件','廟的外牆'): return 'ext','廟','整座廟的外觀'
    for q in ('正殿','後殿','側殿'):
      if n.startswith(q): return sd(q,o)
    if n in ('殿內青石磚','中庭走道內部擺設與裝修') or n.startswith('求籤'): return 'floor','廟','中庭、殿內地板與籤筒'
    return n,'廟',n
  if a=='街':
    if n=='老街店面' and o['t0']<600: return 'planter','街','老街盆栽'
    if n in ('民宅','老街店面'): b=keyof(o); return 'lot'+str(b[3]) if b and b[3] else f'lot{round(o["box"][0]/6)}_{round(o["box"][2]/8)}','街',n
    return n,'街',n
  if a=='禪':
    if n.startswith('禪房 '): return 'inn','禪','靜思禪房（一樓、二樓）'
    if n.startswith('衣漾'): return 'cloth','禪','衣漾服飾的衣服'
    return n,'禪',n
  if a=='沙': return n,'沙',n.replace('沙灘椅傘與海邊店家','沙灘椅傘、椰子樹與海邊店家')
  if n in ('山頂帳篷','營火原木椅與野餐桌椅','山頂滑翔傘跳台與風向袋'): return 'top','林','山頂帳篷、營火與跳台'
  return n,'林',n
ctx=[]; skip=0; prim={}; more=[]
for i,m in enumerate(X['ML']):
  g=m['g']; mt=X['MM'][m['m'][0]]; b=m['b']
  if None in b: continue
  o={'p':m['p'],'box':[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2,b[3]-b[0],b[4]-b[1],b[5]-b[2]],'t0':(M['geos'][g]['ix'] or M['geos'][g]['n'])//3}
  if g in empty or not mt['v']: continue
  if g in NM:
    o['t0']=S[g]['t0']; k,a,n=place(o); nm=NM[g]['n']; q={'i':i,'g':g,'n':nm,'w':NM[g]['w'],'o':1}; mod(k,a,n)['parts'].append(q); prim[i]=k
    if a=='街' and '老街' in o['p'] and n!='天后大廈': more.append((i,o,k,q))
  else: ctx.append((i,o))
def lotkey(k,kd,nm): return nm if nm and nm in MOD else 'lot'+str(k)
for i,o,k,q in more:
  for lk,kd,nm,ov in lots_of(o):
    t=nm if nm in MOD else 'lot'+str(lk)
    if t!=k and t in MOD and all(p['i']!=i for p in MOD[t]['parts']): MOD[t]['parts'].append({**q,'x':1})
for i,o in ctx:
  m=X['ML'][i]; mt=X['MM'][m['m'][0]]; p=o['p']
  if mt['t']=='ShaderMaterial' or not m['v'] or re.search('參道櫻花|視距區|絨草|短草|光暈|暖光|甘露池|狐狸',p) or not p or (mt['t']=='MeshBasicMaterial' and mt['tr']): skip+=1; continue
  k,a,n=place(o)
  if k in MOD: MOD[k]['parts'].append({'i':i,'g':m['g'],'o':0})
  else: skip+=1
LX={('lot'+str(l[0])):l for l in lots}; LN={l[5]:l for l in lots if l[5]}
R=[]; hn=0; sn=0
order=[k for k in order if k!='lot12_-10'] # its two halves are shown with 一粥七天 and 照相館
for k in order:
  d=MOD[k]
  if d['n']=='民宅': hn+=1; d['n']=f'民宅 第 {hn} 棟'
  if d['n']=='老街店面': sn+=1; d['n']=f'老街店面 第 {sn} 間'
  l=LX.get(k) or LN.get(k)
  if l and l[2] is not None and l[4]: d['fx']=[round(l[2]-l[4]/2-.7,2),round(l[2]+l[4]/2+.7,2)]; d['fz']=[l[3]-4.2,l[3]+4.2]; d['sz']=1 if l[1]=='shop' else 0
  if k=='lot10_-11': d['n']='中藥行旁的空店面'; d['fx']=[57.4,64]; d['fz']=[-85.2,-76.8]; d['sz']=1
  if k=='老街整排共用構件': d['n']='老街整排的窗玻璃'
  fd={'家具行':3,'元氣早餐店':3,'書店':3,'飲料店':3,'雜貨店':0,'花店':0,'收藏家小屋':3,'釣具行':2,'美琪冰店':2,'中藥行':2,'一粥七天':2,'照相館':2,'美容院':2,'中藥行旁的空店面':2}.get(d['n'])
  if fd is not None: d['fd']=fd
  if k=='planter': d['fp']=1
  if k.startswith('in') and k!='inn': bx=X['ML'][d['parts'][0]['i']]['b']; cx=(bx[0]+bx[3])/2; d['dir']=[.12,.04,1] if not(abs(cx)>=20) else [-1 if cx>0 else 1,.08,.22]
  R.append(d)
json.dump(R,open('mods.json','w'),ensure_ascii=False); print(len(R),'skipped ctx',skip,'parts',sum(len(d['parts']) for d in R),'opt',sum(p['o'] for d in R for p in d['parts']))
for d in R[:200]:
  f=sum((M['geos'][p['g']]['ix'] or M['geos'][p['g']]['n'])//3 for p in d['parts']); print(d['a'],d['n'],len(d['parts']),sum(p['o'] for p in d['parts']),round(f/1e4,1),end=' | ')
