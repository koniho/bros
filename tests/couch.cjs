// node tests/couch.cjs
const assert=require('node:assert/strict');
const {room,step,toggle,arrived,contact}=require('../docs/couch/physics.js');
const idle={x:0,y:0},dt=1/120;
for(let level=0;level<3;level++){
  const s=room(level),[blue,orange]=s.players;
  const start=s.x;
  toggle(s,0);
  for(let j=0;j<120;j++)step(s,{x:1,y:0},dt);
  assert.equal(s.x,start,'one grip cannot carry');
  toggle(s,1);
  function go(x,y,tx,ty){
    orange.target={x:tx,y:ty};
    for(let j=0;j<550;j++){
      const dx=x-blue.x,dy=y-blue.y,f=Math.max(1,Math.hypot(dx,dy)/50);
      step(s,{x:dx/f,y:dy/f},dt);
      for(const wall of s.walls)assert.ok((contact(s,wall)?.amount||0)<=.4);
    }
  }
  if(level===1){go(572,539,1124,539);go(104,585,656,585)}
  else {go(145,536,697,536);go(552,531,1104,531);go(974,546,1526,546)}
  assert.ok(arrived(s));
  toggle(s,level%2);assert.ok(!s.won);
  toggle(s,1-level%2);assert.ok(s.won);
}
const s=room();
const initial=s.a;
toggle(s,0);toggle(s,1);
s.players[1].target={x:790,y:550};
for(let i=0;i<80;i++)step(s,idle,dt);
assert.ok(s.a>initial+.1,'moving one end pivots the load');
s.pots.push({x:s.x,y:s.y});
step(s,idle,dt);
assert.ok(s.pots.at(-1).broken);
toggle(s,1);
const x=s.x;
for(let i=0;i<50;i++)step(s,{x:1,y:0},dt);
assert.equal(x,s.x,'a released end stops the load');
console.log('Passed three deliveries, wall clearance, grip, torque and breakage checks');
