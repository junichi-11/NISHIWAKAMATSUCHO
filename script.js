'use strict';
document.documentElement.classList.add('js');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const setActive=(sel,el)=>$$(sel).forEach(b=>{const active=b===el;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
if('IntersectionObserver' in window && !reduceMotion){
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObserver.unobserve(e.target);}}),{threshold:.075,rootMargin:'0px 0px -20px 0px'});
 $$('.reveal').forEach(el=>revealObserver.observe(el));
}else $$('.reveal').forEach(e=>e.classList.add('visible'));

const menu=$('.menu-toggle'),nav=$('.nav');
const closeMenu=()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','メニューを開く');nav.classList.remove('open');};
menu.addEventListener('click',()=>{if(menu.getAttribute('aria-expanded')==='true')closeMenu();else{menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','メニューを閉じる');nav.classList.add('open');}});
$$('.nav a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});

const video=$('#hero-video'),videoButton=$('#video-toggle'),videoStatus=$('#video-status'),vIcon=$('svg', videoButton);
let started=false, manuallyPaused=false, autoTimer;
video.defaultMuted=true;video.muted=true;
const vState=(state)=>{
 if(state==='playing'){vIcon.innerHTML='<path d="M8 5h3v14H8zm5 0h3v14h-3z"/>';videoButton.setAttribute('aria-label','動画を一時停止');videoStatus.textContent='昼から夜へ';}
 else if(state==='ended'){vIcon.innerHTML='<path d="M12 4a8 8 0 1 1-7.5 5.4l2 .8A5.9 5.9 0 1 0 12 6.1V9L6 5l6-4z"/>';videoButton.setAttribute('aria-label','動画をもう一度再生');videoStatus.textContent='夜景';}
 else{vIcon.innerHTML='<path d="M9 6l10 6-10 6z"/>';videoButton.setAttribute('aria-label','動画を再生');videoStatus.textContent='昼から夜へ';}
};
const playVideo=()=>{started=true;video.play().catch(()=>vState('paused'));};
video.addEventListener('play',()=>vState('playing'));
video.addEventListener('pause',()=>{if(!video.ended)vState('paused');});
video.addEventListener('ended',()=>vState('ended'));
video.addEventListener('error',()=>{videoStatus.textContent='動画を再生できません';});
const updateVideoProgress=()=>{const t=video.currentTime||0,d=video.duration||15;$('#video-progress').style.width=(Math.min(1,t/d)*100)+'%';const mode=t>=11.2?'night':t>=5?'sunset':'day';['day','sunset','night'].forEach(x=>$('#time-'+x).classList.toggle('current',x===mode));};
video.addEventListener('timeupdate',updateVideoProgress);video.addEventListener('loadedmetadata',updateVideoProgress);video.addEventListener('ended',updateVideoProgress);

videoButton.addEventListener('click',()=>{clearTimeout(autoTimer);manuallyPaused=true;if(video.ended){video.currentTime=0;playVideo();}else if(video.paused){playVideo();}else video.pause();});
if(!reduceMotion){
 const scheduledPlay=()=>{if(!started&&!manuallyPaused){clearTimeout(autoTimer);autoTimer=setTimeout(playVideo,1650);}};
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting&&!started)scheduledPlay();else if(e.isIntersecting&&started&&!video.ended&&video.paused&&!manuallyPaused){playVideo();}else if(!e.isIntersecting){clearTimeout(autoTimer);if(!video.paused&&!video.ended){video.pause();}}});},{threshold:.25});observer.observe(video);}
 else scheduledPlay();
}

const locationData=[
 {src:'assets/aerial-5.webp',title:'西本願寺と周辺の町並み',alt:'西本願寺と京都の街並みを望む航空画像'},
 {src:'assets/aerial-2.webp',title:'油小路通六条周辺の町並み',alt:'油小路通六条周辺を俯瞰した航空画像'},
 {src:'assets/aerial-3.webp',title:'計画地周辺',alt:'計画地周辺の建物を俯瞰した航空画像'}
];
const switchImage=(img,src,alt)=>{if(img.getAttribute('src')===src)return;let token=(Number(img.dataset.swap)||0)+1;img.dataset.swap=token;const next=new Image();next.onload=()=>{if(Number(img.dataset.swap)!==token)return;img.src=src;img.alt=alt;img.style.opacity='1';};next.onerror=()=>{img.style.opacity='1';};img.style.opacity=reduceMotion?'1':'.33';next.src=src;};
$$('.location-tab').forEach(b=>b.addEventListener('click',()=>{const d=locationData[Number(b.dataset.index)];setActive('.location-tab',b);switchImage($('#location-img'),d.src,d.alt);$('#location-label').textContent=d.title;}));

