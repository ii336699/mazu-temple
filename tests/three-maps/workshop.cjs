const vm=require('vm'),fs=require('fs'),assert=require('assert');
const make=()=>({style:{},children:[],setAttribute(){},append(el){this.children.push(el)},replaceChildren(){this.children=[]}});
const ui={},get=id=>ui[id]??=make();
const c={location:{search:''},document:{querySelector:get,createElement:make},URLSearchParams,performance:{now:()=>0},requestAnimationFrame:f=>{c.frame=f},cancelAnimationFrame(){},Audio:class{constructor(src){assert(fs.statSync(src).size>44)}play(){return Promise.resolve()}}};
vm.runInNewContext(fs.readFileSync('workshop.js','utf8'),c);
for(const [i,list] of [[0,[0,0,1]],[1,[0,0,0]],[2,[1,2,0]]]){
 get('nav').children[i].onclick();
 const press=i=>get('#moves').children[i].onclick();
 press(i===0?1:0);
 assert(get('#msg').textContent.includes(i===1?'偏了':'順序錯'));
 if(i===1)c.frame(Math.PI/2*405);
 list.forEach(press);
 assert(!get('#moves').children.length);
 get('#again').onclick();assert(get('#moves').children.length);
}
console.log('3 workshop games passed');
