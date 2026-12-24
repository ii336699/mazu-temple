import json,base64,os
TAG=os.environ['TTAG']; OUT='/home/claude/work/opt/truth/'; os.makedirs(OUT,exist_ok=True)
for i in range(60):
  if E('(MZ_MAPX.lodN!=null||!!window.__NOLOD)&&MZ_MAPX.st==="ok"'): break
  time.sleep(3)
time.sleep(60)
INF=json.loads(E(open('/home/claude/work/live/truth.js').read().strip())); lm=INF[-1]; print(INF[:-1],len(lm))
SP=[[l[0],l[2],l[3],l[4][0],l[4][1],l[5] or 0,1.6] for l in lm if l[4]]
SP+=[['plaza2',0,42,0,10,.02,1.8],['hall2',0,9,0,-14,-.02,1.8],['sideL',-17,8,-22,-6,0,1.7],['sideR',17,8,22,-6,0,1.7],['rear2',0,-33,0,-47,-.03,1.7],['court',0,-20,0,-31,-.05,1.7],['street2',30,-77,60,-77,0,1.7],['street3',82,-77,40,-77,0,1.7],['alley',68,-88,60,-84,0,1.6],['roof1',18,40,0,5,.25,16],['roof2',-30,-10,0,-20,.3,14],['xmas',45,-97,45,-88,0,1.7],['zen',30,-10,38,-10,0,1.7],['zen2',30,-28,37,-28,0,1.7],['bridge2',29,-120,29,-160,0,1.8]]
for nm,tod in (('day',.12),('night',.7)):
  E(f'gameAsleep=false; window.MZ_TOD={tod}; window.MZ_WX="clear"; 1'); time.sleep(70)
  for s in SP:
    try: r=json.loads(E(f'TR({",".join(json.dumps(v) for v in s[1:])})'))
    except Exception as e: print(s[0],str(e)[:120]); continue
    open(f'{OUT}{TAG}_{nm}_{s[0]}.jpg','wb').write(base64.b64decode(r[1])); print(nm,s[0],r[0])
