import chapterAliases from '../src/chapter-aliases.json';
import {bindPausedSeek} from './paused-seek.js';
import {bindGravity} from './gravity.js';
import {bindExhibition} from './exhibition.js';

// Scoped to a single mounted article. Keyboard navigation is local to each group.
export function bindControls(root,on) {
  bindExhibition(root,on);
  bindGravity(root,on);
  bindChapters(root,on);
  bindViewpoints(root,on);
  bindFilms(root,on);
  for(const steam of root.querySelectorAll('.steam-demo')){
    const video=steam.querySelector('video');
    const paint=steamIndicator(steam);
    const update=seconds=>paint(Math.max(1,Math.min(117,1+Math.floor(seconds*24))));
    const tick=(_,frame)=>{
      if(!video.isConnected||video.paused)return;
      update(frame.mediaTime);
      request=video.requestVideoFrameCallback(tick);
    };
    let request;
    if(video.requestVideoFrameCallback){
      on(video,'playing',()=>{
        if(request!=null)video.cancelVideoFrameCallback(request);
        request=video.requestVideoFrameCallback(tick);
      });
    }else on(video,'timeupdate',()=>update(video.currentTime));
    for(const ev of ['pause','seeked','ended'])on(video,ev,()=>update(video.currentTime));
    paint(80);
  }
  for(const card of root.querySelectorAll('[data-post-turn]')){
    on(card,'click',()=>{
      const reverse=card.getAttribute('aria-pressed')!=='true';
      card.setAttribute('aria-pressed',String(reverse));
      const sides=card.querySelectorAll('img');
      sides[0].setAttribute('aria-hidden',String(reverse));
      sides[1].setAttribute('aria-hidden',String(!reverse));
    });
  }
  for(const card of root.querySelectorAll('.lex-card')){
    const reveal=card.querySelector('.lex-reveal');
    const play=card.querySelector('.lex-play');
    const movie=card.querySelector('video');
    const solution=card.querySelector('.lex-solution');
    const face=side=>{
      if(side!=='film')movie.pause();
      for(const field of card.querySelectorAll('[data-face]'))field.hidden=field.dataset.face!==side;
      const isAnswer=side==='answer';
      solution.hidden=!isAnswer;
      reveal.setAttribute('aria-expanded',String(isAnswer));
      reveal.firstElementChild.hidden=isAnswer;
      reveal.lastElementChild.hidden=!isAnswer;
      play.hidden=side==='film';
    };
    on(reveal,'click',()=>face(solution.hidden?'answer':'question'));
    on(play,'click',()=>{
      face('film');
      card.querySelector('.lex-screen').scrollIntoView({block:'nearest',behavior:'instant'});
      if(movie.readyState)movie.currentTime=0;
      movie.focus({preventScroll:true});
      if(movie.duration-movie.currentTime<.1)movie.currentTime=0;
      movie.play().catch(()=>{ /* The visible video has native controls. */ });
    });
  }
  for(const town of root.querySelectorAll('.campus-town')){
    const train=town.querySelector('.campus-train');
    const play=town.querySelector('[data-drive]');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let pose=0;
    const run=()=>{
      for(const effect of train.getAnimations())effect.cancel();
      if(reduced.matches){
        pose=(pose+1)%3;
        train.style.transform=['none','translate(16%,-16%)','translate(-12%,12%)'][pose];
      }else{
        train.style.transform='';
        train.animate([{transform:'translate(100%,-100%)'},{transform:'translate(0,0)'}],{
          duration:4000,easing:'cubic-bezier(.28,.71,.36,1)'
        });
      }
    };
    on(reduced,'change',()=>{
      for(const effect of train.getAnimations())effect.cancel();
      pose=0;
      train.style.transform='';
    });
    on(play,'click',run);
    on(town,'selection',event=>{
      const active=event.detail.index;
      for(const label of town.querySelectorAll('[data-map-label]'))label.hidden=Number(label.dataset.mapLabel)!==active;
      if(active===1&&!reduced.matches)run();
    });
  }
}

function bindChapters(root,on) {
  const language=root.querySelector('.folio-bar a[lang]');
  const inDialog=root.closest('#project-modal');
  const prefix=inDialog?'#project/'+root.dataset.project+'/':'#';
  // A modal address contains both the project and the chapter, so it cannot
  // rely on the browser's native #id navigation. Keep the dialog mounted.
  const narrowStart=section=>matchMedia('(max-width:959px)').matches
    ?section.querySelector('[data-chapter-start]'):null;
  const reveal=section=>{
    if(!section.hasAttribute('tabindex'))section.tabIndex=-1;
    section.focus({preventScroll:true});
    (narrowStart(section)||section).scrollIntoView({block:'start',behavior:'instant'});
  };
  if(inDialog)on(root,'click',event=>{
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    const link=event.target.closest('a[href]:not([target]):not([download])');
    if(!link?.hash||link.origin!==location.origin)return;
    const here=link.getAttribute('href').startsWith('#')||link.pathname===(document.documentElement.lang==='en'?'/en':'')+'/projects/'+root.dataset.project+'/';
    const target=here&&document.getElementById(link.hash.slice(1));
    if(!target||!root.contains(target)||!target.matches('section,figure'))return;
    event.preventDefault();
    history.replaceState(history.state,'',prefix+target.id);
    if(language)language.hash=target.id;
    reveal(target);
  });
  const restore=()=>{
    if(!root.isConnected)return;
    const key=location.hash.startsWith(prefix)?location.hash.slice(prefix.length):'';
    const redirects=chapterAliases[root.dataset.project];
    const id=redirects&&Object.hasOwn(redirects,key)?redirects[key]:key;
    if(key!==id)history.replaceState(history.state,'',prefix+id);
    const target=id&&document.getElementById(id);
    const valid=target&&root.contains(target);
    if(language)language.hash=valid?target.id:'';
    if(valid&&target.matches('section,figure')&&(inDialog||key!==id||narrowStart(target))){
      requestAnimationFrame(()=>{
        if(target.isConnected&&location.hash===prefix+id)reveal(target);
      });
    }
  };
  if(location.hash)restore();
  on(window,'hashchange',restore);
}

