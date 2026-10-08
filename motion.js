/* Scroll direction changes are visuals only: wheel, touch, scrollbar and keyboard stay native. */
(() => {
 'use strict';
 const root=document.documentElement;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const large=matchMedia('(min-width: 900px) and (min-height: 650px)');
 const toggle=document.querySelector('[data-motion-toggle]');
 const runway=document.querySelector('[data-work-runway]');
 const pin=document.querySelector('[data-work-pin]');
 const viewport=document.querySelector('[data-work-viewport]');
 const track=document.querySelector('[data-project-track]');
 const projects=track?[...track.querySelectorAll('.project')]:[];
 const controls=document.querySelector('[data-work-controls]');
 const chapterButtons=[...document.querySelectorAll('[data-work-chapter]')];
 const count=document.querySelector('[data-work-count]');
 const hint=document.querySelector('[data-work-hint]');
 const hero=document.querySelector('.hero');
 const heading=hero?.querySelector('.hero-heading');
 const art=hero?.querySelector('.hero-art');
 const spark=hero?.querySelector('.hero-spark');
 const bridge=document.querySelector('.story-bridge');
 const drifts=[...document.querySelectorAll('[data-drift]')];
 const deck=document.querySelector('[data-snapshot-deck]');
 const progress=document.querySelector('[data-reading-progress]');
 let paused=false,frame=0,travel=0,step=0,inset=0,lastChapter=-1,metrics={};
 const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
 const active=()=>!reduce.matches&&!paused;
 const horizontal=()=>active()&&large.matches&&!!track;

 document.querySelectorAll('.reveal').forEach((el,i)=>{el.dataset.entry=['left','right','up'][i%3];});
 if(deck){
  [...document.querySelectorAll('.snapshot')].forEach((source,i)=>{
   const card=document.createElement('div');card.className='deck-card';
   const image=source.querySelector('img').cloneNode();image.alt='';image.loading='lazy';
   const caption=document.createElement('small');caption.textContent=source.querySelector('strong').textContent;
   const number=document.createElement('span');number.textContent=`0${i+1}`;caption.append(number);
   card.append(image,caption);deck.append(card);
  });
 }
 const deckCards=deck?[...deck.querySelectorAll('.deck-card')]:[];
 const resetTransform=el=>{if(el)el.style.removeProperty('transform');};
 const reset=()=>{
  [track,heading,art,spark,...drifts,...deckCards].forEach(resetTransform);
  runway?.style.removeProperty('height');
  root.style.removeProperty('--runway-height');
  if(controls)controls.hidden=true;if(hint)hint.hidden=true;
 };
 const measure=()=>{
  const y=scrollY;
  root.classList.toggle('motion-ready',active());
  root.classList.toggle('motion-paused',paused||reduce.matches);
  root.classList.toggle('runway-ready',horizontal());
  if(toggle){
   toggle.hidden=false;toggle.disabled=reduce.matches;
   toggle.setAttribute('aria-pressed',String(paused||reduce.matches));
   toggle.textContent=reduce.matches?'Reduced motion on':paused?'Resume motion ↗':'Pause motion Ⅱ';
  }
  if(!horizontal())reset();
  if(horizontal()){
   const width=Math.min(innerWidth-160,1240);
   inset=(innerWidth-width)/2;step=width+48;travel=step*(projects.length-1);
   root.style.setProperty('--project-width',`${width}px`);
   root.style.setProperty('--track-inset',`${inset}px`);
   root.style.setProperty('--runway-height',`${travel+pin.clientHeight}px`);
   controls.hidden=false;hint.hidden=false;
  }
  const top=el=>el?el.getBoundingClientRect().top+y:0;
  metrics={runway:top(runway),hero:top(hero),heroHeight:hero?.offsetHeight||1,bridge:top(bridge),bridgeHeight:bridge?.offsetHeight||1,deck:top(deck),deckHeight:deck?.offsetHeight||1,doc:Math.max(1,document.documentElement.scrollHeight-innerHeight)};
  request();
 };
 const render=()=>{
  frame=0;const y=scrollY;
  if(progress)progress.style.transform=`scaleX(${clamp(y/metrics.doc)})`;
  if(!active())return;
  if(large.matches){
   const heroProgress=clamp((y-metrics.hero)/metrics.heroHeight);
   if(heading)heading.style.transform=`translate3d(${-heroProgress*35}px,${-heroProgress*30}px,0)`;
   if(art)art.style.transform=`translate3d(${heroProgress*28}px,${heroProgress*18}px,0) rotate(${1-heroProgress*7}deg)`;
   if(spark)spark.style.transform=`rotate(${-15+heroProgress*140}deg)`;
   const b=clamp((y+innerHeight-metrics.bridge)/(innerHeight+metrics.bridgeHeight));
   drifts.forEach((el,i)=>{el.style.transform=`translate3d(${(b-.5)*(i?170:-170)}px,0,0)`;});
   const d=clamp((y+innerHeight*.78-metrics.deck)/(metrics.deckHeight+innerHeight*.12));
   const spread=Math.min(innerWidth*.30,400);
   deckCards.forEach((card,i)=>{
    const position=i-2,x=position*(15+(spread/2-15)*d);
    const rotation=position*(3+4*d),rise=Math.abs(position)*(14+15*d);
    card.style.transform=`translate3d(calc(-50% + ${x}px),${rise}px,0) rotate(${rotation}deg)`;
   });
  }
  if(horizontal()){
   const distance=clamp(y-(metrics.runway-88),0,travel);
   track.style.transform=`translate3d(${-distance}px,0,0)`;
   const chapter=Math.min(projects.length-1,Math.round(distance/step));
   if(chapter!==lastChapter){
    lastChapter=chapter;
    chapterButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===chapter)));
    if(count)count.textContent=`0${chapter+1} / 0${projects.length}`;
   }
  }
 };
 function request(){if(!frame)frame=requestAnimationFrame(render);}
 const showChapter=index=>{
  if(!horizontal())return;
  viewport.scrollLeft=0;pin.scrollLeft=0;
  scrollTo({top:metrics.runway-88+step*index,behavior:'instant'});request();
 };
 chapterButtons.forEach(button=>button.addEventListener('click',()=>showChapter(Number(button.dataset.workChapter))));
 track?.addEventListener('focusin',event=>{
  if(!horizontal())return;
  const index=projects.indexOf(event.target.closest('.project'));if(index<0)return;
  const visible=(scrollY-(metrics.runway-88))/step;
  if(Math.abs(visible-index)>.12)showChapter(index);
 });
 toggle?.addEventListener('click',()=>{
  const wasHorizontal=horizontal(),chapter=lastChapter;paused=!paused;measure();
  if(wasHorizontal&&paused&&chapter>=0)projects[chapter].scrollIntoView({block:'center',behavior:'instant'});
 });
 addEventListener('scroll',request,{passive:true});
 addEventListener('resize',measure,{passive:true});
 reduce.addEventListener('change',measure);large.addEventListener('change',measure);
 document.querySelectorAll('.experience-item').forEach(el=>el.addEventListener('toggle',measure));
 addEventListener('load',measure,{once:true});
 if('ResizeObserver' in window){const observer=new ResizeObserver(measure);document.querySelectorAll('.hero,.story-bridge,.about-section,.experience,.snapshot-section,.contact').forEach(el=>observer.observe(el));}
 measure();
})();
