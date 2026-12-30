/* 雲湖的挖掘交給小鎮 digTick。這裡只留村民聊天時的採集提示。 */
(()=>{'use strict';
const Y=window.YunhuWild;if(!Y||!Y.parts)return;
const {random,floor}=Math;
const any=L=>L[floor(random()*L.length)];
Y.news=who=>{if(who==='老漁翁'){const n=Y.count('f'),L=Y.fish.filter(f=>!Y.have('f',f.id)&&!(f.gate&&n<f.gate));if(!L.length)return ['老漁翁｜湖裡的魚，你都認識了。','老漁翁｜……換你教我釣魚。'];const now=L.filter(Y.isOut),f=any(now.length&&random()<.75?now:L),t=f.t?'，'+Y.when(f.t)+'的時候':'';return f.r===4?f.need&&!Y.hasJS()?['老漁翁｜湖裡最大的那條，要用江山竿才拉得動。','老漁翁｜竿子在我這裡。那是我的寶貝，不能借。']:['老漁翁｜'+f.where+t+'，我看過一個好大的影子。','老漁翁｜牠只吃'+Y.baits[f.bait]+'。不要跟船家說，他會笑我。']:['老漁翁｜'+f.where+t+'，有一種魚你還沒釣過。','老漁翁｜牠愛吃'+Y.baits[f.bait]+'。']}
 if(who==='菊花仙'){const n=Y.count('b'),L=Y.bugs.filter(b=>!Y.have('b',b.id)&&!(b.gate&&n<b.gate));if(!L.length)return ['菊花仙｜你、你每一隻都見過了……','菊花仙｜好厲害……我連自己花上那隻都不敢看……'];const now=L.filter(Y.isOut),b=any(now.length&&random()<.75?now:L);return ['菊花仙｜我、我看到一隻你沒抓過的……','菊花仙｜在'+b.at.replace(/（.*?）/,'').replace(/([^旁上下邊裡口])$/,'$1那邊')+'……'+(b.t?Y.when(b.t)+'才會出來……':'')+'不要說是我說的……']}
 if(who==='行腳僧'&&window.YUNHU_EMBED)return ['行腳僧｜若見地上有道裂縫在發光，拿鏟子挖挖看。','行腳僧｜貧僧不太好奇。……挖到了，記得告訴我。'];
 return []};
})();
