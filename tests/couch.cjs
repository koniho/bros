// Run with node tests/couch.cjs. Simulate mouse, keyboard and standard gamepad.
const vm = require('node:vm'), assert = require('node:assert/strict');
const controls = {}, events = {}, pad = {buttons:[{pressed:false}],axes:[0,0]};
let now = 0, tick;
const ctx = vm.createContext({
  document:{getElementById:id=>controls[id]??={style:{},setAttribute(){}},hasFocus:()=>true},
  window:{addEventListener:(type,fn)=>events[type]=fn},
  navigator:{getGamepads:()=>[pad]}, performance:{now:()=>now},
  requestAnimationFrame:fn=>tick=fn
});
vm.runInContext(require('node:fs').readFileSync(__dirname+'/../docs/couch/game.js','utf8'),ctx);
const check = expr=>assert.ok(vm.runInContext(expr,ctx),expr);
function advance(n){while(n--) tick(now+=20)}
function click(id){assert.ok(!controls[id].disabled,id);controls[id].onclick()}
function key(code){events.keydown({code,preventDefault(){}})}
key('KeyD');advance(12);check('x===224');
key('Space');click('grip');click('follow');advance(100);check('x<395');
events.keyup({code:'KeyD'});
click('reset');click('grip');key('Space');click('turn');advance(35);
click('follow');key('KeyD');advance(105);click('hold');advance(50);
check('x>440 && x<450');click('turn');check('!turning()');
click('follow');advance(116);events.keyup({code:'KeyD'});check('placed()');
click('drop');check('!won');key('Space');check('won');
click('reset');check('!won && !p1 && !p2');
pad.buttons[0].pressed=true;advance(5);check('p1');
pad.buttons[0].pressed=false;click('grip');click('turn');advance(40);click('follow');
pad.axes[0]=1;advance(220);pad.axes[0]=0;check('placed()');
pad.buttons[0].pressed=true;advance(1);click('drop');check('won');
console.log('Couch co-op checks passed');