function bindViewpoints(root,on) {
  function choose(node,delta=0,moveFocus=false) {
    const group=node.closest('[data-options]');
    const list=[...group.querySelectorAll('[data-choice]')].filter(button=>button.closest('[data-options]')===group);
    const previous=list.findIndex(button=>button.getAttribute('aria-pressed')==='true');
    const index=delta ? (previous+delta+list.length)%list.length : Number(node.dataset.choice);
    for(const [i,button] of list.entries())button.setAttribute('aria-pressed',String(i===index));
    const panels=[...group.querySelectorAll('[data-choice-panel]')].filter(panel=>panel.closest('[data-options]')===group);
    // A group of views may share a single player and its playback state.
    const shown=Number(list[index]?.dataset.sharedPanel??index);
    for(const panel of panels){
      panel.toggleAttribute('hidden',shown!==Number(panel.dataset.choicePanel));
      if(panel.hasAttribute('hidden'))panel.querySelectorAll('video').forEach(v=>v.pause());
    }
    const current=list[index],bar=current.parentNode;
    if(bar.classList.contains('study-choices')&&bar.scrollWidth>bar.clientWidth)bar.scrollLeft+=current.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-current.clientWidth)/2;
    if(moveFocus)current.focus({preventScroll:true});
    group.dispatchEvent(new CustomEvent('selection',{bubbles:true,detail:{index}}));
  }
  on(root,'click',event=>{
    const node=event.target.closest('[data-choice]');
    if(node)choose(node);
  });
  on(root,'keydown',event=>{
    const node=event.target.closest('[data-choice]');
    if(!node || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='Home'||event.key==='End'){
      const items=node.parentNode.querySelectorAll('[data-choice]');
      choose(event.key==='Home'?items[0]:items[items.length-1],0,true);
    }else choose(node,event.key==='ArrowRight'?1:-1,true);
  });
}

function bindFilms(root,on) {
  for(const screen of root.querySelectorAll('.otr-programme, .film-launch')){
    const movie=screen.querySelector('video');
    const play=document.createElement('button');
    play.type='button';
    const action=document.documentElement.lang==='en'?'Play':'Смотреть';
    if(screen.dataset.duration){
      play.className='film-start';
      play.textContent=action+' · '+screen.dataset.duration;
    }else play.className='otr-start';
    play.setAttribute('aria-label',(play.textContent||action)+' · '+movie.getAttribute('aria-label'));
    screen.append(play);
    movie.controls=false;
    const reveal=()=>{
      if(movie.controls)return;
      movie.controls=true;
      play.remove();
    };
    on(play,'click',()=>{
      reveal();
      movie.focus({preventScroll:true});
      if(movie.duration-movie.currentTime<.1)movie.currentTime=0;
      movie.play().catch(()=>{ /* Native controls remain available for retry. */ });
    });
    on(movie,'play',reveal);
    // WebKit can load metadata without a gesture. Keep the poster button
    // until the viewer actually presses play or selects an editorial cue.
    on(movie,'seeking',reveal);
    on(movie,'error',reveal);
  }
  for(const player of root.querySelectorAll('[data-cue-player]')){
    const movie=player.querySelector('video');
    const markers=[...player.querySelectorAll('[data-cue]')];
    const position=bindPausedSeek(movie,on);
    const select=selected=>markers.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===selected)));
    for(const button of markers)on(button,'click',()=>{
      select(button);
      position.move(Number(button.dataset.cue));
    });
    for(const type of ['seeked','timeupdate'])on(movie,type,()=>{
      if(position.active&&position.target===null){
        select(markers.findLast(btn=>Number(btn.dataset.cue)<=movie.currentTime+.003));
      }
    });
    on(root,'case:dispose',position.cancel);
  }
}

// Camera projection and two motion curves from the 117-frame Blender pass.
// The video and the graph advance together, even between timeupdate events.
function steamIndicator(stage){
  const needle=stage.querySelector('.steam-needle');
  const curves=[...stage.querySelectorAll('polyline')].map(curve=>curve.points);
  const dots=needle.querySelectorAll('circle');
  const wheel=stage.querySelector('[data-wheel]');
  const [line,centre,rim]=wheel.querySelector('g').children;
  const coordinates=wheel.dataset.wheel.split('|');
  return frame=>{
    const i=frame-1;
    const x=curves[0].getItem(i).x;
    needle.setAttribute('transform','translate('+x+',0)');
    curves.forEach((curve,n)=>dots[n].setAttribute('cy',curve.getItem(i).y));
    const point=coordinates[i];
    wheel.style.visibility=point?'visible':'hidden';
    if(!point)return;
    const [cx,cy,px,py]=point.split(' ');
    centre.setAttribute('cx',cx);
    centre.setAttribute('cy',cy);
    rim.setAttribute('cx',px);
    rim.setAttribute('cy',py);
    line.setAttribute('x1',cx);
    line.setAttribute('y1',cy);
    line.setAttribute('x2',px);
    line.setAttribute('y2',py);
  };
}
