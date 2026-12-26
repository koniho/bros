const crops=["12 12 750 496","773 12 750 496","12 520 750 491","773 520 750 491"];
const scenes=[
['rock','30,000 BCE','The stone','Your best friend wants a stone for his cave. You’ve got three logs, a length of vine and a cave entrance that looks a little narrow.','Two men straining to roll a stone.',{'Measure the cave':'“I did. Loads of room once we’re inside.”','Try a smaller stone':'“That one? That’s an outdoor stone.”'}],
['joust','1350 CE','The tournament','Your buddy entered the joust. He’s borrowed a suit of armor, the village donkey and your good name. He’s still a foot short of the height requirement.','A man measures his friend on a donkey.',{'Count the lance':'“Good news. The lance qualifies.”','Stand on tiptoe':'“I meant you. How did you get the donkey to do that?”'}],
['trip','1976','The journey','The wagon’s steaming, the next town is forty miles away and you’ve spent the repair money on concert tickets. What’s in the glove box?','One friend reads the manual while the other leans headfirst into the engine.',{'Check the map':'“Great news. We’ve been steaming in the wrong direction.”','Read the manual':'“It says ‘consult your dealer.’ How far are we from Cleveland?”'}],
['move','Present day','The removal','He measured the couch. He measured the door. Somehow he forgot about the turn at the top of the stairs.','The pair try to get a couch up a flight of steps.',{'Take the legs off':'“That worked! Okay, I’ve got some bad news about the other couch.”','Push harder':'“You’ve got the whole building moving. Couch is still there.”'}]
];
const menu=document.querySelector('details');
document.addEventListener('click',e=>{if(!e.target.closest('summary'))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
const pages=document.querySelector('#pages');
let pen='M -75 -18';
for(let j=0;j<23;j++)pen+=' L '+(j%2?'-75':'1100')+' '+(-18+j*34);
scenes.forEach(([id,era,title,blurb,alt,options],i)=>{
const article=document.createElement('article');article.id=id;
article.innerHTML=`<figure class="study"><svg class="art" viewBox="0 0 1024 676" role="img" aria-label="${alt}"><defs><mask id="ink${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="700"><path d="${pen}" pathLength="1" stroke="white" stroke-width="80" stroke-linecap="round" fill="none" stroke-dasharray="1 1"/></mask></defs><g mask="url(#ink${i})"><svg width="1024" height="676" viewBox="${crops[i]}" preserveAspectRatio="none" overflow="hidden"><image href="plate.webp" width="1536" height="1024"/></svg></g></svg><figcaption><span>${era}</span> ${['Cooperative transport of a boulder','Determination of mounted height','Division of labor during engine repair','The limits of diagonal entry'][i]}</figcaption></figure><div class="copy"><small>${era}</small><h2>${title}</h2><p>${blurb}</p><div role="group" aria-label="Try an action"></div><output aria-live="polite">What do you do?</output></div>`;
for(const [label,response] of Object.entries(options)){
const btn=document.createElement('button');btn.textContent=label;btn.setAttribute('aria-pressed','false');
btn.onclick=()=>{article.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));article.querySelector('output').textContent=response};
article.querySelector('div[role]').append(btn)
}
pages.append(article)
});
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),arts=[...document.querySelectorAll('.art')];
function draw(){
for(const art of arts){
const r=art.getBoundingClientRect(),v=Math.max(0,Math.min(1,(innerHeight-r.top)/(Math.min(innerHeight*.71,r.height*.96))));
art.querySelector('path').style.strokeDashoffset=reduce.matches?0:1-v;
}}
draw();for(const event of ['scroll','resize','load','pageshow'])window.addEventListener(event,draw,{passive:true});
reduce.addEventListener('change',draw);
