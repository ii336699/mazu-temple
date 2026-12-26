from tn import *
import base64,sys,json,struct
def goto(): print(c({'goto':'/','sleep':3000}).get('sec'))
def pack(look=None,out='/tmp/cave/me.bin',eq=None):
    if look is not None: ev("meAv.setLook(%s)"%json.dumps(look)); c({'sleep':2500})
    if eq is not None: ev("meAv.setAcc(%s)"%json.dumps(eq)); c({'sleep':6000})
    r=c({'js':"(async()=>{const t=performance.now(),b=await MZ_BODY.pack();const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return [btoa(s),performance.now()-t]})()"})
    if 'v' not in r: print(r); return
    b=base64.b64decode(r['v'][0]); open(out,'wb').write(b); n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); print('KB',len(b)//1024,'ms',round(r['v'][1]),'片',len(h['P']),'材質',len(h['M']),'圖',[(x['w'],x['h'],x['t'],x['b'][1]//1024) for x in h['X']],'點',sum(p['n'] for p in h['P'])); return h
if __name__=='__main__':
    goto(); print(ev("JSON.stringify([!!window.MZ_BODY,typeof MZ_BODY])"),c({'log':1}).get('log')[-3:])
    c({'sleep':9000}); print('自己存好了',ev("JSON.stringify([MZ_BODY.ready,MZ_BODY.kb,MZ_BODY.ms])"))
    pack([0,22,1,0,4,2,0,0,1,0,1,0,0,0,0],'/home/claude/lake/public/three-maps/models/me0.bin')
