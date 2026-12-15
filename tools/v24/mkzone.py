"""Wrap one v24 page's scene script so it runs inside the game: own fake THREE.Scene (a Group), fake renderer, fake DOM/window.
usage: mkzone.py <page.html> <zone-name> <out.js>"""
import re,sys,json
src,name,out=sys.argv[1:4]
s=open(src,encoding='utf-8').read()
scripts=re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)
body=[b for b in scripts if 'Three.js Authors' not in b[:400] and 'meshoptimizer' not in b[:300] and len(b)>2000]
code='\n;\n'.join(body)
wrap='''/* v24 zone %(n)s — original code from ChatGPT「山海漫遊 v24」%(src)s, run as-is inside a sandbox (see V24Z.run in index.html). Do not edit
   by hand: rebuild with tools/v24/mkzone.py. */
window.V24Z=window.V24Z||{};
window.V24Z[%(nj)s]=function(THREE,window,document,addEventListener,removeEventListener,requestAnimationFrame,cancelAnimationFrame,parent,top,self,globalThis,location,innerWidth,innerHeight,devicePixelRatio,matchMedia,history,localStorage,sessionStorage,setInterval,setTimeout,clearInterval,clearTimeout){
%(code)s
};
''' % {'n':name,'nj':json.dumps(name),'src':src.split('/')[-1],'code':code}
open(out,'w',encoding='utf-8').write(wrap)
print(out,len(wrap),'scripts',len(body))
