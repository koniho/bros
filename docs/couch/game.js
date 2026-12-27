'use strict';
const el = id => document.getElementById(id);
const keys = new Set();
let x, y, angle, target, p1, p2, following, won, warning, until;
let previous = performance.now(), padDown = false;
function reset() {
  x = 224; y = 255; angle = target = -90;
  p1 = p2 = following = won = false;
  keys.clear();
  until = 0;
  draw();
}
const turning = () => angle !== target;
const vertical = () => target % 180 !== 0;
const placed = () => !turning() && !vertical() && Math.abs(x-688)<=14 && Math.abs(y-255)<=9;
function warn(message) {
  warning = message;
  until = performance.now()+1400;
}
function grip() {
  if (won || turning()) return;
  p1 = !p1;
  if (!p1) following = false;
  until = 0;
  draw();
}
el('reset').onclick = reset;
el('grip').onclick = () => { p2 = true; until = 0; draw(); };
el('turn').onclick = () => {
  // Reserve the sweep of both carriers for a quarter turn.
  if (x<166 || x>734 || Math.abs(x-450)<166 || y<166 || y>344) {
    warn('No room to turn. Move toward the middle of either room.');
    return;
  }
  target += 90;
  until = 0;
  draw();
};
el('follow').onclick = () => { following = true; until = 0; draw(); };
el('hold').onclick = () => { following = false; until = 0; draw(); };
el('drop').onclick = () => {
  p2 = following = false;
  until = 0;
  draw();
};
function message() {
  if (won) return 'Delivered!   “Thanks, man. Pizza’s on me.”';
  if (turning()) return 'Easy … keep turning.';
  if (performance.now()<until) return warning;
  if (placed()) return 'Perfect spot. P2 click Set down and P1 release with Space or A.';
  if (!p1 && !p2) return 'Both grab an end. P1 press Space or A, P2 click Grab couch.';
  if (!p1) return 'P2 is ready. P1 press Space or A to lift.';
  if (!p2) return 'P1 has a grip. P2 click Grab couch.';
  if (vertical() && x<450) return 'Too wide for the doorway. P2 click Turn 90°.';
  if (!following) return 'Holding still. P2 click Follow P1 to carry together.';
  if (vertical()) return 'P2 turn the couch to match the outline.';
  if (x<575) return 'P1 steer right through the doorway. P2 can hold to stop.';
  return 'P1 line up with the outline. Move ' + (Math.abs(y-255)>9 ? (y>255?'up':'down') : (x<688?'right':'left')) + '.';
}
function draw() {
  if (placed() && !p1 && !p2) won = true;
  const rad = angle*Math.PI/180;
  el('team').setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`);
  for (const [id,sign,gripped] of [['one',-1,p1],['two',1,p2]]) {
    const cx = x+sign*124*Math.cos(rad)+42*Math.sin(rad);
    const cy = y+sign*124*Math.sin(rad)-42*Math.cos(rad);
    el(id).setAttribute('transform',`translate(${cx} ${cy})`);
    el(id).style.opacity = gripped ? 1 : .68;
  }
  el('goal').style.fill = placed() ? '#98be8b' : '';
  el('sofa').style.filter = p1 && p2 ? 'drop-shadow(3px 6px 3px #432a2180)' : '';
  el('player').textContent = p1 ? 'P1 · Gripping' : 'P1 · Hands free';
  el('grip').textContent = p2 ? '✓ Gripping' : 'Grab couch';
  el('grip').disabled = p2 || won;
  el('turn').disabled = el('follow').disabled = !p1 || !p2 || turning();
  el('hold').disabled = el('drop').disabled = !p2 || turning();
  el('hold').setAttribute('aria-pressed',p2 && !following);
  el('follow').setAttribute('aria-pressed',following);
  const msg = message();
  if (el('status').textContent !== msg) el('status').textContent = msg;
}
const obstacles = [[18,18,116,160],[770,382,857,466],[433,18,467,188],[433,322,467,492]];
function fits(cx,cy) {
  const w = vertical()?40:144, h = vertical()?144:40;
  return cx-w>=18 && cx+w<=882 && cy-h>=18 && cy+h<=492 &&
    !obstacles.some(([l,t,r,b])=>cx+w>l && cx-w<r && cy+h>t && cy-h<b);
}
window.addEventListener('keydown', e=>{
  if (e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.code==='Space') {
    e.preventDefault();
    if (!e.repeat) grip();
  } else keys.add(e.code);
});
window.addEventListener('keyup', e=>keys.delete(e.code));
window.addEventListener('blur', ()=>keys.clear());
function frame(now) {
  const dt = Math.min(.05,(now-previous)/1000);
  previous = now;
  const pad = document.hasFocus() && navigator.getGamepads?.().find(Boolean);
  const pressed = !!pad?.buttons?.[0]?.pressed;
  if (pressed && !padDown) grip();
  padDown = pressed;
  let changed = false;
  if (turning()) {
    angle = Math.min(target,angle+160*dt);
    changed = true;
  } else if (following && p1 && p2) {
    const axis = i=>Math.abs(pad?.axes?.[i])>.18 ? pad.axes[i] : 0;
    const dx = keys.has('KeyD')-keys.has('KeyA')+axis(0);
    const dy = keys.has('KeyS')-keys.has('KeyW')+axis(1);
    const step = dt*105/Math.max(1,Math.hypot(dx,dy));
    if (dx || dy) {
      changed = true;
      const oldX=x, oldY=y;
      if (fits(x+dx*step,y)) x+=dx*step;
      if (fits(x,y+dy*step)) y+=dy*step;
      if (oldX===x && oldY===y) warn(vertical()?'Back up and turn in the middle of the room.':'Mind the walls. Line up with the centre of the door.');
      else until=0;
    }
  }
  if (until && now>=until) { until=0; changed=true; }
  if (changed) draw();
  requestAnimationFrame(frame);
}
const promptText = 'Play BROS with me as Player 2. Use only the Player 2 mouse buttons, never the keyboard or Restart. I steer with a gamepad or WASD. Click Grab couch, wait for my grip, then Turn 90° once to align horizontally. Click Follow P1 after the turn. Watch the bottom message. When the game says Perfect spot, click Set down. If I ask you to stop, click Hold still and wait for me to say follow. If you lose track, read the status and wait for my cue.';
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(promptText);
    el('copy').textContent='Prompt copied';
    setTimeout(()=>el('copy').textContent='Copy Skydive prompt',2200);
  } catch { window.prompt('Copy for Skydive',promptText); }
};
reset();
requestAnimationFrame(frame);
