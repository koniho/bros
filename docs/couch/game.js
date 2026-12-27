'use strict';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const sprites=new Image();
sprites.src='movers.webp';
const keys=new Set();
let s,level=0,padDown=false,last=performance.now(),audio,acc=0,dirty=true;
let remark='',until=0,drag=false;
function speak(line){remark=line;until=s.time+2.8}
function sound(f,volume=.05){
  if(!audio)return;
  const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
  o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(f*.52,now+.17);
  g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.0001,now+.3);
  o.connect(g).connect(audio.destination);o.start();o.stop(now+.32);
}
function enable(){
  if(!audio&&window.AudioContext)audio=new AudioContext();
  if(audio?.state==='suspended')audio.resume();
}
function reset(){
  s=room(level);until=0;keys.clear();dirty=true;
  $('end').hidden=true;
  $('job').textContent=['I · Just one couch','II · On second thought','III · The deposit'][level];
}
function grip(i){
  if(s.won)return;
  toggle(s,i);sound(s.players[i].held?185:90);dirty=true;until=0;
  if(s.won){
    $('end').hidden=false;
    $('headline').textContent=['“Looks good in here.”','“You were right the first time.”','“I owe you one.”'][level];
    $('result').textContent=damage()+' · '+Math.floor(s.time)+' seconds';
    $('again').textContent=['Move it back','One last favour','Start over'][level];
  }else if(!s.players[i].held&&!s.players[i].target&&!arrived(s))speak('“Give me a second. My fingers.”');
}
$('reset').onclick=$('retry').onclick=reset;
$('again').onclick=()=>{level=(level+1)%3;reset()};
$('grip').onclick=()=>grip(1);
$('stop').onclick=()=>{s.players[1].target=null;dirty=true};
const promptText=`Play the orange mover P2 in BROS. Use only mouse clicks. Click Grab end. I control blue with WASD. Wait for both grips. Click the floor where your orange mover should walk, NOT the couch center. A click keeps pulling toward that spot until reached or stopped. Click Stop to quit pulling. Move in stages, watch my end and adjust. On the first move bring your end right and down toward the middle of the doorway while I bring mine up. Then walk across the red rug toward its right edge so the couch lies across the rug. When the game says both can let go, click Let go. Listen to my cues. Never restart or use keyboard.`;
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(promptText);$('copy').textContent='Copied';setTimeout(()=>$('copy').textContent='Copy Skydive prompt',1800)}
  catch{window.prompt('Copy for Skydive',promptText)}
};
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat){enable();grip(0)}}
  keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();drag=false});
