/* 雲湖的 20 種昆蟲、20 種魚、20 種挖得到的東西（昆蟲和魚的名單：主委 12/26 00:40；圖和模型：主委 12/26 02:49、02:55）。
   雲湖地圖和主遊戲的圖鑑都讀這一份。機率照望月丘陵（主委 02:49「參照望月丘陵」）：
   昆蟲：傳說 300 隻出 1 隻，同時只會有一隻；登錄 8、12、16 種，開啟第 1、2、3 種傳說。在牠住的地方，稀有每一種 1/25、少見每一種 1/13。
   魚：常見 9、少見 5、稀有 1，用對餌 ×5；傳說要登錄夠多種、站對地方、用對餌。
   望月丘陵的傳說整天都釣得到（0.3%、0.5%）；這裡的水墨龍鯉只有清晨（一天的 11%）、霽月雲鰩只有夜晚（36%），
   所以那段時間的機率放大成 2.5%、0.8%，整天算起來一樣是 0.3%。江山鯤整天都有，0.5%。
   主委 12/29 14:38「傳說太容易出了 稀有也有點偏高」：昆蟲的傳說、稀有和稀有的魚，機率都減半，比望月丘陵難；傳說的魚一天只能釣 30 條，本來就難，沒有動。 */
window.YunhuWild=(()=>{
const RN=['','常見','少見','稀有','傳說'];
/* 什麼時候出來（名單上的時間；沒寫的整天都有）：0 清晨、1 白天、2 黃昏、3 夜晚。主委 12/26 04:01「分白天晚上」 */
const BT={danqing:'3',liuli:'1',hexin:'03',modian:'03',yunsha:'2',muyu:'03',wuyu:'01'},FT={longli:'0',yunyao:'3',songwen:'03',jingying:'2',tideng:'03',yanzhi:'2',wuzhu:'03'};
/* 編號, 名字, 動法, 稀有度, 最大公分, 畫面上多大(公尺), 住在哪, 說明 */
const bugs=[
['danqing','丹青仙蛾','fly',4,20,.36,'湖心塔旁','翅膀是一幅青綠山水。飛過去的時候，像有人把畫卷打開。'],
['liuli','琉璃龍蜓','hover',4,16,.32,'湖心塔旁','翅膀像琉璃瓦，光一照，地上都是彩色的。'],
['junzi','四君子蝶','fly',4,16,.34,'梅樹、蘭花、竹林、菊花圃（四姊妹團圓以後）','四片翅膀是梅、蘭、竹、菊。四姊妹團圓以後才看得到。'],
['hexin','荷心螢','hover',3,3,.20,'曲橋旁的荷花','住在荷花裡，肚子一亮一亮，像有人在花裡點燈。'],
['yanyu','煙雨鳳蝶','fly',3,12,.29,'瀑布旁','灰藍色的翅膀，像山水畫裡正在下雨。'],
['zhuanjing','轉經甲蟲','ring',3,4,.17,'聽經廊','背上有一圈一圈的紋路，走路一定要繞圈。'],
['denghua','燈花蛾','fly',3,9,.25,'棲霞洞府','飛在燈旁邊，看起來就像一朵火苗。'],
['lanqun','蘭裙蛾','fly',2,10,.26,'蘭花叢','翅膀像紫色的裙子，邊飛邊轉圈。'],
['songzhen','松針天牛','trunk',2,7,.22,'大松樹','觸角像兩根超長的松針，躲在樹幹上，以為沒人看到。'],
['yuzan','玉簪蟬','trunk',2,5,.18,'鐘樓旁','淡綠像玉，叫起來叮叮響。'],
['modian','墨點鍬甲','stele',2,8,.21,'石碑','大顎像兩枝毛筆，走過的地方會留下墨點。'],
['yunsha','雲紗草蛉','hover',2,6,.20,'曲橋欄杆','一群飛起來，像一小朵雲。'],
['jumian','菊眠金龜','flower',2,3,.16,'菊花圃','整天在菊花上睡覺，叫也叫不醒。'],
['hushui','湖岸水黽','water',1,3,.26,'湖邊','在水上溜冰，從來沒有跌倒過。'],
['meifen','梅粉蝶','fly',1,6,.20,'梅樹','停在梅樹上，跟花瓣分不出來。'],
['chahua','茶花蜂','hover',1,3,.17,'茶亭','圓滾滾的，飛過去會有茶香。'],
['baici','白瓷瓢蟲','rock',1,2,.15,'花圃和石頭上','白底藍點，像一個倒過來的小茶碗。'],
['cuizhu','翠竹節蟲','trunk',1,13,.34,'竹林','假裝自己是竹子，風一吹就搖錯邊。'],
['muyu','木魚蟋蟀','rock',1,3,.17,'石佛旁','叫聲「叩、叩、叩」，像在敲木魚。'],
['wuyu','霧羽蜻蜓','hover',1,7,.23,'湖面上','翅膀白白的，在霧裡幾乎看不見。']
].map((a,i)=>({no:i+1,id:'lake_'+a[0],n:a[1],k:a[2],r:a[3],sz:[Math.round(a[4]*5.5)/10,a[4]],s:a[5],at:a[6],t:BT[a[0]]||'',d:a[7],p:[0,12,28,60,125][a[3]],pic:'/bugs/lake_'+a[0]+'.webp',gate:a[3]===4?[8,12,16][i]:0}));
/* 溪釣餌：順序跟主遊戲的 BAITS 前十種一樣，存檔用編號 */
const baits=['練餌','蚯蚓','紅蟲','地瓜玉米餌','溪蝦肉','川蟲','毛鉤','雞肝','活餌小魚','路亞假餌'];
/* 溪釣竿：前六支跟主遊戲的 RODS 一樣；月櫻竿是望月丘陵的；江山竿是拿雲湖的傳說魚跟老漁翁換的（主委 12/26：能力跟月櫻竿一樣，
   改成在雲湖稀有以上的機率 +1 個百分點，江山鯤只有它釣得到）。bit 是主遊戲背包 lf.rods 裡的位置 */
const rods=[['竹製手竿',0,1,1,0,'#d9a24a','#5a3a22'],['玻纖溪流竿',.03,1.12,1.15,.05,'#f2efe8','#4a4a4e'],['碳纖長竿',.06,1.25,1.3,.1,'#26282c','#e0b030'],['路亞竿',.085,1.4,1.6,.14,'#3c3a40','#c8202a'],['和竿',.11,1.55,1.9,.18,'#2c1a1c','#d8a830'],['女神竿',.15,1.75,2.6,.25,'#e8b830','#f4f0e8'],['月櫻竿',.165,1.925,2.86,.275,'#d9a0b4','#5a3040',12],['江山竿',.165,1.925,2.86,.275,'#2f8f86','#6b4a2c',13]].map((a,i)=>({n:a[0],ctl:a[1],pow:a[2],luck:a[3],win:a[4],bl:a[5],gr:a[6],bit:a[7]??i,js:a[7]===13}));
/* 地方：渡 渡口、梅 梅樹那邊的湖岸、灣 菊花圃前的淺灣、橋 曲橋、塔 湖心塔、鐘 鐘樓那邊的湖岸、茶 茶亭那邊的湖岸、竹 竹林那邊的湖岸、西 西邊松岸、瀑 瀑布潭
   far：要拋遠一點、離岸夠深才有 */
const fish=[
['longli','水墨龍鯉',4,128,3,'01','塔','湖心塔下','全身是毛筆畫出來的，游過去會留下一道墨。'],
['yunyao','霽月雲鰩',4,150,4,'02','橋','曲橋外的湖面','像一朵會游泳的雲，背上有一輪月亮。'],
['jiangshan','江山鯤',4,2600,8,'03','far','拋得很遠的深水','背上是青綠色的山，跟湖心塔一樣高。飛上天繞一圈，又回湖裡睡覺了。'],
['baici','瓷白扇尾',3,22,0,'04','鐘','鐘樓那邊的湖岸','白得像瓷盤，碰到東西會「叮」一聲。聽到鐘聲就愛靠過來。'],
['songwen','松紋鱘',3,130,7,'05','西far','西邊松岸，要拋遠一點','很長很老，背像松樹皮。'],
['jingying','鏡影魚',3,26,2,'06','塔','湖心塔下','身上的顏色跟天空一樣，天空變，牠也變。'],
['tideng','提燈鱖',3,48,4,'07','渡','渡口的燈下','額頭有一點亮光，常常被當成水燈。'],
['yanzhi','胭脂鯉',2,62,0,'08','渡梅灣','渡口和南邊的湖岸','臉頰兩坨紅，像擦了胭脂。'],
['chajin','茶金鯰',2,70,1,'05','茶','茶亭那邊的湖岸','茶湯的顏色，聞到茶香就會靠過來。'],
['qinghua','青花鱸',2,46,4,'09','塔橋','湖心塔下和曲橋','白底藍花，像一個會游泳的青花瓷。'],
['wuzhu','霧珠魨',2,24,2,'09','far','拋遠一點的湖面','一生氣就鼓成一顆球，還會吐霧。'],
['lianyi','漣漪鬥魚',2,12,2,'09','橋','曲橋下','尾巴一甩，水面就一圈一圈。'],
['qingbei','青背鱒',2,52,5,'09','瀑','瀑布潭','力氣很大，沒事就往瀑布上跳。'],
['yinsuo','銀梭',1,30,6,'10','渡梅灣竹鐘茶西','整個湖岸','細長銀亮，一大群一起轉彎。'],
['meidian','梅點鯽',1,28,0,'11','梅西','梅樹那邊的湖岸','白色的身體，開了幾朵紅梅。'],
['chuju','雛菊鱂',1,11,2,'11','灣渡','菊花圃前的淺灣','小小的，很膽小，要慢慢靠近。'],
['cuizhu','翠竹鰍',1,18,1,'10','竹鐘瀑','竹林那邊的湖岸、瀑布潭','綠色，一節一節，像一根會游泳的竹子。'],
['heye','荷葉魟',1,40,4,'12','橋塔','荷花旁','又圓又扁，青蛙常常坐錯。'],
['songzhen','松針魚',1,14,2,'13','西茶鐘','松樹下的湖岸','細細透明，像松針掉進水裡。'],
['luanshi','卵石鰕虎',1,12,1,'11','渡梅灣竹鐘茶西瀑塔','淺水的石頭邊','假裝自己是石頭，裝得很認真。']
].map((a,i)=>{const [id,n,r,max,b,tex,at,where,d]=a;return {no:i+1,id:'lake_'+id,n,r,sz:[Math.ceil(max*.42),max],bait:b,tex,at:at.replace('far',''),far:at.includes('far'),where,t:FT[id]||'',d,p:[0,25,60,120,240][r],sh:max<20?1:max<42?2:max<80?3:4,gate:r===4?[8,12,16][i]:0,need:id==='jiangshan'?'江山竿':'',chance:r===4?[.025,.008,.005][i]:0,icon:'/fish/lake_'+id+'.webp',dark:'/fish/lake_'+id+'-d.webp',top:id==='yunyao'||id==='heye'}});
/* 挖得到的 20 種：全部是小鎮本來就有的寶物（主委的圖 public/dig/*.webp；代號、名字、價錢、機率、說明跟主遊戲的 DIGS 一樣），
   挖到就是主遊戲背包裡的那一種，可以賣、可以送。at：在那附近比較容易挖到（機率 ×4），空的＝哪裡都一樣。 */
const WHERE={岸:'湖邊',菊:'菊花圃',瀑:'瀑布旁邊',茶:'茶亭附近',鐘:'鐘樓附近',洞:'棲霞洞府門口',碑:'石碑和聽經廊附近',竹:'竹林',佛:'石佛旁邊',梅:'梅樹下'};
const digs=[
['slipper','破拖鞋',1,5,14,'','只剩一隻。'],
['marble','玻璃彈珠',1,80,3.75,'','小孩子的寶貝。'],
['shell','漂亮的貝殼',1,60,5,'岸','粉紅色的，好漂亮。'],
['clover','四葉幸運草',1,80,5,'菊','找到就會有好運。'],
['stone','彩色石頭',1,70,5,'瀑','在陽光下會閃。'],
['bowl','破陶碗',2,120,2.5,'茶','碗上畫著藍色的葉子。'],
['shard','彩繪陶片',2,140,2.14,'茶','上面有漩渦的花紋。'],
['coin2','古錢幣',2,160,1.88,'','上面的字已經磨得看不清楚。'],
['bell','黃銅鈴鐺',2,220,1.36,'鐘','搖一搖還會響。'],
['lamp','陶油燈',2,350,.86,'洞','古人晚上點的燈。'],
['tablet','刻紋石牌',2,350,.86,'碑','石頭上刻著迴紋。'],
['leaf','樹葉化石',3,400,.75,'竹','葉脈還看得很清楚。'],
['seal','紅玉印章',3,600,.5,'碑','刻著看不懂的篆字。'],
['flute','骨笛',3,600,.5,'竹','吹起來嗚嗚的。'],
['idol','石雕小佛',3,650,.46,'佛','笑咪咪的，看了心情很好。'],
['turtle','石龜',3,700,.43,'岸','長了一點青苔的石頭烏龜。'],
['mirror','古銅鏡',4,800,.38,'梅','背面刻著蓮花。'],
['dfly','蜻蜓化石',4,900,.33,'岸','翅膀的紋路好清楚。'],
['censer','古銅香爐',4,1000,.3,'佛','說不定以前在天后宮用過。'],
['bi','玉璧',4,1200,.3,'洞','圓圓的綠玉，刻著雲紋。']
].map((a,i)=>({no:i+1,id:a[0],n:a[1],r:a[2],p:a[3],w:a[4],at:a[5],where:a[5]?WHERE[a[5]]+'比較容易挖到':'哪裡都挖得到',d:a[6],pic:'/dig/'+a[0]+'.webp'}));
const by=o=>Object.fromEntries(o.map(q=>[q.id,q])),bugBy=by(bugs),fishBy=by(fish),digBy=by(digs);
/* 模型：一條魚一個檔，同一張貼圖共用。頭朝 -X、背朝 +Y、身長＝1 */
const geo=new Map(),tx=new Map();
const model=(T,f,base='/three-maps/models/fish/')=>{if(!geo.has(f.id)){const t=tx.get(f.tex)||new Promise((ok,no)=>new T.TextureLoader().load(base+'t'+f.tex+'.webp?v=1',q=>{q.encoding=T.sRGBEncoding;q.flipY=false;q.anisotropy=4;ok(q)},undefined,no));tx.set(f.tex,t);const g=new Promise((ok,no)=>new T.GLTFLoader().load(base+String(f.no).padStart(2,'0')+'.glb?v=1',ok,undefined,no));const p=Promise.all([g,t]).then(([g,map])=>{const m=g.scene.getObjectByProperty('isMesh',true);m.material=new T.MeshPhysicalMaterial({map,side:T.DoubleSide,roughness:.36,metalness:.035,clearcoat:.42,clearcoatRoughness:.22,emissive:new T.Color('#fff'),emissiveMap:map,emissiveIntensity:.08});m.name=f.id;return m});p.catch(()=>{geo.delete(f.id);tx.delete(f.tex)});geo.set(f.id,p)}return geo.get(f.id)};
/* 江山竿：竹節竿，漆上青綠山水、描金，握把上面坐著一座小玉山。長 1.7、沿 +Y、中心在 0（跟主遊戲的 rodModel 一樣） */
let rodTx=null;const rodJS=T=>{const lin=c=>new T.Color(c).convertSRGBToLinear(),std=(c,o)=>new T.MeshStandardMaterial({color:lin(c),roughness:.45,...o}),gold=()=>std('#e2b04a',{roughness:.3,metalness:.55,emissive:lin('#3a2408')});
 if(!rodTx){const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,512,0,0);g.addColorStop(0,'#1c5f78');g.addColorStop(.5,'#1f8a80');g.addColorStop(1,'#2aa58c');x.fillStyle=g;x.fillRect(0,0,128,512);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<9;k++){const y=500-k*56,h=34+r()*26,p=[];for(let i=0;i<=8;i++)p.push([i*16,y-(i%8===0?h*.35:h*(.25+.75*r()))]);p[8][1]=p[0][1];x.beginPath();x.moveTo(0,y+30);for(const q of p)x.lineTo(...q);x.lineTo(128,y+30);x.closePath();const m=x.createLinearGradient(0,y-h,0,y+26);m.addColorStop(0,k%2?'#1f6fb0':'#2f9d7c');m.addColorStop(1,'rgba(210,190,120,.0)');x.fillStyle=m;x.fill();x.strokeStyle='#e8c05a';x.lineWidth=2.6;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()}rodTx=new T.CanvasTexture(c);rodTx.encoding=T.sRGBEncoding;rodTx.wrapS=rodTx.wrapT=T.RepeatWrapping;rodTx.anisotropy=4}
 const G=new T.Group(),H=1.7,y0=-H/2,R=f=>.027-.0195*f,add=(g,m,y,z=0)=>{const o=new T.Mesh(g,m);o.position.set(0,y,z);G.add(o);return o},cyl=(a,b,r0,r1,m)=>add(new T.CylinderGeometry(r1,r0,(b-a)*H,14),m,y0+(a+b)/2*H),lac=new T.MeshStandardMaterial({map:rodTx,roughness:.28,metalness:.08,emissive:new T.Color('#fff'),emissiveMap:rodTx,emissiveIntensity:.12}),gd=gold();
 cyl(.25,1,R(.25),R(1),lac);cyl(.02,.25,.029,.027,std('#5b3a22',{roughness:.8}));for(let i=0;i<9;i++)cyl(.045+i*.021,.053+i*.021,.0305,.0305,std(i%2?'#7a5030':'#472a16',{roughness:.9}));cyl(0,.028,.034,.034,gd);cyl(.245,.268,.0325,.030,gd);
 for(const f of [.40,.54,.67,.79,.90]){cyl(f,f+.010,R(f)*1.35,R(f)*1.35,gd);const r=add(new T.TorusGeometry(.017-.008*f,.0032,6,14),gd,y0+(f+.005)*H,-(R(f)+.018));r.rotation.y=Math.PI/2}const tip=add(new T.TorusGeometry(.010,.003,6,12),gd,y0+H);tip.rotation.y=Math.PI/2;
 /* 小玉山 */const jade=std('#2fa184',{roughness:.22,emissive:lin('#0c3a30')}),blue=std('#2a72b4',{roughness:.22,emissive:lin('#0a2038')});[[0,.085,.030,jade],[.026,.056,.022,blue],[-.025,.050,.021,blue]].forEach(([x,h,r,m])=>{const o=add(new T.ConeGeometry(r,h,5),m,y0+.268*H+h/2-.004,.030);o.position.x=x;o.rotation.y=x*20});const base=add(new T.SphereGeometry(.045,14,8),gd,y0+.266*H,.026);base.scale.set(1.05,.30,.62);
 return G};
const when=t=>({'0':'清晨','1':'白天','2':'黃昏','3':'晚上','01':'清晨和白天','03':'晚上和清晨'})[t]||'整天';
return {RN,when,WHERE,bugs,fish,digs,baits,rods,bugBy,fishBy,digBy,model,rodJS,KEY:'yunhu.wild.v1'}})();
