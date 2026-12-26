#!/usr/bin/env python3
"""用 20 種魚的模型拍圖鑑小圖：public/fish/lake_XX.webp（彩色）和 lake_XX-d.webp（沒釣過的黑影）。用法：python3 tools/yunhu/icons.py"""
import subprocess,time,os,io,base64
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.dirname(__file__)+'/../..')+'/public';TEX=['01','02','03','04','05','06','07','08','05','09','09','09','09','10','11','11','10','12','13','11'];KEY='longli yunyao jiangshan baici songwen jingying tideng yanzhi chajin qinghua wuzhu lianyi qingbei yinsuo meidian chuju cuizhu heye songzhen luanshi'.split()
srv=subprocess.Popen(['python3','-m','http.server','8899','-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
JS='''async([n,tex,top,W,H,yaw])=>{const T=THREE;if(!window.R){window.R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputEncoding=T.sRGBEncoding}R.setSize(W,H);R.setClearColor(0,0);
const g=await new T.GLTFLoader().loadAsync('/three-maps/models/fish/'+n+'.glb'),m=g.scene.getObjectByProperty('isMesh',true),t=await new T.TextureLoader().loadAsync('/three-maps/models/fish/t'+tex+'.webp');t.encoding=T.sRGBEncoding;t.flipY=false;t.anisotropy=8;m.material=new T.MeshPhysicalMaterial({map:t,side:T.DoubleSide,roughness:.36,metalness:.03,clearcoat:.4,clearcoatRoughness:.25});
const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0xb9c4c8,.92));const d=new T.DirectionalLight(0xfff4e2,.74);d.position.set(-1.5,2.4,2.6);s.add(d);const o=new T.Group();o.add(m);if(top){m.rotation.x=.98}m.rotation.y+=yaw;s.add(o);o.updateMatrixWorld(true);
const c=new T.OrthographicCamera(-1,1,1,-1,.01,20);c.position.set(0,0,5);const b=new T.Box3(),v=new T.Vector3(),p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld));const w=b.max.x-b.min.x,h=b.max.y-b.min.y,k=Math.max(w/W,h/H)*1.05,cx=(b.max.x+b.min.x)/2,cy=(b.max.y+b.min.y)/2;c.left=cx-W*k/2;c.right=cx+W*k/2;c.top=cy+H*k/2;c.bottom=cy-H*k/2;c.updateProjectionMatrix();R.render(s,c);return R.domElement.toDataURL('image/png')}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=b.new_page()
    g.goto('http://127.0.0.1:8899/robots.txt');g.set_content('<base href="http://127.0.0.1:8899/three-maps/"><script src="three.min.js"></script><script src="load.js"></script>');time.sleep(2)
    sh=Image.new('RGB',(5*400,8*250),(120,150,150))
    for i in range(20):
        n=f'{i+1:02d}';top=i in(1,17);im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS,[n,TEX[i],top,768,480,0]).split(',')[1]))).convert('RGBA').resize((384,240),Image.LANCZOS)
        im.save(f'{R}/fish/lake_{KEY[i]}.webp',quality=88,method=6);d=Image.new('RGBA',im.size,(42,48,56,0));d.putalpha(im.getchannel('A'));d.save(f'{R}/fish/lake_{KEY[i]}-d.webp',quality=70,method=6)
        sh.paste(im,((i%5)*400+8,(i//5)*500+4),im);o=Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS,[n,TEX[i],False,768,480,3.14159 if not top else 1.57]).split(',')[1]))).convert('RGBA').resize((384,240),Image.LANCZOS);sh.paste(o,((i%5)*400+8,(i//5)*500+254),o)
    os.makedirs('/tmp/lbug',exist_ok=True);sh.save('/tmp/lbug/fish.jpg',quality=88);b.close()
srv.kill()
