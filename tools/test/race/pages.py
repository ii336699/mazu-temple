"""三個真網頁一起比（正常／時鐘快 100 秒／每一關中途掉線再回來）＋一個報名了沒來的人，最後比對三邊的名次。
準備：pip install playwright --break-system-packages；mkdir -p /tmp/mt && npm i --prefix /tmp/mt three@0.128 pinyin-pro@3.26 ws；電腦要有 google-chrome
跑法：K=2.5 python3 tools/test/race/pages.py bump,chairs,draw（K＝時間快轉幾倍；一次五六關，約 7 分鐘，不要同時跑兩個，記憶體不夠）"""
from pg import *
import re
GAMES=sys.argv[1].split(',');OPT=dict(a.split('=') for a in sys.argv[2:])
END=dict(race=330,frog=330,draw=150,quiz=280,rps=280,boat=100,tug=90,guess=160,mole=90,jiao=90,math=125,redlight=115,rope=105,dance=145,fartfly=105,poop=105,stack=75,chairs=330,fishboat=105,bump=90,ropewalk=115)
PS=[]
for nm,sk in (('阿正',0),('快鐘',100000),('掉線',-45000)):   # 一頁一頁開，三頁同時讀取記憶體會不夠
    x=Page(nm,skew=sk);print(nm,'載入',round(x.ready()),flush=True);x.p.evaluate(open(os.path.join(HERE,'driver.js')).read());PS.append(x)
A,B,C=PS
o=0;L=[]
for g in GAMES: L.append(f'{g}:{o}');o+=END[g]+30
rc=api('/__open?wait=40&cb='+','.join(L))
for x in PS: x.ev(f'MZ_RACE.info({json.dumps(rc)})')
time.sleep(1.5/K+.5)
for x in PS: x.ev('MZ_RACE.join()')
api('/__ghost?n=1');api('/__ghost?n=2&off=1') if False else None
time.sleep(1);print([x.p.evaluate('()=>__st()') for x in PS],flush=True)
REJ=OPT.get('rejoin','1')=='1';did=set();shots=set(OPT.get('shot','').split(','));sd=set();cur=None;t0=time.time();lastp=0
CUT="(()=>{const S=MZ_RACE.S;if(!S.o)return 0;(S.o.softClose||S.o.cancel)();S.o=null;S.rs={};S.rsId='';S.go=null;const w=S.ws;if(w){w.onclose=null;w.close();}S.ws=null;S.ckB=null;return 1})()"
while time.time()-t0<float(OPT.get('max','1500')):
    st=api('/__state');e=(st['now']-st['start'])/1000;gid=st['id'];g=GAMES[st.get('ci') or 0]
    if gid!=cur: cur=gid;print(f'--- {gid} {g}',flush=True)
    if time.time()-lastp>8:
        lastp=time.time();s=[x.p.evaluate('()=>__st()') for x in PS];print(f"{g} {e:.0f}s 名單{len(st.get('go') or [])} "+' ／ '.join(f"{q['g']}{'觀' if q['spec'] else ''}{'' if q['open'] else '(沒開)'} {q['T']}・{q['P']}" if q else '-' for q in s),flush=True)
    if REJ and e>(OPT.get('at') and float(OPT['at']) or 12) and gid not in did: did.add(gid);print('  掉線者斷線',C.ev(CUT),flush=True)
    for w in shots:
        if w and (gid,w) not in sd and e>float(w): sd.add((gid,w));[x.shot(f'/tmp/sh_{g}_{w}_{i}.png') for i,x in enumerate(PS)]
    R=[x.p.evaluate('()=>__res') for x in PS];lastid=rc['id']+(f"-{len(GAMES)-1}" if len(GAMES)>1 else '')
    if all(lastid in r for r in R): break
    time.sleep(.5)
time.sleep(3/K+.6);R=[x.p.evaluate('()=>__res') for x in PS];bad=0
N=lambda r:[re.sub('（你）','',q) for q in r['rows']]
for i,g in enumerate(GAMES):
    k=rc['id']+(f'-{i}' if len(GAMES)>1 else '');r=[x.get(k) for x in R]
    if not all(r): bad+=1;print('✗✗',g,'有人沒看到結果',[bool(x) for x in r]);continue
    same=N(r[0])==N(r[1])==N(r[2]);gh=[q for q in N(r[0]) if '鬼' in q];okg=all('沒有進場' in q for q in gh) and len(gh)>0
    ord_=lambda x:[q.split('|')[1] for q in N(x)]
    so=ord_(r[0])==ord_(r[1])==ord_(r[2])
    print('過' if (so and okg) else '✗✗',g,f"結束於 {[x['t'] for x in r]} 秒","名次一致" if so else "名次不一致","" if same else "（數字略有不同）",flush=True)
    if not(so and okg): bad+=1
    for x in ([r[0]] if same else r): print('    ',N(x),x.get('tot'))
print('總分',api('/__state').get('tp'));print('穩住按鈕',[x.p.evaluate('()=>[__seen,window.__de&&__de.slice(0,3)]') for x in PS])
for x in PS:
    E=[q for q in x.err if q.startswith('PAGE') or q.startswith('error')];print(x.name,'錯誤',len(E),E[:4])
print(open('/tmp/srvB.log').read()[:1500]);print('壞',bad)
if OPT.get('pod'): time.sleep(9/K);[x.shot(f'/tmp/pod_{i}.png') for i,x in enumerate(PS)]
done()
