const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const $=id=>document.getElementById(id),W=canvas.width,H=canvas.height;
const prices={shield:100,magnet:150,basket:200,scroll:100};
const labels={shield:"Star Shield",magnet:"Star Magnet",basket:"Golden Basket",scroll:"Secret Scroll"};
let data=loadData(),basket,items,score,lives,timeLeft,running,last,spawn,dir,shieldOn,magnetOn;
function loadData(){try{return Object.assign({points:0,owned:{shield:0,magnet:0,basket:false,scroll:false}},JSON.parse(localStorage.getItem("starDeluxeSave")||"{}"))}catch(e){return {points:0,owned:{shield:0,magnet:0,basket:false,scroll:false}}}}
function save(){localStorage.setItem("starDeluxeSave",JSON.stringify(data));updateShop()}
function updateShop(){
  $("coins").textContent=data.points;$("shop-coins").textContent=data.points;
  document.querySelectorAll(".buy").forEach(btn=>{
    const id=btn.dataset.item,owned=id==="basket"||id==="scroll"?data.owned[id]:data.owned[id]>0;
    btn.disabled=owned||data.points<prices[id];
    btn.textContent=owned?(id==="basket"?"Owned":id==="scroll"?"Unlocked":"Owned"):"Buy";
  });
}
function hud(){$("score").textContent=score;$("time").textContent=Math.ceil(timeLeft)}
function reset(){basket={x:202,y:490,w:76,h:24};items=[];score=0;lives=3;timeLeft=45;spawn=0;last=0;dir=0;shieldOn=data.owned.shield>0;magnetOn=data.owned.magnet>0;if(shieldOn)data.owned.shield--;if(magnetOn)data.owned.magnet--;save();hud()}
function background(){ctx.fillStyle="#0c1428";ctx.fillRect(0,0,W,H);for(let i=0;i<58;i++){ctx.fillStyle="rgba(255,255,255,.32)";ctx.fillRect((i*83)%W,(i*137)%H,2,2)}}
function drawBasket(){ctx.fillStyle=data.owned.basket?"#f5d76e":"#ffca62";ctx.beginPath();ctx.roundRect(basket.x,basket.y,basket.w,basket.h,8);ctx.fill();ctx.strokeStyle="#fff0b0";ctx.lineWidth=4;ctx.beginPath();ctx.arc(basket.x+38,basket.y+3,24,Math.PI,0);ctx.stroke();if(shieldOn){ctx.strokeStyle="#83e9ff";ctx.lineWidth=3;ctx.strokeRect(basket.x-5,basket.y-8,basket.w+10,basket.h+16)}}
function draw(){background();items.forEach(o=>{ctx.font="29px system-ui";ctx.textAlign="center";ctx.fillText(o.bomb?"💣":"⭐",o.x,o.y)});drawBasket();ctx.font="18px system-ui";ctx.textAlign="left";ctx.fillText("❤️".repeat(lives)+"♡".repeat(3-lives),14,28);if(magnetOn){ctx.font="13px system-ui";ctx.fillText("🧲 MAGNET ACTIVE",14,49)}}
function finish(msg){running=false;$("message").textContent=msg;$("details").textContent=`You earned ${score} points this round. Your total balance is ${data.points} points. Visit the shop for upgrades!`;$("start").textContent="Play Again";$("overlay").classList.remove("hide")}
function start(){reset();running=true;$("overlay").classList.add("hide");requestAnimationFrame(loop)}
function loop(t){if(!running)return;let dt=Math.min((t-(last||t))/1000,.04);last=t;timeLeft-=dt;if(timeLeft<=0){timeLeft=0;hud();finish("Time's up!");return}
basket.x=Math.max(4,Math.min(W-basket.w-4,basket.x+dir*340*dt));spawn-=dt;
if(spawn<=0){let bomb=Math.random()<.23;items.push({x:20+Math.random()*(W-40),y:-25,bomb,speed:150+Math.random()*100+score*.8});spawn=Math.max(.32,.85-score/550)}
items.forEach(o=>{o.y+=o.speed*dt;if(magnetOn&&!o.bomb){let dx=(basket.x+basket.w/2)-o.x;o.x+=Math.sign(dx)*Math.min(Math.abs(dx),100*dt)}})
items=items.filter(o=>{let reach=magnetOn&&!o.bomb?25:8;let hit=o.y>basket.y-12&&o.y<basket.y+basket.h+15&&o.x>basket.x-reach&&o.x<basket.x+basket.w+reach;if(hit){if(o.bomb){if(shieldOn){shieldOn=false}else lives--}else{score+=10;data.points+=10;updateShop()}return false}return o.y<H+30});
hud();draw();if(lives<=0){finish("Game over!");return}requestAnimationFrame(loop)}
function setDir(d){dir=d}
document.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a"){e.preventDefault();setDir(-1)}if(e.key==="ArrowRight"||e.key.toLowerCase()==="d"){e.preventDefault();setDir(1)}});
document.addEventListener("keyup",e=>{if(["ArrowLeft","ArrowRight","a","d"].includes(e.key))setDir(0)});
function hold(id,d){let b=$(id);b.addEventListener("pointerdown",e=>{e.preventDefault();setDir(d);b.setPointerCapture(e.pointerId)});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,()=>setDir(0)))}
hold("left",-1);hold("right",1);
canvas.addEventListener("pointermove",e=>{if(!running)return;let r=canvas.getBoundingClientRect();basket.x=Math.max(0,Math.min(W-basket.w,(e.clientX-r.left)*W/r.width-basket.w/2))});
$("start").addEventListener("click",start);
document.querySelectorAll(".buy").forEach(btn=>btn.addEventListener("click",()=>{
 const id=btn.dataset.item,cost=prices[id];if(data.points<cost)return;
 if((id==="basket"||id==="scroll")&&data.owned[id])return;
 if(id==="basket"||id==="scroll")data.owned[id]=true;else data.owned[id]++;
 data.points-=cost;save();
 if(id==="scroll"){$("scroll-modal").classList.add("show");$("scroll-modal").setAttribute("aria-hidden","false")}
}));
function closeLetter(){$("scroll-modal").classList.remove("show");$("scroll-modal").setAttribute("aria-hidden","true")}
$("close-letter").addEventListener("click",closeLetter);
$("scroll-modal").addEventListener("click",e=>{if(e.target===$("scroll-modal"))closeLetter()});
reset();updateShop();draw();
