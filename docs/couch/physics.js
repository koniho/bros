// Coordinates in the apartment illustration. Fixed steps keep contacts stable.
const {cos,sin,abs,hypot,min,max}=Math;
const clamp=(n,l,h)=>min(h,max(l,n));
const reach=276, half=226, depth=69;
const dot=(a,b)=>a.x*b.x+a.y*b.y;
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const endAt=(s,i)=>({x:s.x+(i?1:-1)*reach*cos(s.a),y:s.y+(i?1:-1)*reach*sin(s.a)});
const block=(x,y,w,h)=>({x,y,w:w/2,h:h/2});
function room(level=0){
  const back=level===1;
  const crates=level===0?[]:level===1?[block(744,376,126,126),block(929,698,116,116)]:
    [block(735,706,136,136),block(933,353,122,122)];
  const s={x:back?1250:376,y:back?545:580,a:back?0:-1.31,vx:0,vy:0,w:0,
    goal:{x:back?380:1250,y:back?585:546},level,crates,
    walls:[block(-100,470,226,1000),block(1772,470,226,1000),block(836,1016,1750,202),
      block(836,113,1750,254),block(830,156,44,320),block(830,845,46,208),...crates],
    pots:(back?[[660,570],[288,397],[1014,474]]:[[679,390],[987,670],[1460,334]]).map(([x,y])=>({x,y})),
    bumps:0,cool:0,time:0,won:false};
  s.players=[0,1].map(i=>({...endAt(s,i),held:false,target:null,facing:s.a-i*Math.PI,step:0}));
  return s;
}
// Separating axes for a rotated rectangle against each axis-aligned obstacle.
// Return the shortest outward correction and the approximate contact point.
function contact(s,b,L=half,D=depth){
  const u={x:cos(s.a),y:sin(s.a)},v={x:-u.y,y:u.x};
  const dx=s.x-b.x,dy=s.y-b.y;
  let best=Infinity,n;
  for(const k of [{x:1,y:0},{x:0,y:1},u,v]){
    const d=dx*k.x+dy*k.y;
    const overlap=b.w*abs(k.x)+b.h*abs(k.y)+L*abs(dot(k,u))+D*abs(dot(k,v))-abs(d);
    if(overlap<=0)return null;
    if(overlap<best){best=overlap;n={x:k.x*Math.sign(d||1),y:k.y*Math.sign(d||1)}}
  }
  const px=clamp(s.x,b.x-b.w,b.x+b.w),py=clamp(s.y,b.y-b.h,b.y+b.h);
  return {n,amount:best,lever:(px-s.x)*n.y-(py-s.y)*n.x};
}
function arrived(s){
  return abs(s.x-s.goal.x)<80 && abs(s.y-s.goal.y)<65 && abs(sin(s.a))<.31;
}
function toggle(s,i){
  const p=s.players[i];
  p.target=null;
  if(p.held){p.held=false;s.vx=s.vy=s.w=0;s.won=arrived(s)&&s.players.every(q=>!q.held)}
  else if(distance(p,endAt(s,i))<58)p.held=true;
  else p.target={...endAt(s,i),grab:true};
}
function moveTo(p,t,speed){
  const dx=t.x-p.x,dy=t.y-p.y,f=min(4,speed/(hypot(dx,dy)||1));
  return {x:dx*f,y:dy*f};
}
function walk(s,p,m,dt){
  const before={...p};
  for(const k of ['x','y']){
    p[k]+=m[k]*dt;
    if(s.walls.some(b=>abs(p.x-b.x)<b.w+29&&abs(p.y-b.y)<b.h+29) ||
      contact(s,block(p.x,p.y,40,40)))p[k]=before[k];
  }
  if(hypot(m.x,m.y)>1)p.facing=Math.atan2(m.y,m.x);
  if(p.target&&distance(p,p.target)<10){p.held=!!p.target.grab;p.target=null}
}
function step(s,input,dt){
  if(s.won)return;
  s.time+=dt;s.cool-=dt;
  const old=s.players.map(p=>({...p}));
  const motions=s.players.map((p,i)=>{
    if(i===0&&(input.x||input.y))p.target=null;
    if(p.target&&!p.target.grab&&distance(p,p.target)<12)p.target=null;
    const speed=p.held?220:300;
    const m=p.target?moveTo(p,p.target,speed):i?{x:0,y:0}:{x:input.x*speed,y:input.y*speed};
    if(!p.held)walk(s,p,m,dt);
    return m;
  });
  if(s.players.every(p=>p.held)){
    const [l,r]=motions,blend=1-Math.exp(-10*dt);
    // Common velocity translates. Opposing transverse motion turns the sofa.
    s.vx+=((l.x+r.x)/2-s.vx)*blend;
    s.vy+=((l.y+r.y)/2-s.vy)*blend;
    s.w+=(((r.y-l.y)*cos(s.a)-(r.x-l.x)*sin(s.a))/(2*reach)-s.w)*blend;
    const previous={x:s.x,y:s.y,a:s.a};
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.w*dt;
    for(let k=0;k<5;k++){
      for(const b of s.walls){
        const hit=contact(s,b);
        if(hit){
          const {n,amount,lever}=hit;
          const inertia=24000,denom=1+lever*lever/inertia;
          const impulse=min(0,s.vx*n.x+s.vy*n.y+s.w*lever)/denom;
          if(impulse<-18&&s.cool<=0){s.bumps++;s.cool=1.2}
          s.vx-=n.x*impulse;s.vy-=n.y*impulse;s.w-=lever*impulse/inertia;
          s.x+=n.x*amount/denom;s.y+=n.y*amount/denom;s.a+=lever*amount/(inertia*denom);
        }
        for(let i=0;i<2;i++){
          const p=endAt(s,i),dx=p.x-b.x,dy=p.y-b.y;
          const ox=b.w+30-abs(dx),oy=b.h+30-abs(dy);
          if(ox>0&&oy>0){
            if(ox<oy)s.x+=Math.sign(dx)*ox;
            else s.y+=Math.sign(dy)*oy;
          }
        }
      }
    }
    // Reject unresolved contacts in tight corners instead of tunnelling through.
    if(s.walls.some(b=>(contact(s,b)?.amount||0)>.4)){
      Object.assign(s,previous,{vx:0,vy:0,w:0});
    }
    for(const pot of s.pots)if(!pot.broken && contact(s,block(pot.x,pot.y,42,42)))pot.broken=s.time;
  }
  s.players.forEach((p,i)=>{
    if(p.held){Object.assign(p,endAt(s,i));p.facing=s.a-i*Math.PI}
    p.step+=distance(p,old[i])*.055;
  });
}
if(typeof module!=='undefined')module.exports={room,step,toggle,arrived,contact,endAt};