window.addEventListener('pointerdown',enable);
function point(e){
  const r=canvas.getBoundingClientRect();
  const t={x:clamp((e.clientX-r.left)*1672/r.width,45,1627),y:clamp((e.clientY-r.top)*941/r.height,270,885)};
  if(!s.players[1].held&&distance(t,endAt(s,1))<80){grip(1);drag=false;return}
  s.players[1].target=t;dirty=true;
}
canvas.onpointerdown=e=>{if(!s.won){drag=true;canvas.setPointerCapture(e.pointerId);point(e)}};
canvas.onpointermove=e=>{if(drag)point(e)};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=false;
function damage(){
  const n=s.pots.filter(p=>p.broken).length;
  return n===0?'Porcelain intact':n+' vase'+(n===1?'':'s')+' broken';
}
function line(){
  if(s.won)return '“You staying for dinner?”';
  if(arrived(s))return 'That’s the spot! Both can let go.';
  if(s.time<until)return remark;
  if(!s.players.some(p=>p.held))return ['“Hey man, you busy this weekend? Help me get this onto the red rug.”','“Actually … can we put it back on the bare floor?”','“Back to the rug. Mind the boxes this time.”'][level];
  if(!s.players.every(p=>p.held))return s.players[0].held?'“Orange, grab your end.”':'“Blue, grab your end.”';
  if(distance(s,s.goal)<145)return '“Can we get it parallel to the windows?”';
  if(abs(s.x-830)<200)return '“Watch your knuckles.”';
  return level===1?'“On the bare floor, longways under the windows.”':'“Across the middle of the rug. I’ll get the drinks after.”';
}
function label(id,text){if($(id).textContent!==text)$(id).textContent=text}
function update(){
  label('grip',s.players[1].held?'Let go':'Grab end');
  label('blue',s.players[0].held?'P1 · Holding':'P1 · Free');
  label('say',line());label('score',damage());
}
function circle(x,y,r,fill,stroke){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.stroke()}
}
function vase(p){
  ctx.save();ctx.translate(p.x,p.y);
  if(p.broken){
    for(let k=0;k<11;k++){
      ctx.rotate(2.4);ctx.fillStyle=k%3?'#e5dabe':'#295270';
      const d=(16+9*(k%4))*min(1,(s.time-p.broken)*4);
      ctx.beginPath();ctx.moveTo(d,0);ctx.lineTo(d+14,6);ctx.lineTo(d+5,-9);ctx.fill();
    }
  }else{
    circle(-9,9,33,'#2d120968');
    const g=ctx.createRadialGradient(9,-10,2,0,0,31);
    g.addColorStop(0,'#fff8dc');g.addColorStop(.7,'#f2e1bc');g.addColorStop(1,'#857050');
    circle(0,0,31,g,'#493327');
    for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);circle(0,22,4,'#295373')}
    circle(0,0,16,'#fff6da','#234063');circle(0,0,10,'#432d20','#bc8a45');
  }
  ctx.restore();
}
function draw(){
  ctx.clearRect(0,0,1672,941);
  ctx.save();ctx.translate(s.goal.x,s.goal.y);
  ctx.strokeStyle=arrived(s)?'#b8ffc0':'#fff0c3';ctx.lineWidth=4;
  ctx.setLineDash([16,11]);ctx.beginPath();ctx.roundRect(-243,-87,486,174,30);
  ctx.fillStyle=arrived(s)?'#60ec8038':'#ffdc8822';ctx.fill();ctx.stroke();ctx.restore();
  for(const b of s.crates){
    ctx.save();ctx.translate(b.x-b.w,b.y-b.h);
    ctx.shadowColor='#30140288';ctx.shadowBlur=13;ctx.shadowOffsetY=12;
    ctx.fillStyle='#b7834b';ctx.fillRect(0,0,b.w*2,b.h*2);
    ctx.shadowBlur=ctx.shadowOffsetY=0;ctx.strokeStyle='#573617';ctx.lineWidth=4;
    ctx.strokeRect(0,0,b.w*2,b.h*2);ctx.fillStyle='#dfba78';ctx.fillRect(b.w-13,0,26,b.h*2);
    ctx.fillStyle='#f3dbab';ctx.fillRect(6,17,42,32);ctx.fillStyle='#573617';ctx.font='25px Georgia';ctx.fillText('↑↑',13,41);
    ctx.restore();
  }
  s.pots.forEach(vase);
  for(const p of s.players)if(p.target){
    ctx.save();ctx.strokeStyle='#fff1be';ctx.lineWidth=3;ctx.setLineDash([7,9]);ctx.beginPath();
    ctx.moveTo(p.x,p.y);ctx.lineTo(p.target.x,p.target.y);ctx.stroke();ctx.restore();
    circle(p.target.x,p.target.y,17,'#b44720aa','#fff3cb');circle(p.target.x,p.target.y,5,'#fff3cb');
  }
  if(!sprites.naturalWidth)return;
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);
  ctx.shadowColor='#241208aa';ctx.shadowBlur=21;ctx.shadowOffsetX=-12;ctx.shadowOffsetY=s.players.every(p=>p.held)?27:9;
  ctx.drawImage(sprites,0,0,1050,255,-232,-75,464,150);ctx.restore();
  s.players.forEach((p,i)=>{
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.facing-Math.PI/2+.04*sin(p.step));
    ctx.shadowColor='#261508aa';ctx.shadowBlur=12;ctx.shadowOffsetY=8;
    ctx.drawImage(sprites,i?642:141,265,265,260,-58,-48,116,113);ctx.restore();
    const anchor=endAt(s,i);
    if(!p.held&&distance(p,anchor)>58)circle(anchor.x,anchor.y,22,i?'#ae4820bb':'#174361bb','#ffefd2');
    const x=p.x+(p.x>1550?-66:64),y=p.y-52;
    circle(x,y,26,i?'#aa3b15':'#174168',p.held?'#fff8c4':'#deb886');
    ctx.font='bold 23px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff6db';ctx.fillText('P'+(i+1),x,y+8);
  });
}
sprites.onload=()=>dirty=true;
function frame(now){
  const pad=document.hasFocus()&&navigator.getGamepads?.().find(Boolean);
  const down=!!pad?.buttons?.[0]?.pressed;
  if(down&&!padDown)grip(0);
  padDown=down;
  const axis=i=>abs(pad?.axes?.[i])>.16?pad.axes[i]:0;
  const x=keys.has('KeyD')-keys.has('KeyA')+axis(0),y=keys.has('KeyS')-keys.has('KeyW')+axis(1);
  const scale=max(1,hypot(x,y)),input={x:x/scale,y:y/scale};
  acc+=min(.12,(now-last)/1000);last=now;
  const bumps=s.bumps,broke=damage();
  const moving=!!(x||y||s.players.some(p=>p.target)||hypot(s.vx,s.vy)+abs(s.w)*270>.05);
  while(acc>=1/120){step(s,input,1/120);acc-=1/120}
  if(s.bumps>bumps){sound(105,.12);speak('“Your left or my left?”')}
  if(damage()!==broke){sound(1460);sound(2380);speak('“I never liked that one anyway.”')}
  if(moving||dirty||s.pots.some(p=>p.broken&&s.time-p.broken<.4)){draw();dirty=false}
  update();requestAnimationFrame(frame);
}
reset();requestAnimationFrame(frame);