const stageDescriptions=['軒の水平線と格子。街に向き合う端正なファサードを描く。','外壁の細やかな表情、木のぬくもり、格子がつくる陰影。','素材と光が重なり、西若松町の新たな風景へ。'];
let craftStage=0;
const setCraft=(n)=>{craftStage=n;$('#craft-prev').disabled=n===0;$('#craft-next').disabled=n===2;$('#craft-counter').textContent=(n+1)+' / 3';const b=$('.craft-tab[data-stage="'+n+'"]');setActive('.craft-tab',b);$$('.craft-img').forEach(img=>{const active=Number(img.dataset.stage)===n;img.classList.toggle('current',active);img.setAttribute('aria-hidden',String(!active));});$('#craft-description').textContent=stageDescriptions[n];};
let craftTimer=[],craftTouched=false;
const manualCraft=n=>{if(n<0||n>2)return;craftTouched=true;craftTimer.forEach(clearTimeout);setCraft(n);};
$$('.craft-tab').forEach(b=>b.addEventListener('click',()=>manualCraft(Number(b.dataset.stage))));
$('#craft-prev').addEventListener('click',()=>manualCraft(craftStage-1));$('#craft-next').addEventListener('click',()=>manualCraft(craftStage+1));
if(!reduceMotion&&'IntersectionObserver' in window){const ob=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting&&!craftTouched){craftTimer=[setTimeout(()=>{if(!craftTouched)setCraft(1);},2600),setTimeout(()=>{if(!craftTouched)setCraft(2);},5400)];ob.unobserve(e.target);}});},{threshold:.6});ob.observe($('#craft-visual'));}

const renderSets={day:['day-a','day-c','day-b'],dusk:['dusk-b','dusk-c','dusk-a']},angles=['正面','斜め外観','側面から'];let mood='day',angle=1;
const showGallery=()=>{const time=mood==='day'?'昼景':'夕景',path='assets/'+renderSets[mood][angle]+'.webp';switchImage($('#gallery-image'),path,'計画建物の'+time+'・'+angles[angle]);$('#gallery-label').textContent=time+'・'+angles[angle];$$('.thumb').forEach((b,i)=>{$('img',b).src='assets/'+renderSets[mood][i]+'.webp';});};
$$('.mood-tab').forEach(b=>b.addEventListener('click',()=>{mood=b.dataset.mood;setActive('.mood-tab',b);showGallery();}));
$$('.thumb').forEach(b=>b.addEventListener('click',()=>{angle=Number(b.dataset.angle);setActive('.thumb',b);showGallery();}));

const floors={1:['41.04','40.89','57.71','153.30'],2:['41.04','40.89','57.71','157.02'],3:['40.58','40.16','52.12','150.24']};let floor=1;const dialog=$('#plan-dialog');
const setFloor=(n)=>{floor=n;const path='assets/floor-'+n+'.webp';$('#floor-image').src=path;$('#floor-image').alt=n+'階平面図';$('#plan-zoom').setAttribute('aria-label',n+'階平面図を拡大');$('#dialog-image').src=path;$('#dialog-image').alt=n+'階平面図';$('#dialog-title').textContent=n+'階平面図';['a','b','c','d'].forEach((key,i)=>{$('#floor-'+key).innerHTML=floors[n][i]+'<span> m²</span>';});};
$$('.floor-tab').forEach(b=>b.addEventListener('click',()=>{setActive('.floor-tab',b);setFloor(Number(b.dataset.floor));}));
const showDialog=()=>{if(typeof dialog.showModal==='function')dialog.showModal();else window.open('assets/floor-'+floor+'.webp','_blank','noopener');};
$('#plan-zoom').addEventListener('click',showDialog);$('#zoom-action').addEventListener('click',showDialog);$('#dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});

// A quiet chapter indicator; it follows normal scrolling rather than taking control.
const chapters=$$('.nav a').map(a=>({a,section:$(a.getAttribute('href'))})).filter(x=>x.section);
let ticking=false;
const updateChapters=()=>{ticking=false;const y=window.scrollY,limit=document.documentElement.scrollHeight-innerHeight;$('#reading-fill').style.width=(limit>0?Math.min(100,y/limit*100):0)+'%';const marker=window.innerHeight*.35;let active=null;for(const chapter of chapters){if(chapter.section.getBoundingClientRect().top<=marker)active=chapter;}chapters.forEach(c=>{const yes=c===active;c.a.classList.toggle('active',yes);if(yes)c.a.setAttribute('aria-current','location');else c.a.removeAttribute('aria-current');});};
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateChapters)}},{passive:true});window.addEventListener('resize',updateChapters);updateChapters();

// Epilogue: each panel enters once, with independent mobile timing.
// If the observer or motion preference disables animation, all content stays visible.
const epilogue=$('.epilogue');
if(epilogue && !reduceMotion && 'IntersectionObserver' in window){
 const finalPhoto=$('.epilogue-photo',epilogue),finalCopy=$('.epilogue-copy',epilogue);
 epilogue.classList.add('epilogue-motion');
 const endingObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   entry.target.classList.add('is-entered');
   endingObserver.unobserve(entry.target);
  }
 },{threshold:.16,rootMargin:'0px 0px -12px 0px'});
 endingObserver.observe(finalPhoto);
 endingObserver.observe(finalCopy);
}
