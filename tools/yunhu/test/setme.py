# 把打包好的造型放進測試瀏覽器（跟小鎮存的地方一樣）
import base64,sys
from cam import *
def setme(f):
    b=base64.b64encode(open(f,'rb').read()).decode()
    return js("(async()=>{const s=atob('%s'),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const d=await new Promise(ok=>{const r=indexedDB.open('mz.body',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onsuccess=()=>ok(r.result)});await new Promise(ok=>{const t=d.transaction('b','readwrite');t.objectStore('b').put({sig:'t',b:u.buffer},'me');t.oncomplete=ok});d.close();return u.length})()"%b)
if __name__=='__main__': print(setme(sys.argv[1]))
