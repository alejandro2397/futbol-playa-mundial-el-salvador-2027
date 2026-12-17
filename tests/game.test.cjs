const fs=require('fs'),vm=require('vm'),assert=require('assert');
const noop=()=>{};const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop,set:(o,k,v)=>(o[k]=v,true)});const nodes=new Map();function node(){return {classList:{add:noop,remove:noop},style:{},getContext:()=>ctx,setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})};}const document={getElementById:id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},createElement:node,querySelectorAll:()=>[],addEventListener:noop};const sandbox={document,window:{addEventListener:noop},requestAnimationFrame:noop,console,assert};vm.createContext(sandbox);let js=fs.readFileSync('app/src/main/assets/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInContext(js,sandbox);vm.runInContext(`
assert.equal(teams.length,16);assert.equal(teams.filter(t=>t.qualified).length,7);
for(const team of teams){home=team;setupCup();assert.equal(new Set(tournament.groups.flat().map(x=>x.t.id)).size,16);assert.equal(tournament.groups.length,4);for(let i=0;i<3;i++){let rival=tournament.opponents[i];advanceCup({ga:5,gb:0,win:home.id,kind:'normal'});}assert.equal(tournament.stage,'quarter');assert(tournament.groups.every(g=>g.every(r=>r.j===3)));assert.equal(tournament.groups[0][0].p,9);for(let i=0;i<3;i++){assert(tournament.bracket.some(pair=>pair.includes(home)));assert(tournament.bracket.every(pair=>pair.length===2&&pair.every(Boolean)));advanceCup({ga:5,gb:0,win:home.id,kind:'normal'});} }
mode='quick';home=teams[0];start(home,teams[1],'TEST');assert.equal(match.players.length,10);match.stoppage=0;act('pass');assert.equal(match.ball.owner,null);for(let i=0;i<600;i++)update(1/60);assert(Number.isFinite(match.ball.x));draw();match.ga=0;match.gb=0;match.period=3;periodEnd();assert.equal(match.extra,true);periodEnd();assert.equal(state,'pen');for(let i=0;i<40&&state==='pen';i++)pen(i%3);assert.equal(state,'result');console.log('OK: 16 equipos, grupos, eliminatorias, física, prórroga y tanda');`,sandbox);


vm.runInContext(`
function boot(){
  joy={x:0,y:0};keys={};sprint=false;start(teams[0],teams[1],'PRUEBA');match.stoppage=0;
  const p=match.players[3],b=match.ball;p.cd=0;p.x=CX;p.y=CY;b.owner=p;b.x=p.x+8;b.y=p.y;
  return {p,b};
}
function tick(ticks){for(let i=0;i<ticks;i++){clock+=1/60;update(1/60);}}
{
 const {p,b}=boot(),upper=match.players[1],lower=match.players[2];
 Object.assign(upper,{x:p.x+30,y:p.y-95});Object.assign(lower,{x:p.x+30,y:p.y+95});Object.assign(match.players[4],{x:p.x+140,y:p.y});
 joy={x:0,y:-1};assert.equal(aimPass(p),upper);act('pass');assert.equal(b.receiver,upper);assert.equal(active,1);assert(b.vy<0&&b.vx>0);
}
{
 function speedAfter(joyX){let {p}=boot(),x=p.x;joy.x=joyX;tick(8);return p.x-x;}
 let slow=speedAfter(.36),fast=speedAfter(1);assert(slow>0&&slow<fast*.65);
 let {p}=boot();joy.x=1;tick(7);joy.x=0;tick(25);assert(Math.abs(p.vx)<3);
}
{
 const {b}=boot();toggleShot(true); clock+=.62;toggleShot(false);const charged=Math.hypot(b.vx,b.vy);
 const {b:tap}=boot();act('shot');assert(charged>Math.hypot(tap.vx,tap.vy)+110);
}
{
 const {p,b}=boot();act('lift');act('acro');assert.equal(p.bicycleQueued,true);tick(23);assert.equal(p.anim.kind,'acro');assert(b.vx>320&&b.vz>0);
}
{
 const {p,b}=boot(),rival=match.players[6];
 Object.assign(rival,{x:p.x+15,y:p.y});Object.assign(b,{owner:rival,x:p.x+7,y:p.y,last:1});
 act('shot');assert.equal(b.owner,p);assert.equal(p.anim.kind,'tackle');
}
console.log('OK: pase orientado, control analógico, tiro con carga, chilena y recuperación');
`,sandbox);
