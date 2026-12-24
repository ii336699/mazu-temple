# every changed piece: pictures before / after → gal/sNN.jpg (tiles 480x240, one under another) + gal/items.json
import json,cv2,numpy as np,os,glob,sys
TAG=sys.argv[1]; O='/home/claude/work/opt/'; os.makedirs(O+'gal',exist_ok=True); [os.remove(f) for f in glob.glob(O+'gal/*')]
S={str(o['g']):o for o in json.load(open(O+'simp.json'))}; A=json.load(open(O+f'ab_{TAG}.json')); lots=json.loads(open('/home/claude/work/live/in/lots.out').read())[1] if os.path.exists('/home/claude/work/live/in/lots.out') else json.load(open(O+'lots.json')); json.dump(lots,open(O+'lots.json','w')) if False else None
def lot(x,z):
  b=None
  for k,kd,lx,lz,w,nm in lots:
    if lx is None: continue
    dx=abs(x-lx)-w/2; dz=abs(z-lz)
    if dx<1.2 and dz<7.5 and (b is None or dz+max(dx,0)<b[0]): b=(dz+max(dx,0),kd,nm,k)
  return b
HO={}
def name(o):
  p=o['p']; q=p.split('/'); x,y,z=o['box'][:3]; w,h,d=o['box'][3:]; last=q[-1]
  if '老街與天后大廈' in p:
    if last!='老街與天后大廈': return '街',last.replace('・',' ')
    if abs(x-62)<14 and abs(z+59)<14: return '街','天后大廈'
    if max(w,d)>26: return '街','老街整排共用構件'
    b=lot(x,z)
    if b: return '街',(b[2] or ('民宅' if b[1]=='house' else '老街店面'))
    return '街','街道擺設與圍牆' if h<3.2 else '老街房屋'
  if '禪房' in p or '禪堂' in p:
    if '/cloth/' in p: return '禪','衣漾服飾 '+last
    if '香客樓' in p: return '禪','禪房'+(' 二樓' if y>5 else ' 一樓')
    return '禪','禪堂庭院' if '禪堂' in p else '禪房街'
  if '沙灘' in p or 'continuous_ground' in p:
    if last=='沙灘地面': return '沙','沙灘地面'
    if 'continuous_ground' in p: return '沙','廟埕與小鎮地面'
    return '沙','沙灘椅傘與海邊店家' if h>2.2 or o['t0']<20000 else '沙灘植物與小物'
  if '北岸森林' in p or '天后山' in p:
    if '連續地形' in p: return '林','山坡與步道地形'
    if '山頂帳篷' in p: return '林','山頂帳篷'
    return '林',last.replace('｜',' ').replace('V24 ','').replace('・',' ')
  if last=='剪黏雙龍': return '廟','屋頂剪黏雙龍'
  if '連續外牆' in p: return '廟','廟的外牆'
  if last=='廟埕許願櫻': return '廟','廟埕許願櫻'
  if 'exterior shell' in p: return '廟','廟外觀構件'
  if 'V24 temple interiors' in p:
    if last!='V24 temple interiors': return '廟',last.replace('・',' ')
    r='正殿' if z>-15 and abs(x)<12 else '後殿' if z<-30 and abs(x)<12 else '側殿' if abs(x)>=12 else '中庭走道'; return '廟',r+'內部擺設與裝修'
  if last.startswith('天后宮・'): return '廟','屋頂瓦片' if y>5 and o['t0']>30000 else '廟身大型構件'
  return '廟',last.replace('・',' ')
items=[]; tiles=[]
def add(area,nm,t0,t1,imgs,w,extra=''):
  items.append({'a':area,'n':nm,'x':int(round(t0)),'y':int(round(t1)),'k':len(imgs),'w':round(w*100,2),'e':extra,'_':imgs})
