import json,base64
def full(tag,ids=None,img=None,thr=.012,vw=None):
  V=vw or json.load(open('/home/claude/work/opt/views.json')); out={}
  for g in (ids or list(V)):
    try: R=json.loads(E('JSON.stringify(AB.one(%s,%s,1))'%(g,json.dumps(V[str(g)]['V']))))
    except Exception as e: out[g]=str(e)[:200]; continue
    if not R: continue
    for i,r in enumerate(R):
      if img or r['d'][0]>thr:
        for k in 'ab': open(f'/home/claude/work/opt/ab/{tag}_{g}_{i}{k}.jpg','wb').write(base64.b64decode(r[k]))
      r.pop('a'); r.pop('b')
    out[g]=R
    if len(out)%20==0: json.dump(out,open(f'/home/claude/work/opt/ab_{tag}.json','w'))
  json.dump(out,open(f'/home/claude/work/opt/ab_{tag}.json','w')); return len(out)
