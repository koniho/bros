(()=>{
const frames=[
['en','English','United States · 1970s','“Hey man, you busy this weekend?”','Two friends carrying a canoe overhead.'],
['zh-CN','Mandarin','China · Song dynasty','哥们儿，这周末有空吗？','Two friends flying a swallow kite.'],
['ar-EG','Egyptian Arabic','Cairo · 1920s','يا صاحبي، إنت مشغول الويك إند ده؟','Two men playing backgammon over tea.'],
['sw','Swahili','Zanzibar · 1800s','“Rafiki, uko na shughuli wikendi hii?”','Two friends repairing a wooden boat together.'],
['es-MX','Spanish','Mexico · 1950s','“Oye, ¿andas ocupado este fin de semana?”','Two musicians playing a serenade.'],
['fr','French','France · 1890s','« Dis, t’es pris ce week-end ? »','Two friends riding a tandem bicycle.']
];
const $=s=>document.querySelector(s),play=$('#play'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,paused=motion.matches,visible=true,timer;
function part(sel,tag){
const n=document.createElement(tag);$(sel).append(n);return n
}
const items=frames.map(([lang,name,place,line,alt],i)=>{
const text=part('#voices','p'),image=part('.prints','div'),label=part('.labels','div'),tab=part('.tabs','button');
text.lang=lang;text.textContent=line;if(lang==='ar-EG')text.dir='rtl';
const x=i%2?393:4,y=[4,264,514][i>>1],w=383,h=[253,243,262][i>>1];
image.style.backgroundSize=(78000/w)+'% '+(78000/h)+'%';
image.style.backgroundPosition=(100*x/(780-w))+'% '+(100*y/(780-h))+'%';
image.setAttribute('role','img');image.setAttribute('aria-label',alt);
label.innerHTML='<span>'+name+'</span>'+place;
tab.title=name+' · '+place;tab.setAttribute('aria-label',tab.title);
tab.onclick=()=>{paused=true;show(i)};
return {text,image,label,tab}
});
function schedule(){clearTimeout(timer);if(!paused&&visible&&!document.hidden)timer=setTimeout(()=>show((current+1)%items.length),1000)}
function show(i){
current=i;
items.forEach(({text,image,label,tab},j)=>{
const on=j===i;
for(const e of [text,label,image]){e.classList.toggle('current',on);e.setAttribute('aria-hidden',!on)}
tab.setAttribute('aria-pressed',on)
});
play.classList.toggle('stopped',paused);play.title=paused?'Play animation':'Pause animation';play.setAttribute('aria-label',play.title);
schedule()
}
play.onclick=()=>{paused=!paused;show(current)};
motion.addEventListener('change',()=>{paused=motion.matches;show(current)});
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe($('.folio'));
show(0)
})();
