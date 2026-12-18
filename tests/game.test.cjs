const fs=require('fs'),vm=require('vm'),assert=require('assert');
const noop=()=>{};const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop,set:(o,k,v)=>(o[k]=v,true)});const nodes=new Map();function node(){return {classList:{add:noop,remove:noop},style:{},getContext:type=>type==='2d'?ctx:null,setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})};}const document={getElementById:id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},createElement:node,querySelectorAll:()=>[],addEventListener:noop};const sandbox={document,window:{addEventListener:noop},requestAnimationFrame:noop,console,assert};vm.createContext(sandbox);let js=fs.readFileSync('app/src/main/assets/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInContext(js,sandbox);vm.runInContext(`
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

const test = require('node:test');
const {strict: strictAssert} = require('node:assert');
const save = new Map();
function scenario(name, code) {
  test(name, () => {
    save.clear();
    const localStorage = {
      getItem: key => save.get(key) || null,
      setItem: (key, value) => save.set(key, value)
    };
    const events={};
    const env = {document, requestAnimationFrame:noop, console, assert:strictAssert,events,
                 window:{addEventListener:(name,callback)=>events[name]=callback,localStorage}};
    vm.createContext(env);
    vm.runInContext(js,env);
    vm.runInContext(`
      let seedTest=12345;
      Math.random=()=>((seedTest=seedTest*16807%2147483647)/2147483647);
      function kickoff(){
        mode='quick';duration=60;start(teams[0],teams[1],'TEST');
        match.stoppage=0;
        return {p:match.players[3],b:match.ball,g:match.players[5]};
      }
      function ticks(n){for(let i=0;i<n;i++){clock+=1/60;update(1/60)}}
      ${code}
    `,env);
  });
}

scenario('El reloj consume los mismos 10 s a distintas velocidades de renderizado', `
  draw=()=>{};
  for(const fps of [10,15,20,30,60,120]){
    kickoff();frame(0);
    for(let i=1;i<=10*fps;i++)frame(i*1000/fps);
    assert(Math.abs(clock-10)<.0001);
  }
`);

scenario('Un remate frontal cercano no atraviesa al portero y un remate colocado sí entra', `
  for(const aim of [0,1]){
    const {p,b,g}=kickoff();
    p.x=R-70;p.y=CY;Object.assign(b,{x:R-60,y:CY,owner:p});
    g.x=R-17;g.y=CY;joy.y=aim;
    act('shot',1);ticks(12);
    if(!aim)assert.equal(b.owner,g);
    assert.equal(match.ga,aim);
  }
`);

scenario('Pausar conserva la chilena y detiene la simulación y el dibujo', `
  const {p}=kickoff();
  act('lift');act('acro');let paints=0;draw=()=>paints++;
  pauseGame();frame(0);frame(2000);assert.equal(clock,0);assert.equal(paints,1);
  resume();frame(2100);frame(2450);assert.equal(p.anim.kind,'acro');
`);

scenario('El cansancio y las amonestaciones se conservan al recolocar jugadores', `
  const {p}=kickoff();p.energy=7;p.card=1;goal(0);
  const next=match.players[p.i];
  assert.equal(next.energy,7);assert.equal(next.card,1);
  pauseGame();substitute(p.i);assert(!paused);assert.equal(next.energy,100);
  assert.equal(next.card,0);assert(match.bench.some(q=>q.card===1&&q.energy===7));
`);

scenario('Córner, saque de meta y pérdida de un saque de banda a los cuatro segundos', `
  const {b}=kickoff();
  Object.assign(b,{x:R-1,y:CY+95,vx:245,last:1,owner:null});
  ticks(1);assert.equal(match.restart.type,'CÓRNER');
  assert(b.x>R-5&&b.y>B-5);assert.equal(b.owner.side,0);
  restartOut(1,R,B-55);assert.equal(match.restart.type,'SAQUE DE META');
  assert.equal(b.owner.i,0);assert.equal(b.owner.side,1);
  restartOut(0,CX,T);match.stoppage=0;const time=match.time;
  ticks(242);assert.equal(b.owner.side,1);assert.equal(match.time,time);
`);

scenario('Doble amarilla y fin anticipado de la inferioridad numérica con gol del rival', `
  const {p}=kickoff();let opponent=match.players[8];foul(p,opponent,true);assert.equal(p.card,1);
  foul(p,opponent,true);assert.equal(p.off,10);
  assert.notEqual(closest(0,p),p);assert.notEqual(active,p.i);
  goal(0);assert.equal(reduced(0).length,1);
  goal(1);assert.equal(reduced(0).length,0);
`);

scenario('El segundo período cambia de sacador y la prórroga alterna con el tercero', `
  kickoff();assert.equal(match.ball.owner.side,0);
  periodEnd();assert.equal(match.ball.owner.side,1);
  periodEnd();const side=match.ball.owner.side;
  periodEnd();assert.equal(match.ball.owner.side,1-side);assert.equal(match.time,15);
`);

scenario('El sorteo varía y conserva a los 16 equipos', `
  let seen=new Set();
  for(let i=0;i<10;i++){
    setupCup();const ids=tournament.groups.flat().map(r=>r.t.id);
    seen.add(ids.join('-'));assert.equal(new Set(ids).size,16);
  }
  assert(seen.size>1);
`);

scenario('Recuperación durante el partido y resultado registrado exactamente una vez', `
  beginNewCup();nextCup();match.ga=3;match.gb=1;match.time=22.5;
  pauseGame();menu();continueCup();
  assert(paused);assert.equal(match.time,22.5);assert.equal(match.ball.owner,match.players[3]);
  resume();finish(home.id,'normal');finish(home.id,'normal');
  assert.equal(tournament.round,1);menu();continueCup();
  assert.equal(tournament.round,1);assert.equal(tournament.groups[0][0].p,3);
  assert.equal(tournament.groups[0][0].t,home);
`);

scenario('Tanda guardada, avance por eliminatorias y fin del Mundial', `
  beginNewCup();nextCup();penalties();pen(0);menu();continueCup();
  assert.equal(state,'pen');assert.equal(match.pen.n,1);
  finish(home.id,'pen');assert.equal(tournament.groups[0][0].p,1);
  for(let n=0;n<2;n++){nextCup();match.ga=6;finish(home.id,'normal');afterMatch();}
  assert.equal(tournament.stage,'quarter');
  for(const stage of ['quarter','semi','final']){
    menu();continueCup();assert.equal(tournament.stage,stage);
    nextCup();match.ga=3;finish(home.id,'normal');afterMatch();
  }
  assert.equal(state,'complete');assert(loadCup().outcome.win);
`);

scenario('Se puede jugar sin espacio de almacenamiento', `
  window.localStorage.setItem=()=>{throw new Error('sin espacio')};
  beginNewCup();nextCup();assert.equal(state,'play');assert(!savingOK);
  pauseGame();resume();assert(!paused);
`);

scenario('Cambiar de selección y jugar un amistoso no altera el Mundial', `
  beginNewCup();nextCup();match.ga=2;pauseGame();menu();
  home=teams[2];away=teams[6];begin('quick');pauseGame();menu();
  continueCup();assert.equal(home,teams[0]);assert.equal(match.ga,2);assert(paused);
`);

scenario('Eliminación en cuartos y protección ante resultados repetidos', `
  beginNewCup();
  for(let i=0;i<3;i++){nextCup();match.ga=3;finish(home.id,'normal');afterMatch();}
  nextCup();match.gb=2;finish(match.b.id,'normal');backGame();
  assert.equal(state,'complete');assert.equal(loadCup().outcome.win,false);
`);

scenario('La inferioridad acaba al cumplir dos minutos equivalentes sin gol', `
  const {p}=kickoff();p.card=1;foul(p,match.players[8],true);
  advanceTimers(match,9.99);assert(p.off>0);advanceTimers(match,.02);
  assert(!p.off);assert.equal(p.card,0);
  assert.equal(new Set(match.players.slice(0,5).concat(match.bench).map(q=>q.number)).size,8);
`);

scenario('Al recuperar un pase en vuelo el receptor sigue siendo un jugador del partido', `
  beginNewCup();nextCup();match.stoppage=0;act('pass');
  const receiver=match.ball.receiver.i;
  pauseGame();menu();continueCup();
  assert.equal(match.ball.owner,null);assert.equal(match.ball.receiver,match.players[receiver]);
  resume();ticks(30);assert(Number.isFinite(match.ball.x));
`);

scenario('Las selecciones de uniforme parecido se distinguen en la cancha', `
  start(teams[0],teams[6],'AZULES');assert.notEqual(awayKit(match),teams[6].color);
  start(teams[0],teams[1],'CLÁSICO');assert.equal(awayKit(match),teams[1].color);
`);

scenario('La barrida automática toca primero el balón y conserva la posesión al levantarse', `
  const {p,b}=kickoff(),q=match.players[8];
  Object.assign(q,{x:p.x+53,y:p.y,vx:-80,vy:0});
  Object.assign(b,{x:q.x-12,y:q.y,owner:q,last:1});
  act('slide');
  assert.equal(p.slide.x,1);assert.equal(p.slide.y,0);
  ticks(9);
  assert(p.slide.hit);assert.equal(b.owner,p);assert.equal(b.last,0);
  assert.equal(p.card,0);assert(!match.restart);assert(sandDust.length);
  assert.equal(slidePose(p),1);assert.equal(p.energy,82);
  act('shot');act('pass');act('slide');
  assert.equal(b.owner,p);assert.equal(p.energy,82);
  ticks(29);assert(!p.slide);assert.equal(slidePose(p),0);assert.equal(b.owner,p);
`);

scenario('Se mantienen la dirección elegida y el tiempo de recuperación de la barrida', `
  const {p,b}=kickoff(),x=p.x,y=p.y;
  Object.assign(b,{owner:null,x:p.x+170,y:p.y+45,lock:2});
  joy.y=-.5;act('slide');joy.y=1;
  ticks(10);assert.equal(p.x,x);assert(p.y<y-25);assert.equal(p.slide.y,-1);
  assert(!b.owner);joy.y=0;ticks(28);
  assert(!p.slide);assert(p.y>y-50);
  const before=p.energy;act('slide');assert(!p.slide);assert.equal(p.energy,before);
  ticks(63);const recovered=p.energy;
  act('slide');assert(p.slide);assert.equal(p.energy,recovered-18);
`);

scenario('La barrida respeta posesión, portero, energía, saques y pausa', `
  const {p,b,g}=kickoff();
  for(const owner of [p,match.players[2],g]){
    b.owner=owner;act('slide');assert(!p.slide);assert.equal(p.energy,100);
  }
  b.owner=null;p.energy=17;act('slide');assert(!p.slide);assert.equal(p.energy,17);
  p.energy=100;match.stoppage=.1;act('slide');assert(!p.slide);
  restartOut(1,CX,T);match.stoppage=0;act('slide');assert(!p.slide);
  match.restart=null;b.owner=null;pauseGame();act('slide');assert(!p.slide);
  assert.equal(p.energy,100);
`);

scenario('Una barrida no intercepta un balón alto ni deja al jugador fuera de la cancha', `
  const {p,b}=kickoff();
  p.y=T+12;Object.assign(b,{owner:null,x:p.x,y:T+7,z:55,vz:60,lock:0});
  act('slide');ticks(14);assert(p.slide&&!p.slide.hit);assert(!b.owner);assert(p.y>=T+5);
`);

scenario('Llegar primero al rival es falta y entrar por detrás puede causar doble amarilla', `
  for(const [vx,previous,expected] of [[0,0,0],[85,0,1],[85,1,2]]){
    const {p,b}=kickoff(),q=match.players[8];
    p.card=previous;
    Object.assign(q,{x:p.x+14,y:p.y,vx,vy:0});
    Object.assign(b,{x:q.x+11,y:q.y,owner:q,last:1});
    act('slide');ticks(1);
    assert(!p.slide);assert.equal(match.restart.type,'LIBRE');assert.equal(b.owner,q);
    assert.equal(p.card,expected);assert.equal(!!p.off,expected===2);
    if(p.off)assert.notEqual(active,p.i);
  }
`);

scenario('El Mundial guarda una barrida en curso y un suplente entra de pie con su propio aspecto', `
  beginNewCup();nextCup();match.stoppage=0;
  const p=match.players[active],before=lookFor(p,match.a);
  Object.assign(match.ball,{owner:null,x:p.x+150,y:p.y,lock:1});
  act('slide');ticks(6);
  const pose=slidePose(p),ready=p.slideReady;
  pauseGame();frame(0);frame(4000);assert.equal(slidePose(p),pose);
  menu();continueCup();const restored=match.players[active];
  assert(paused);assert.equal(slidePose(restored),pose);assert.equal(restored.slideReady,ready);
  resume();ticks(2);assert(restored.slide);assert(restored.x>p.x);
  pauseGame();substitute(restored.i);assert(!restored.slide);assert.equal(restored.slideReady,0);
  assert.notEqual(lookFor(restored,match.a).hairKind,before.hairKind);
  assert.deepEqual(lookFor({i:1,number:before.number},match.a),before);
`);

scenario('El pie intercepta también el balón que está a menos de un paso', `
  const {p,b}=kickoff(),rival=match.players[8];
  Object.assign(rival,{x:p.x+14,y:p.y});
  Object.assign(b,{owner:rival,x:p.x+2,y:p.y,last:1});
  act('slide');ticks(1);
  assert.equal(b.owner,p);assert(!match.restart);
`);

// Exercise the actual ball flight and the receiver, including a held joystick.
const openPlay=`
  function lane(d=150){
    const {p,b}=kickoff(),r=match.players[4];
    Object.assign(p,{x:270,y:CY});Object.assign(b,{x:280,y:CY});
    Object.assign(r,{x:p.x+d,y:CY,vx:0,vy:68});
    for(const q of match.players)if(q!==p&&q!==r&&q.i)
      Object.assign(q,{x:q.side?R-60:L+60,y:T+20*q.i});
    return {p,b,r};
  }
`;

scenario('Pases rasos y centros al pie sin soltar el joystick, incluso al correr',openPlay+`
  for(const high of [false,true])for(const distance of [32,72,160,260,305]){
    for(const run of [false,true]){
      const {p,b,r}=lane(distance);
      joy.x=1;sprint=run;passTo(p,r,high);
      let peak=0;
      for(let i=0;i<90&&!b.owner&&!match.restart;i++){ticks(1);peak=Math.max(peak,b.z);}
      assert.equal(b.owner,r);assert.equal(active,r.i);assert(!b.flight);
      if(high)assert(peak>22);
    }
  }
`);

scenario('Un rival puede interceptar el pase y anular la orden de remate',openPlay+`
  const {p,b,r}=lane(175),q=match.players[8];
  Object.assign(q,{x:p.x+89,y:CY+6});passTo(p,r);
  toggleShot(true);ticks(4);toggleShot(false);assert.equal(pending.action,'shot');
  for(let i=0;i<40&&!b.owner;i++)ticks(1);
  assert.equal(b.owner,q);assert(!pending);assert(!r.anim);
`);

scenario('Tiro y devolución de primera, sin tener que repetir la pulsación',openPlay+`
  for(const action of ['shot','pass']){
    const {p,b,r}=lane();passTo(p,r);ticks(4);
    joy.y=-1;act(action);assert.equal(pending.action,action);joy.y=0;
    for(let i=0;i<40&&!r.anim;i++)ticks(1);
    assert(!pending);assert.equal(r.anim.kind,'kick');assert(!b.owner);
    if(action==='shot'){assert(b.vx>300&&b.vy<0);assert(!b.receiver);}
    else assert(b.receiver&&b.receiver!==r);
  }
`);

scenario('Se puede pedir la chilena mientras llega un centro',openPlay+`
  const {p,b,r}=lane(170);passTo(p,r,true);ticks(3);act('acro');
  assert.equal(pending.action,'acro');
  for(let i=0;i<70&&!r.anim;i++)ticks(1);
  assert.equal(r.anim.kind,'acro');assert(b.vx>400);assert(!pending);
`);

scenario('Presionar acerca al defensor, recupera de pie y soltar no dispara',`
  const {p,b}=kickoff(),r=match.players[8];
  Object.assign(r,{x:p.x+77,y:p.y,cd:2});
  Object.assign(b,{owner:r,last:1,x:r.x-12,y:r.y});
  toggleShot(true);ticks(6);assert(pressing&&p.vx>0);
  ticks(20);toggleShot(false);assert.equal(b.owner,p);assert(!pressing);assert(!shotHold);
`);

scenario('Cambio recorre todos los defensores disponibles y Cerca vuelve al más próximo',`
  const {p,b}=kickoff();b.owner=match.players[8];
  match.players[1].off=5;
  let selected=new Set();
  for(let i=0;i<3;i++){act('switch');selected.add(active);}
  assert.equal(selected.size,3);assert(!selected.has(1));assert(!selected.has(0));
  act('pass');assert.equal(active,p.i);
`);

scenario('Soltar el joystick un fotograma antes que Tiro mantiene la puntería',`
  const {b}=kickoff();joy.y=-1;toggleShot(true);ticks(10);
  joy.y=0;ticks(1);toggleShot(false);assert(b.vx>300&&b.vy<0);
`);

scenario('La pausa cancela la orden anticipada y guarda la trayectoria del pase',`
  beginNewCup();nextCup();match.stoppage=0;act('pass');ticks(3);
  const {x,y,until}=match.ball.flight;act('shot');assert(pending);pauseGame();
  assert(!pending);menu();continueCup();assert(paused);
  assert.equal(match.ball.flight.x,x);assert.equal(match.ball.flight.y,y);
  assert.equal(match.ball.flight.until,until);resume();ticks(3);assert(!pending);
`);

scenario('El gol se ve en la portería sin consumir tiempo antes del saque de centro',`
  const {b}=kickoff();const time=match.time;goal(1);ticks(18);
  assert.equal(match.gb,1);assert.equal(match.goalSide,1);assert(b.x<L);
  assert(!b.owner);assert.equal(match.time,time);
  ticks(38);assert.equal(match.goalSide,null);assert.equal(b.x,CX);assert.equal(b.owner.side,0);
  act('pass');assert(pending);ticks(46);assert(!pending);assert(b.receiver);assert.equal(match.gb,1);
`);

scenario('El nivel y las ayudas se guardan y la dificultad modifica la reacción del rival',`
  level=2;guides=false;savePreferences();level=1;guides=true;loadPreferences();
  assert.equal(level,2);assert(!guides);
  function advance(setting){
    level=setting;
    const {p,b}=kickoff(),r=match.players[8];Object.assign(r,{x:p.x+180,y:p.y,cd:1});
    b.owner=r;const x=r.x;ticks(12);return x-r.x;
  }
  assert(advance(0)<advance(1));assert(advance(1)<advance(2));
`);

scenario('La barrida conserva el impulso, frena y permite preparar el pase al levantarse', `
  const {p,b}=kickoff(),q=match.players[8];
  Object.assign(q,{x:p.x+58,y:p.y,vx:-80,vy:0,cd:2});
  Object.assign(b,{owner:q,x:q.x-12,y:q.y,last:1});
  act('slide');
  for(let i=0;i<14&&!p.slide.hit;i++)ticks(1);
  assert(p.slide.hit);assert.equal(b.owner,p);assert(q.impact);
  const touchX=p.x,speed=p.vx;
  ticks(3);
  assert(p.x>touchX&&p.x-touchX<7);assert(p.vx>=0&&p.vx<speed);
  assert(balance(q)>0);assert(dist(p,q)>13);
  while(clock<.44)ticks(1);
  act('pass');assert.equal(pending.action,'pass');
  ticks(12);
  assert(!p.slide);assert(!pending);assert(!b.owner);assert(b.receiver);
`);

scenario('El choque de hombros conserva el movimiento lateral y separa al grupo', `
  const {p}=kickoff(),q=match.players[8];
  Object.assign(p,{x:CX,y:CY,vx:110,vy:44});
  Object.assign(q,{x:CX+12,y:CY,vx:-85,vy:44});
  contacts(match,1/60);
  assert(dist(p,q)>14);assert(Math.abs(p.vx-q.vx)<.001);
  assert.equal(p.vy,44);assert.equal(q.vy,44);
  assert(p.impact&&q.impact);assert(p.impact.x*q.impact.x<0);
  clock+=.12;assert(balance(q)>0);clock+=.35;assert.equal(balance(q),0);
  q.x=p.x;q.y=p.y;contacts(match,1/60);
  assert(dist(p,q)>14);assert(Number.isFinite(p.x+q.y));
`);

scenario('Una entrada tardía muestra la caída antes de recolocar y no gasta tiempo de saque', `
  const {p,b}=kickoff(),r=match.players[8],x=p.x;
  Object.assign(r,{x:x+14,y:p.y,vx:85,vy:0});
  Object.assign(b,{owner:r,x:r.x+11,y:p.y,last:1});
  act('slide');ticks(1);
  assert.equal(match.restart.type,'LIBRE');assert(!p.slide);assert(p.spill);const time=match.time;
  assert(Math.abs(p.x-x)<6);assert(r.impact.trip);
  ticks(10);assert(slidePose(p)>.8);assert(balance(r)>.6);
  assert.equal(match.restart.left,4);assert.equal(match.time,time);
  ticks(50);assert.equal(slidePose(p),0);assert.equal(match.restart.left,4);
  assert(!match.restart.setup);assert(dist(p,r)>60);assert.equal(b.owner,r);
  ticks(1);assert(match.restart.left<4);
`);

scenario('No se roba de pie a través del cuerpo si el balón está protegido', `
  const {p,b}=kickoff(),q=match.players[8];
  Object.assign(q,{x:p.x+15,y:p.y});
  Object.assign(b,{owner:q,x:q.x+12,y:p.y,last:1});
  act('shot');assert.equal(b.owner,q);
  b.x=q.x-10;act('shot');assert.equal(b.owner,p);assert(q.impact);
  toggleShot(true);toggleShot(false);assert.equal(pending.action,'shot');ticks(8);
  assert.equal(b.owner,null);assert(b.vx>200);
`);

scenario('Cada dedo es dueño de su botón y cancelar un tiro no dispara', `
  const {p,b}=kickoff();
  pressAction('sprint',22);pressAction('shot',23);
  assert(!pressAction('shot',24));releaseInput(24,false);
  assert(sprint&&shotHold);
  releaseInput(23,true);assert(!shotHold&&sprint);assert.equal(b.owner,p);
  releaseInput(22,false);assert(!sprint);assert.equal(held.size,0);
  pressAction('shot',25);pressAction('sprint',26);suspendGame();
  assert(paused);assert(!sprint&&!shotHold&&!pressing);assert.equal(held.size,0);
  resume();releaseInput(25,false);assert.equal(b.owner,p);
`);

scenario('Un toque y el joystick invertido se conservan al volver al juego', `
  const {b}=kickoff();
  Object.assign(controlPrefs,{large:true,right:true,tap:true});savePreferences();
  Object.assign(controlPrefs,{large:false,right:false,tap:false});loadPreferences();
  assert(controlPrefs.large&&controlPrefs.right&&controlPrefs.tap);
  function tap(action){pressAction(action,1);releaseInput(1,false);}
  tap('sprint');assert(sprint);tap('sprint');assert(!sprint);
  b.owner=match.players[8];tap('shot');assert(pressing);tap('shot');assert(!pressing);
  b.owner=match.players[3];tap('shot');assert(b.vx>400);
`);

scenario('Un segundo dedo no cambia el joystick y perder la captura libera el control correcto', `
  kickoff();
  function finger(id,x){return {pointerId:id,clientX:x,clientY:50,button:0,preventDefault(){}};}
  stick.onpointerdown(finger(10,89));assert(joy.x>.7);
  stick.onpointerdown(finger(11,15));assert(joy.x>.7);
  events.pointerup(finger(11,15));assert(joy.x>.7);
  events.pointermove(finger(10,10));assert(joy.x<-.7);
  stick.onlostpointercapture(finger(10,10));assert.equal(joy.x,0);
  assert(!held.has('stick'));
`);

scenario('El teclado no se queda pulsado al cambiar de ventana', `
  kickoff();
  for(const key of ['d','Shift','z'])events.keydown({key,preventDefault(){}});
  assert(sprint&&shotHold&&movementInput().x>.9);
  events.blur();assert(paused);assert(!shotHold&&!sprint);assert.equal(movementInput().len,0);
  resume();events.keyup({key:'z'});assert.equal(match.ball.owner,match.players[3]);
`);
