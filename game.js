const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const W=canvas.width,H=canvas.height;
let basket,items,score,lives,timeLeft,running,last,spawn,dir,best=Number(localStorage.getItem('starBest')||0);
$('best').textContent=best;
function reset(){basket={x:202,y:500,w:76,h:24};items=[];score=0;lives=3;timeLeft=45;spawn=0;last=0;dir=0;hud()}
function hud(){$('score').textContent=score;$('time').textContent=Math.ceil(timeLeft)}
function background(){ctx.fillStyle='#0c1428';ctx.fillRect(0,0,W,H);for(let i=0;i<60;i++){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect((i*83)%W,(i*137)%H,2,2)}}
function basketDraw(){ctx.fillStyle='#ffca62';ctx.beginPath();ctx.roundRect(basket.x,basket.y,basket.w,basket.h,8);ctx.fill();ctx.strokeStyle='#fff0b0';ctx.lineWidth=4;ctx.beginPath();ctx.arc(basket.x+38,basket.y+3,24,Math.PI,0);ctx.stroke()}
function draw(){background();items.forEach(o=>{ctx.font='29px system-ui';ctx.textAlign='center';ctx.fillText(o.bomb?'💣':'⭐',o.x,o.y)});basketDraw();ctx.font='18px system-ui';ctx.textAlign='left';ctx.fillText('❤️'.repeat(lives)+'♡'.repeat(3-lives),14,28)}
function finish(msg){running=false;$('message').textContent=msg;$('details').textContent=`Your score: ${score} · Best: ${best}`;$('start').textContent='Play Again';$('overlay').classList.remove('hide')}
function start(){reset();running=true;$('overlay').classList.add('hide');requestAnimationFrame(loop)}
function loop(t){if(!running)return;let dt=Math.min((t-(last||t))/1000,.04);last=t;timeLeft-=dt;if(timeLeft<=0){timeLeft=0;hud();finish("Time's up!");return}
basket.x=Math.max(4,Math.min(W-basket.w-4,basket.x+dir*340*dt));spawn-=dt;
if(spawn<=0){let bomb=Math.random()<.23;items.push({x:20+Math.random()*(W-40),y:-25,bomb,speed:150+Math.random()*100+score});spawn=Math.max(.32,.85-score/500)}
items.forEach(o=>o.y+=o.speed*dt);
items=items.filter(o=>{let hit=o.y>basket.y-10&&o.y<basket.y+basket.h+15&&o.x>basket.x-8&&o.x<basket.x+basket.w+8;if(hit){if(o.bomb)lives--;else score+=10;return false}return o.y<H+30});
if(score>best){best=score;localStorage.setItem('starBest',best);$('best').textContent=best}
hud();draw();if(lives<=0){finish('Game over!');return}requestAnimationFrame(loop)}
function direction(d){dir=d}
document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a'){e.preventDefault();direction(-1)}if(e.key==='ArrowRight'||e.key.toLowerCase()==='d'){e.preventDefault();direction(1)}});
document.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))direction(0)});
function hold(id,d){let b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();direction(d);b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>direction(0)))}
hold('left',-1);hold('right',1);
canvas.addEventListener('pointermove',e=>{if(!running)return;let r=canvas.getBoundingClientRect();basket.x=(e.clientX-r.left)*W/r.width-basket.w/2});
$('start').addEventListener('click',start);
reset();draw();
