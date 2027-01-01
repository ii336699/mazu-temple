/* 雲湖的 20 種昆蟲、20 種魚、40 種雲湖拾珍（昆蟲和魚的名單：主委 12/26 00:40；圖和模型：主委 12/26 02:49、02:55）。
   雲湖地圖和主遊戲的圖鑑都讀這一份。機率照望月丘陵（主委 02:49「參照望月丘陵」）：
   昆蟲：傳說 150 隻出 1 隻，同時只會有一隻；登錄 8、12、16 種，開啟第 1、2、3 種傳說。其他的，在牠住的地方每一種 1/13。
   魚：常見 9、少見 5、稀有 2，用對餌 ×5；傳說要登錄夠多種、站對地方、用對餌。
   望月丘陵的傳說整天都釣得到（0.3%、0.5%）；這裡的水墨龍鯉只有清晨（一天的 11%）、霽月雲鰩只有夜晚（36%），
   所以那段時間的機率放大成 2.5%、0.8%，整天算起來一樣是 0.3%。江山鯤整天都有，0.5%。 */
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
/* 雲湖拾珍。遊戲與圖鑑共用同一份名單。每列為代碼、名稱、星數、價格、基點、偏好地點、說明、類別。
   1 萬基點為 100%，未鑑定的物品沒有售價。舊版小鎮的 20 件代碼只供結清舊收件與查閱紀錄。 */
const oldDigIds='slipper marble shell clover stone bowl shard coin2 bell lamp tablet leaf seal flute idol turtle mirror dfly censer bi'.split(' ');
const WHERE={岸:'湖邊',菊:'菊花圃',瀑:'瀑布旁',茶:'茶亭附近',鐘:'鐘樓附近',洞:'棲霞洞府門口',碑:'石碑和聽經廊附近',竹:'竹林',佛:'石佛旁',梅:'梅樹下'};
/* 待鑑藏品：收藏家小潘看真假（主委 1/2 06:38「我現在是要小潘能看真假 然後收購」）。
   [真品收購價, 仿作收購價, 真品時小潘說的話, 仿作時小潘說的話] */
