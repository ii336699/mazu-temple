import sys
D='/home/claude/lake/public/three-maps/'
class F:
    def __init__(s,n): s.f=n if n.startswith('/') else D+n; s.s=open(s.f,encoding='utf-8').read(); s.k=0
    def r(s,a,b,n=1):
        s.k+=1; c=s.s.count(a)
        if c!=n: sys.exit('第 %d 個取代：找到 %d 次（要 %d）　%s'%(s.k,c,n,a[:90].replace('\n','⏎')))
        s.s=s.s.replace(a,b); return s
    def cut(s,a,b,new):
        s.k+=1
        if s.s.count(a)!=1: sys.exit('cut %d：開頭找到 %d 次　%s'%(s.k,s.s.count(a),a[:80]))
        i=s.s.index(a); j=s.s.find(b,i+len(a))
        if j<0: sys.exit('cut %d：找不到結尾　%s'%(s.k,b[:80]))
        s.s=s.s[:i]+new+s.s[j:]; return s
    def save(s): open(s.f,'w',encoding='utf-8').write(s.s); print('存',s.f.split('/')[-1],s.k)
