(()=>{
const $=q=>document.querySelector(q);
const people=[
 {zone:'cloudlake',name:'撞鐘和尚',title:'雲湖',game:'霧中鐘聲',line:'輕、輕、重。聽見最後一響，船家就知道渡口在哪了。',moves:['輕敲','重敲'],keys:[0,0,1],win:'霧裡有人回了一聲船笛。'},
 {zone:'badlands',name:'銅伯',title:'寂寞曠野',game:'鍛打銅片',line:'看準指針，進到銅色區就落槌。敲中三次，我就能把銅片交給老鐵。',moves:['落槌'],win:'這片銅打得勻，正好拿去修鍋爐。'},
 {zone:'desert',name:'守墓人',title:'無盡沙漠',game:'星門密語',line:'碑上說，白晝先行，月升其後，最後才見繁星。照順序點亮三個符號。',moves:['星','日','月'],keys:[1,2,0],win:'石門裡透出一道微光。'}
];
let active,step,frame,needle;
const sounds={};
function cue(id){
 const a=sounds[id]??=new Audio('/three-maps/audio/'+id+'.wav');
 a.currentTime=0;a.play().catch(()=>{});
}
function button(root,label,fn){const el=document.createElement('button');el.textContent=label;el.onclick=fn;$(root).append(el);return el}
function move(t){
 needle=.5-.49*Math.cos(t/405);
 $('#needle').style.left=needle*100+'%';frame=requestAnimationFrame(move)
}
function play(i){
 if(step===3)return;
 const timing=!active.keys,hit=timing?Math.abs(needle-.5)<=.1:active.keys[step]===i;
 cue(timing?'hammer':active.zone==='desert'?'star':i?'deep':'bell');
 if(!hit){if(!timing)step=0;$('#msg').textContent=timing?'偏了一點，再試一次。已敲中 '+step+' 次。':'順序錯了，從頭再來。';return}
 ++step;
 $('#msg').textContent=step===3?active.win:'已完成 '+step+' / 3';
 if(step===3){cancelAnimationFrame(frame);$('#moves').replaceChildren()}
}
function start(n){
 cancelAnimationFrame(frame);active=n;step=0;needle=0;
 $('#back').href='./?zone='+n.zone+(location.search.includes('flat=1')?'&flat=1':'');
 $('h2').textContent=n.game;$('#say').textContent=n.name+'「'+n.line+'」';
 $('#moves').replaceChildren();$('#msg').textContent='準備好了就開始。';
 n.moves.forEach((label,i)=>button('#moves',label,()=>play(i)));
 $('#line').hidden=!!n.keys;if(!n.keys)move(performance.now());
 people.forEach(p=>p.tab.setAttribute('aria-pressed',String(n===p)));
}
people.forEach(n=>n.tab=button('nav',n.title,()=>start(n)));
$('#again').onclick=()=>start(active);
start(people.find(n=>n.zone===new URLSearchParams(location.search).get('zone'))||people[0]);
})();