const APPRAISE={
 yh_dig_12:[1200,120,'你看這艘小紅帆，用的是老硃砂，放再久都不褪色。沒錯，是真品！','山畫得不錯……可是紅帆沾水就暈開，這是新顏料，仿的。'],
 yh_dig_13:[1400,140,'瓶底有一圈火石紅，青花還微微沉進釉裡。老窯燒的，是真品！','瓶底太白太乾淨了，青花浮在表面上，是新燒的仿作。'],
 yh_dig_14:[2400,240,'扇面是老絹，鶴的羽毛一根一根分得開。這把是真品！','鶴的羽毛糊成一片，是印上去的，不是畫的。仿作。'],
 yh_dig_15:[3000,300,'你聞，爐肚裡還有沉香味。銅色也是一層一層養出來的，真品！','銅綠一擦就掉，裡面一點香灰都沒有。這是做舊的仿作。'],
 yh_dig_16:[5200,520,'龍鱗用的是真金線，轉個角度，每一片的光都不一樣……我手在抖，這是真品！','金線聞起來有油漆味……是金漆，不是真金。仿作。'],
 yh_dig_17:[500,50,'等等，荷葉底下！你湊近看，還藏著一隻小小的鴨。兩隻都在，是真跡！','原作有兩隻鴨，我找了三遍，這張真的只有一隻。仿的。']
};
const digs=[
 ["yh_dig_01","墨龍金粟團",4,300,50,"","地瓜泥裹著玉米，揉到最後，表面自己游出了一條墨龍。","專屬魚餌"],
 ["yh_dig_02","月牙珠蝦",4,300,50,"","把蝦尾彎成月牙，擱在蚌殼裡。下水以後，湖裡就有兩個月亮了。","專屬魚餌"],
 ["yh_dig_03","江山金鱗引",4,300,50,"","小金魚在瓶裡游一圈，瓶底的山就換一座。","專屬魚餌"],
 ["yh_dig_04","丹青引蛾囊",4,300,50,"","繡一半的山水，留了一角空白。仙蛾停上去，畫就完了。","專屬蟲餌"],
 ["yh_dig_05","琉璃振翅露",4,300,50,"","輕輕轉動瓶蓋上的四片薄翅，露水就會映出一道虹。","專屬蟲餌"],
 ["yh_dig_06","四時合香球",4,300,50,"","梅、蘭、竹、菊各留了一縷香，少一味，蝴蝶都認得出來。","專屬蟲餌"],
 ["yh_dig_07","金竹紫砂壺",4,500,100,"","壺蓋是顆小竹筍。美雲姐說，從前只要摸到筍尖發燙，就知道有人先回家了。","任務茶具"],
 ["yh_dig_08","金繕荷口盞",1,500,500,"","杯口缺了一角，補上的細金線，正好接住外頭畫的那根竹枝。","任務茶具"],
 ["yh_dig_09","玉珠竹茶筅",1,500,600,"","茶筅末端綁著一顆小玉珠。手腕一轉，珠子便輕輕敲著竹柄。","任務茶具"],
 ["yh_dig_10","朱蓋藏春罐",1,500,700,"","紅繩底下壓著一片乾茶葉。開蓋時，還聞得到那年春天的焙火香。","任務茶具"],
 ["yh_dig_11","捲雲銅茶則",1,500,800,"","舀平平一匙，剛好能泡兩杯。這個分量，美雲姐試了好久才想起來。","任務茶具"],
 ["yh_dig_12","雲湖歸帆圖",2,null,300,"","兩岸山色幾乎一模一樣，偏偏有艘小紅帆往畫外開。","待鑑藏品"],
 ["yh_dig_13","青花遊龍瓶",2,null,250,"","圓滾滾的葫蘆瓶上，青龍繞過一叢盛放的牡丹。","待鑑藏品"],
 ["yh_dig_14","丹楓舞鶴扇",3,null,200,"","紅葉快落到水面了，白鶴還在抬腳，像怕踩疼了秋天。","待鑑藏品"],
 ["yh_dig_15","瑞獅雲雷爐",3,null,150,"","小獅子蹲在爐蓋上，守著肚子裡最後一撮沉香。","待鑑藏品"],
 ["yh_dig_16","金龍破浪圖",4,null,100,"","金龍探出浪頭，一顆明珠把夜海照得像白晝。","待鑑藏品"],
 ["yh_dig_17","荷葉小鴨圖",1,null,500,"","畫上只有一隻鴨，據說原作裡有兩隻。","待鑑藏品"],
 ["yh_dig_18","赤玉錦鯉珮",3,580,143,"洞","尾巴繞成半個圈，正好可以穿一條祈福的紅繩。","湖畔拾遺"],
 ["yh_dig_19","停夏蜓珀",3,780,107,"竹","透過琥珀看湖面，蜻蜓的翅膀好像又搧了一下。","湖畔拾遺"],
 ["yh_dig_20","小洞天湖石",1,65,390,"瀑","從最大的石洞望進去，遠山剛好縮成一座盆景。","湖畔拾遺"],
 ["yh_dig_21","浮光珠蚌",2,180,257,"岸","兩片蚌殼收起了晚霞，中間還夾著一顆小月亮。","湖畔拾遺"],
 ["yh_dig_22","古湖魚骨石",2,260,196,"瀑","從魚尾數到魚頭，小盞數了三次，三次都不一樣。","湖畔拾遺"],
 ["yh_dig_23","霞光晶蓮",4,880,71,"洞","洞裡照不到日光，它卻記得雲湖傍晚的顏色。","湖畔拾遺"],
 ["yh_dig_24","睡醒的蓮蓬",1,25,680,"岸","埋了這麼久，還是有一顆蓮子搶先探出了頭。","湖畔拾遺"],
 ["yh_dig_25","半截晚風笛",1,65,440,"竹","只剩半截，吹不成曲子，倒是特別會學風聲。","湖畔拾遺"],
 ["yh_dig_26","三願銅錢",1,50,490,"佛","紅線串了三枚錢。有兩枚磨亮了，還剩一個願望沒許。","湖畔拾遺"],
 ["yh_dig_27","偷睡貓硯",2,360,174,"碑","小盞寫到第三行就沒墨了。他說是貓偷偷喝掉的。","湖畔拾遺"],
 ["yh_dig_28","一盞河燈",1,95,320,"茶","燈底寫著「希望明天也有人陪我喝茶」。","湖畔拾遺"],
 ["yh_dig_29","報春青鳥哨",1,85,296,"菊","輕輕一吹，隔壁樹上的鳥居然回了一聲。","湖畔拾遺"],
 ["yh_dig_30","梅雪紫玉梳",2,220,286,"梅","梳背上的一朵小梅花，摸起來比玉還涼。","湖畔拾遺"],
 ["yh_dig_31","雙爪小鐵錨",1,85,325,"岸","兩隻錨爪裡塞滿了硬泥。船家掂了掂，說這個大小，剛好能拴住一艘採蓮的小船。","湖畔拾遺"],
 ["yh_dig_32","雙角老菱",2,260,155,"瀑","從淤泥裡翻出一顆老菱角。小盞抓起來往頭上一比，學牛叫了好長一聲。","湖畔拾遺"],
 ["yh_dig_33","捲雲橫鎖",2,190,210,"鐘","銅綠把鎖梁卡死了。擦掉正面的泥，露出一排捲雲，跟鐘樓門上的花紋一樣。","湖畔拾遺"],
 ["yh_dig_34","茶行鐵秤砣",1,95,290,"茶","小盞捧起來掂了兩下。「爺爺說買二兩茶就好，怎麼光秤茶的東西就這麼重？」","湖畔拾遺"],
 ["yh_dig_35","舊馬蹄鐵",3,620,70,"洞","蹄鐵上沾著黃泥，釘孔裡卻嵌著白色細石。這匹馬走過的路，恐怕比你還多。","湖畔拾遺"],
 ["yh_dig_36","菊紋瓦當",2,280,110,"菊","原本安在屋簷最前端的圓瓦。邊上磕掉一角，陶土裡那朵菊花還好好地開著。","湖畔拾遺"],
 ["yh_dig_37","帶泥冬筍",2,220,190,"竹","筍尖才剛把地面頂出一條縫，就讓你給挖著了。小盞蹲在旁邊，開始找第二條縫。","湖畔拾遺"],
 ["yh_dig_38","五峰青瓷筆架",3,480,110,"碑","五座小山排成一列。小盞猜是給螞蟻爬的，直到爺爺把毛筆擱在兩座山之間。","湖畔拾遺"],
 ["yh_dig_39","鏽蝕的花剪",2,260,160,"梅","剪口鏽得合不起來了。梅花仙看了好一會兒，才說：「難怪我翻遍了屋子都找不到。」","湖畔拾遺"],
 ["yh_dig_40","五股金剛杵",4,1280,30,"佛","泥裡先露出一點金色。慢慢清開，兩端各有五股，握柄上的鎏金已經磨得只剩薄薄一圈。","湖畔拾遺"]
].map(([id,n,r,p,w,at,d,category],i)=>({no:i+1,id,n,r,p,w,at,d,category,
 where:at?WHERE[at]+'比較容易挖到':'雲湖各處',pic:i<30?'/dig/'+id+'.webp':'/dig/shore/'+id+'.png',
 reserve:category==='任務茶具'?1:0,ap:APPRAISE[id]||null}));