for g,R in A.items():
  if not isinstance(R,list) or not R: continue
  o=S[g]
  if not (o['t2']<o['t0']*.94 or any(any(c['lev']) for c in o['C'])): continue
  k=sorted(range(len(R)),key=lambda i:-R[i]['d'][0]); pick=[k[0]]+[i for i in range(len(R)) if i!=k[0]]; 
  ims=[]
  for i in pick[:4]:
    a,b=[cv2.imread(f'{O}ab/{TAG}_{g}_{i}{c}.jpg') for c in 'ab']; ims.append(np.hstack([cv2.resize(a,(240,240),interpolation=cv2.INTER_AREA),cv2.resize(b,(240,240),interpolation=cv2.INTER_AREA)]))
  a,n=name(o); far=min(sum((next((c['lev'][q][1] for q in (3,2,1,0) if c['lev'][q]),c['L0'][1])) for c in o['C'])/3,o['t2']); add(a,n,o['t0'],o['t2'],ims,R[k[0]]['d'][0],int(far) if far<o['t2']*.8 else '')
# GLB
GN=json.load(open(O+'glbnames.json'))
for f in sorted(glob.glob(O+'glbab/*.json')):
  b=os.path.basename(f)[:-5]
  if b not in GN: continue
  R=json.load(open(f)); whole=b in ('headwear__HanamiWalkLite','headwear__LunariaGlowLite','twin-ravens__TwinRavens'); info=GN[b]
  if whole: R=R[:1]
  for i,r in enumerate(R):
    if not whole and r['b']>r['a']*.94: continue
    p=O+f'glbab/{b}_{i}{"w" if whole else ""}.jpg'; im=cv2.imread(p); c=im.shape[0]//2; T=[]
    for v in (0,2,4,1,8) if not whole else (0,1,2,4): r0,c0=divmod(v,5); t=im[r0*c:(r0+1)*c,c0*2*c:(c0+1)*2*c]; T.append(cv2.resize(t,(480,240),interpolation=cv2.INTER_AREA))
    nm=info['n'][i] if isinstance(info['n'],list) else info['n'].get(r['nm'],r['nm']) if isinstance(info['n'],dict) else info['n']+(f' {i+1}' if len(R)>1 else ''); add(info['a'],nm,info.get('t0',r['a']) if whole else r['a'],info.get('t1',r['b']) if whole else r['b'],T,r['worst'])
# people, hair, lanterns
for f in sorted(glob.glob(O+'misc/*.json')):
  b=os.path.basename(f)[:-5]; r=json.load(open(f)); ims=[np.hstack([cv2.resize(cv2.imread(f'{O}misc/{b}_{i}{c}.jpg'),(240,240),interpolation=cv2.INTER_AREA) for c in 'ab']) for i in range(min(5,len(r['R'])))]
  if b.startswith('npc'): add('人',f'路人 {int(b[3:])+1}（一次畫完）',r['t0'],r['t1'],ims,max(r['R']),f"{r['c0']} 件 → {r['c1']} 件")
  elif b.startswith('hair'): add('人','髮型底層 '+b[4:],r['t0'],r['t1'],ims,max(r['R']))
  else: add(r.get('a','廟'),r['n'],r['t0'],r['t1'],ims,max(r['R']),r.get('e',''))
# number the ones with the same name
C={}; [C.__setitem__(i['n'],C.get(i['n'],0)+1) for i in items]; N={}
for i in items:
  if C[i['n']]>1: N[i['n']]=N.get(i['n'],0)+1; i['n']+=f" {N[i['n']]}"
# sprites: about 26 tiles each
fi=0; cur=[]; 
def flush():
  global fi,cur
  if not cur: return
  T=[t for i in cur for t in i['_']]; cv2.imwrite(f'{O}gal/s{fi:03d}.jpg',np.vstack(T),[cv2.IMWRITE_JPEG_QUALITY,80]); n=len(T); q=0
  for i in cur: i['f']=fi; i['o']=q; i['m']=n; q+=len(i['_']); del i['_']
  fi+=1; cur=[]
for i in items:
  if cur and (sum(len(q['_']) for q in cur)+len(i['_'])>26 or cur[-1]['a']!=i['a']): flush()
  cur.append(i)
flush(); json.dump(items,open(O+'gal/items.json','w'),ensure_ascii=False); import collections
print(len(items),collections.Counter(i['a'] for i in items),fi,sum(os.path.getsize(f) for f in glob.glob(O+'gal/*.jpg'))//1024,'KB'); print(sum(i['x'] for i in items),sum(i['y'] for i in items),max(i['w'] for i in items)); print(collections.Counter(i['n'].rstrip('0123456789 ') for i in items).most_common(70))
