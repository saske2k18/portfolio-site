import screens from './screens.json';
import {setDefaultCaptions} from '../default-captions.js';
setDefaultCaptions(document);
const en=document.documentElement.lang==='en';
const t=(ru,eng)=>en?eng:ru;
const labels=en?['From building to detail','Anatomy','01 / Flying buttress','02 / Pinnacle','03 / Pointed window']:['От целого к элементу','Анатомия собора','01 / Аркбутан','02 / Пинакль','03 / Стрельчатое окно'];
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:900px)');
let paused=reduced.matches,time=0,last=performance.now(),smooth=scrollY;
const pause=$('#motion');
function pauseLabel(){pause.textContent=paused?t('▶ Продолжить движение','▶ Resume motion'):t('Ⅱ Пауза движения','Ⅱ Pause motion');pause.setAttribute('aria-pressed',String(paused));}
pause.addEventListener('click',()=>{paused=!paused;pauseLabel()});pauseLabel();
reduced.addEventListener('change',()=>{paused=reduced.matches;pauseLabel();document.body.classList.toggle('motion-enabled',!reduced.matches)});
document.body.classList.toggle('motion-enabled',!reduced.matches);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const scene=$('.scene'),journey=$('.journey'),panels=all('[data-panel]'),parts=all('.part');
// Persistent original textured images, not replacement meshes. Pose angles stay in the image plane.
const poses=[
 [[65,50,.18,-22,0],[78,50,.2,18,0],[86,50,.2,12,0]],
 [[52,55,.64,-19,1],[75,35,.64,8,1],[86,66,.63,9,1]],
 [[30,49,1,-4,1],[80,68,.52,4,.14],[87,76,.48,5,.12]],
 [[27,66,.55,-7,.14],[70,49,1,3,1],[87,74,.5,5,.14]],
 [[27,68,.52,-7,.12],[84,68,.55,4,.14],[69,49,1,-2,1]],
 [[27,68,.52,-7,.12],[84,68,.55,4,.14],[69,49,1,-2,1]]
];
function sample(p,index){const a=Math.floor(p),b=Math.min(a+1,5),t=p-a;return poses[a][index].map((v,i)=>lerp(v,poses[b][index][i],t));}
let scheduled=false,previous=-1;
function refresh() {if(!scheduled){scheduled=true;requestAnimationFrame(frame);}}
function frame(now){scheduled=false;const dt=Math.min((now-last)/1000,.05);last=now;if(document.hidden)return;if(!paused&&!reduced.matches)time+=dt;
 const target=scrollY;smooth=reduced.matches?target:lerp(smooth,target,1-Math.exp(-dt*8));
 $('.reading-progress').style.transform=`scaleX(${target/Math.max(1,document.documentElement.scrollHeight-innerHeight)})`;
 if(previous!==target)updateApplication(target);
 previous=target;
 if(mobile.matches||reduced.matches){panels.forEach(p=>{p.inert=false;p.removeAttribute('aria-hidden')});return;}
 if(!paused&&target<journey.offsetHeight || Math.abs(target-smooth)>.2)refresh();
 const raw=clamp(smooth/(innerHeight*1.8),0,5),step=Math.floor(raw); const p=step+ease(clamp((raw-step-.35)/.65)),active=Math.min(4,Math.round(p));scene.dataset.progress=p.toFixed(3);
 if(target>journey.offsetHeight+innerHeight)return;
 const cat=$('.cathedral'),away=ease(clamp(p/.95));cat.style.opacity=1-away;cat.style.transform=`translate(${-away*32}%,${-away*9}%) scale(${1+away*.55})`;cat.style.clipPath=`inset(${away*28}% ${away*8}% ${away*28}% ${away*8}%)`;
 panels.forEach((el,i)=>{const distance=p-i;let opacity=1-clamp((Math.abs(distance)-.2)/.48);if(i===4&&p>4)opacity=1;el.style.opacity=opacity;el.style.transform=`translateY(calc(-50% + ${-distance*35}px))`;el.classList.toggle('active',opacity>.45);el.inert=opacity<.45;el.setAttribute('aria-hidden',String(opacity<.45));});
 parts.forEach((el,i)=>{const [x,y,s,r,o]=sample(p,i),float=reduced.matches?0:Math.sin(time*.55+i*1.7)*3,tilt=reduced.matches?0:Math.sin(time*.4+i)*.6;el.style.opacity=o;el.style.left=x+'%';el.style.top=`calc(${y}% + ${float}px)`;el.style.transform=`translate(-50%,-50%) rotate(${r+tilt}deg) scale(${s})`;});
 if($('#scene-label').textContent!==labels[active])$('#scene-label').textContent=labels[active];all('.scene-links a').forEach((a,i)=>a.classList.toggle('active',i===active-1));
}
refresh();
window.addEventListener('scroll',refresh,{passive:true});
function recalc(){previous=-1;refresh();}
window.addEventListener('resize',recalc);
document.addEventListener('visibilitychange',recalc);
pause.addEventListener('click',recalc);
reduced.addEventListener('change',recalc);
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{if(!mobile.matches&&!reduced.matches)return;const id=a.getAttribute('href').slice(1),map={anatomy:'.assembly',buttress:'.detail-buttress',pinnacle:'.detail-pinnacle',window:'.detail-window'};if(map[id]){e.preventDefault();$(map[id]).scrollIntoView({behavior:reduced.matches?'instant':'smooth'});history.replaceState(null,'','#'+id);}}));
all('.large-wireframe,.drawing-gallery,.screen-main,.material-grid,.dev-grid,.interface-parts,.sequence video').forEach(el=>el.classList.add('reveal-media'));
const reveal=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{threshold:.12});all('.reveal-media,.section-title').forEach(el=>reveal.observe(el));
const appJourney=$('.app-journey'),appSlides=all('.app-slide');
function updateApplication(y){
 if(mobile.matches||reduced.matches){appSlides.forEach(s=>{s.inert=false;s.removeAttribute('aria-hidden');s.style.opacity=1;s.style.transform='none'});return;}
 const p=clamp((y-appJourney.offsetTop)/innerHeight,0,screens.length-1),active=Math.round(p);
 appJourney.dataset.step=String(active+1);
 appSlides.forEach((s,i)=>{const d=p-i,opacity=1-clamp((Math.abs(d)-.28)/.4);s.style.opacity=opacity;s.style.transform=`translateY(${d*-35}px) scale(${1-Math.min(Math.abs(d),1)*.035})`;s.inert=i!==active;s.setAttribute('aria-hidden',String(i!==active));});
 $('#screen-count').textContent=String(active+1).padStart(2,'0')+' / 07';$('.app-track span').style.transform=`scaleX(${(p+1)/screens.length})`;
}
const dialog=$('#lightbox'),zoom=$('#zoom-toggle'),lightImage=dialog.querySelector('img'),lightContent=$('.lightbox-content');
all('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{lightImage.src=b.dataset.zoom;const title=b.querySelector('img')?.alt||b.closest('article')?.querySelector('h3')?.textContent||t('Изображение','Image');lightImage.alt=title;$('#lightbox-caption').textContent=title;lightContent.classList.remove('native');zoom.setAttribute('aria-pressed','false');zoom.textContent=t('Масштаб 1:1','Actual size');b.focus({preventScroll:true});dialog.showModal();}));
$('#lightbox-close').onclick=()=>dialog.close();zoom.onclick=()=>{const native=lightContent.classList.toggle('native');zoom.setAttribute('aria-pressed',String(native));zoom.textContent=native?t('Вписать в экран','Fit image'):t('Масштаб 1:1','Actual size')};dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
const lesson=$('.sequence video');
let lessonVisible=false,manualPause=false;
function syncLesson(){
  if(!lessonVisible)lesson.pause();
  else if(!paused&&!reduced.matches&&!manualPause)lesson.play().catch(()=>{});
}
lesson.addEventListener('pause',()=>{
  if(lessonVisible&&!paused&&!document.hidden)manualPause=true;
});
lesson.addEventListener('play',()=>{manualPause=false;});
new IntersectionObserver(([entry])=>{
  lessonVisible=entry.isIntersecting&&entry.intersectionRatio>=.25;
  syncLesson();
},{threshold:[0,.25]}).observe(lesson);
function updateMotion(){
  if(paused||reduced.matches)lesson.pause();
  else syncLesson();
}
pause.addEventListener('click',updateMotion);
reduced.addEventListener('change',updateMotion);
// Some native players handle Space on keyup, others scroll the page.
// Prevent scrolling and let a native play/pause action take precedence.
all('video').forEach(video=>{
  let intent=null;
  video.addEventListener('keydown',event=>{
    if(event.key!==' '||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
    event.preventDefault();
    if(!event.repeat)intent=video.paused?'play':'pause';
  });
  video.addEventListener('blur',()=>{intent=null});
  video.addEventListener('keyup',event=>{
    if(event.key!==' '||!intent)return;
    const action=intent;
    intent=null;
    requestAnimationFrame(()=>{
      if(document.activeElement!==video)return;
      if(action==='play'&&video.paused)video.play().catch(()=>{});
      if(action==='pause'&&!video.paused)video.pause();
    });
  });
});

// Load the WebGL library only as the reader approaches the interactive model.
const shell=$('#viewer-shell'),launch=$('#load-viewer');
let viewer;
function prepareViewer() {
  if(!viewer) {
    viewer=import(shell.dataset.viewer)
      .then(module=>module.initCathedral())
      .catch(()=>{
        viewer=undefined;
        $('#viewer-status').textContent=t('Не удалось открыть просмотр модели.','Could not open the model viewer.');
        launch.textContent=t('Повторить загрузку','Retry');
      });
  }
  return viewer;
}
launch.onclick=async()=>{const start=await prepareViewer();start?.();};
new IntersectionObserver((entries,observer)=>{
  if(entries[0].isIntersecting){observer.disconnect();prepareViewer();}
},{rootMargin:'720px'}).observe(shell);
document.addEventListener('play',event=>all('video').forEach(v=>{if(v!==event.target)v.pause()}),true);