/* 雲湖座標與昆蟲棲地相同。以裂縫的位置判定，交疊時同一件最多加權一次。 */
const digAreas=[['梅',-14,55,12],['竹',60,18,24],['菊',27,48,10],['瀑',11,56,10],
 ['碑',73,-41,9],['洞',99,17,18],['碑',54,-1.2,7],['茶',59,-64,12],['茶',58,-50,8],['佛',-41,58,10]];
const fixed=digs.filter(q=>!q.at),curios=digs.filter(q=>q.at);
const curioTotal=curios.reduce((sum,q)=>sum+q.w,0);
function digPick(x,z,rand=Math.random){
 // 專屬餌 3%、茶具 27%、待鑑藏品 15% 固定，其餘 55% 才依地區調整。
 let points=rand()*10000;
 for(const q of fixed){if(points<q.w)return q;points-=q.w}
 const near=new Set();
 for(const [a,u,v,r] of digAreas)if(Math.hypot(x-u,z-v)<r)near.add(a);
 const water=window.YunhuWild.water;
 if(water)for(let j=0;j<12;j++){
  const t=j*Math.PI/6;
  if(water(x+3.6*Math.sin(t),z+3.6*Math.cos(t))===.5){near.add('岸');break}
 }
 const weight=q=>q.w*(near.has(q.at)?4:1);
 const sum=curios.reduce((s,q)=>s+weight(q),0);
 points*=sum/curioTotal;
 for(const q of curios){if(points<weight(q))return q;points-=weight(q)}
 return curios[curios.length-1]
}
const by=o=>Object.fromEntries(o.map(q=>[q.id,q])),bugBy=by(bugs),fishBy=by(fish),digBy=by(digs);
// 專屬餌沿用小鎮挖掘物的背包鍵。溪釣、海釣數字索引和取回碼維持原樣。
const lures=Object.create(null);
for(const [item,id] of [['01','longli'],['02','yunyao'],['03','jiangshan'],['04','danqing'],['05','liuli'],['06','junzi']]){
 const q=digBy['yh_dig_'+item],key='dig:'+q.id,target=fishBy['lake_'+id]||bugBy['lake_'+id];
 const kind=target.bait!=null?'f':'b';
 lures[key]={key,n:q.n,pic:q.pic,id:target.id,kind,base:target.bait,factor:5};
 target.lure=key;
 q.d+=' '+(kind==='f'?'雲湖釣魚時點「換」選餌。':'在雲湖點「蟲餌」選用。')+'登錄 '+target.gate+' 種'+(kind==='f'?'魚':'昆蟲')+'後，'+whenFor(target)+'，'+target.n+(kind==='f'?'咬餌':'出現')+'機率提高到 5 倍。';
}
function whenFor(t){return (t.t==='0'?'清晨':t.t==='3'?'晚上':t.t==='1'?'白天':'')+(t.need?'用'+t.need:'')+(t.where||t.at)}
const food=f=>baits[f.bait]+(f.lure?'或'+lures[f.lure].n:'');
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
return {RN,when,WHERE,lures,food,bugs,fish,digs,digPick,oldDigIds,baits,rods,bugBy,fishBy,digBy,model,rodJS,KEY:'yunhu.wild.v1'}})();
