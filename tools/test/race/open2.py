"""每個小遊戲「自己練習」連開兩次（第二次模型已經在手機裡），看會不會打不開。跑法同 pages.py：K=2.5 python3 tools/test/race/open2.py"""
from pg import *
a=Page('阿正');print('載入',round(a.ready()),flush=True);a.p.evaluate(open(os.path.join(HERE,'driver.js')).read())
G=a.ev('Object.keys(MZ_RACE.GM)');G=[g for g in G if g!='race']+['race'];bad=0
for rnd in (1,2):
    for g in G:
        n=len(a.err);a.ev(f"MZ_RACE.practice('{g}')");a.p.wait_for_timeout(int(9000/K));s=a.p.evaluate('()=>__st()');ev=a.ev("(()=>{const S=MZ_RACE.S;return [!!S.o,!!(S.o&&S.o.render),!!(S.o&&S.o.update)]})()")
        E=[q for q in a.err[n:] if q.startswith('PAGE') or q.startswith('error')];ok=ev==[True,True,True] and not E and s['T'];bad+=not ok;print('過' if ok else '✗✗',rnd,g,s['T'],s['P'],E[:2],flush=True)
        if len(sys.argv)>1 and rnd==2: a.shot(f'/tmp/pr_{g}.png')
        a.ev("(()=>{const S=MZ_RACE.S;try{if(S.o)(S.o.softClose||S.o.cancel)()}catch(e){}S.o=null;S.inv=null;S.joined=false;S.local=false})()");a.p.wait_for_timeout(300)
print('壞',bad);done()
