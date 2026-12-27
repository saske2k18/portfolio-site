import {bindPausedSeek} from './paused-seek.js';
import {bindGravity} from './gravity.js';
import {bindExhibition} from './exhibition.js';

// Scoped to a single mounted article. Keyboard navigation is local to each group.
export function bindControls(root,on) {
  bindFrameReaders(root,on);
  // Keep the address and the language link on the same artwork. The modal
  // owns one history entry, regardless of how many tabs the reader visits.
  const language=root.querySelector('.folio-bar a[lang]');
  const gallery=root.querySelector('.feed-composition, .motion-boards');
  const inDialog=root.closest('#project-modal');
  const prefix=inDialog?'#project/'+root.dataset.project+'/':'#';
  // A modal address contains both the project and the chapter, so it cannot
  // rely on the browser's native #id navigation. Keep the dialog mounted.
  const reveal=section=>{
    if(!section.hasAttribute('tabindex'))section.tabIndex=-1;
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start',behavior:'instant'});
  };
  if(inDialog)on(root,'click',event=>{
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    const link=event.target.closest('a[href]:not([target]):not([download])');
    if(!link?.hash||link.origin!==location.origin)return;
    const here=link.getAttribute('href').startsWith('#')||link.pathname===(document.documentElement.lang==='en'?'/en':'')+'/projects/'+root.dataset.project+'/';
    const target=here&&document.getElementById(link.hash.slice(1));
    if(!target||!root.contains(target)||!target.matches('section'))return;
    event.preventDefault();
    history.replaceState(history.state,'',prefix+target.id);
    if(language)language.hash=target.id;
    reveal(target);
  });
  // A slow image can delay pageshow until the reader is already pressing
  // a link. A late correction must not move that link out from under them.
  let interaction=0;
  if(gallery)for(const type of ['pointerdown','keydown','wheel','touchstart']){
    on(window,type,()=>{interaction++},{capture:true,passive:true});
  }
  const restore=()=>{
    if(!root.isConnected)return;
    const initial=interaction;
    const id=location.hash.startsWith(prefix)?location.hash.slice(prefix.length):'';
    const target=id&&document.getElementById(id);
    if(language)language.hash=target&&root.contains(target)?target.id:'';
    if(!target||!root.contains(target))return;
    if(inDialog&&target.matches('section')){
      requestAnimationFrame(()=>{
        if(target.isConnected&&location.hash===prefix+id)reveal(target);
      });
      return;
    }
    if(!gallery?.contains(target))return;
    const choice=target.closest('[data-choice]');
    if(!choice)return;
    choose(choice);
    // WebKit can restore its own scroll offset after the first animation frame.
    // Once the page is shown, correct only links that are still behind the bar
    // or offscreen. Leave the reader's own scrolling alone.
    const align=()=>{
      if(initial===interaction&&root.isConnected&&location.hash===prefix+id)gallery.scrollIntoView({block:'start',behavior:'instant'});
    };
    // Chromium and WebKit may scroll to the inline tab at different points
    // during parsing. Show its heading even while other assets are pending.
    const recheck=event=>{
      if(event?.persisted)return;
      requestAnimationFrame(()=>{
        if(initial!==interaction||!root.isConnected)return;
        const rect=choice.getBoundingClientRect();
        if(rect.top<60||rect.bottom>innerHeight||gallery.getBoundingClientRect().top<0)align();
      });
    };
    requestAnimationFrame(()=>{align();recheck()});
    if(document.readyState!=='complete'){
      on(window,'DOMContentLoaded',recheck,{once:true});
      on(window,'pageshow',recheck,{once:true});
    }
  };
  if(location.hash)restore();
  on(window,'hashchange',restore);
  if(gallery)on(gallery,'selection',()=>{
    const id=gallery.querySelector('[data-choice][aria-pressed=true] [id]')?.id;
    if(!id)return;
    if(language)language.hash=id;
    if(location.hash!==prefix+id)history.replaceState(history.state,'',prefix+id);
  });
  for(const pair of root.querySelectorAll('.globe-match')){
    const input=pair.querySelector('input');
    const sync=()=>{
      const offset=input.valueAsNumber+'%';
      pair.style.setProperty('--crop',offset);
      input.setAttribute('aria-valuetext',offset);
    };
    on(input,'input',sync);
    sync();
  }
  for(const lens of root.querySelectorAll('.issue-glass')){
    const input=lens.querySelector('input');
    const sync=()=>{
      // The window moves 1000 px across the same 2480 px wide cover in both crops.
      lens.style.setProperty('--offset',(input.valueAsNumber*1000/2480)+'%');
      input.setAttribute('aria-valuetext',input.value+'%');
    };
    on(input,'input',sync);
    for(const button of lens.querySelectorAll('[data-edge]'))on(button,'click',()=>{
      input.value=button.dataset.edge;
      sync();
    });
    sync();
  }
  for(const control of root.querySelectorAll('.deck-adjust input')){
    const shot=control.closest('.deck-shot');
    const readout=shot.querySelector('[data-deck-rise]');
    const move=()=>{
      shot.style.setProperty('--rise',(-control.valueAsNumber/1080*100)+'%');
      readout.textContent=control.value+' px';
    };
    on(control,'input',move);
    move();
  }
  for(const study of root.querySelectorAll('.transit-study')){
    const input=study.querySelector('input');
    const stack=study.querySelector('.transit-stack');
    const sync=()=>{
      stack.style.setProperty('--open',input.valueAsNumber/100);
      stack.dataset.assembled=String(input.valueAsNumber===0);
      input.setAttribute('aria-valuetext',input.value+'%');
    };
    for(const button of study.querySelectorAll('[data-apart]'))on(button,'click',()=>{
      input.value=button.dataset.apart;
      sync();
    });
    on(input,'input',sync);
    sync();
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
  for(const flow of root.querySelectorAll('[data-feed-cues]')){
    const track=flow.querySelector('.frame-scrub input');
    const cues=[...flow.querySelectorAll('[data-sign-frame]')];
    const movie=flow.querySelector('video');
    const sync=()=>{
      const active=movie.paused&&cues.find(cue=>track.value===cue.dataset.signFrame);
      for(const cue of cues){
        if(cue===active)cue.setAttribute('aria-current','true');
        else cue.removeAttribute('aria-current');
      }
    };
    for(const cue of cues)on(cue,'click',()=>{
      track.value=cue.dataset.signFrame;
      track.dispatchEvent(new Event('input'));
    });
    on(track,'input',sync);
    for(const event of ['playing','seeked','timeupdate','pause'])on(movie,event,sync);
    sync();
  }
  for(const study of root.querySelectorAll('.feed-assembly')){
    const input=study.querySelector('[data-layer-mix]');
    const stage=study.querySelector('.feed-layout');
    const stops=[...study.querySelectorAll('[data-layer-stop]')];
    const sync=(jump=false)=>{
      const value=input.valueAsNumber,phase=value/50;
      // The first half moves the crops. The second reveals the finished artwork.
      stage.classList.toggle('feed-jump',jump);
      input.style.setProperty('--progress',value+'%');
      stage.style.setProperty('--position',Math.min(1,phase));
      stage.style.setProperty('--finish',Math.max(0,phase-1));
      for(const button of stops)button.setAttribute('aria-pressed',String(Number(button.dataset.layerStop)===value));
      const from=stops[Math.floor(phase)],to=stops[Math.ceil(phase)];
      input.setAttribute('aria-valuetext',from===to?from.textContent:`${from.textContent} → ${to.textContent}, ${(value%50)*2}%`);
    };
    for(const button of stops)on(button,'click',()=>{
      input.value=button.dataset.layerStop;
      sync(true);
    });
    on(input,'input',()=>sync());
    sync();
  }
  for(const study of root.querySelectorAll('.feed-vehicles')){
    const parts=[...study.querySelectorAll('[data-feed-object]')];
    for(const choice of parts)on(choice,'click',()=>{
      const active=choice.dataset.feedObject;
      for(const item of parts)item.setAttribute('aria-pressed',String(choice===item));
      for(const caption of study.querySelectorAll('[data-feed-note]'))caption.hidden=caption.dataset.feedNote!==active;
      for(const path of study.querySelectorAll('[data-feed-shade]'))path.classList.toggle('selected',path.dataset.feedShade===active);
    });
  }
  for(const study of root.querySelectorAll('.wall-study')){
    const reveal=study.querySelector('.wall-survey');
    let marker=reveal.querySelector('[data-choice-panel]:not([hidden]) input');
    on(reveal,'selection',()=>{
      const next=reveal.querySelector('[data-choice-panel]:not([hidden]) input');
      if(marker===next)return;
      next.value=marker.value;
      marker=next;
      next.dispatchEvent(new Event('input'));
    });
    const details=study.querySelector('.wall-details');
    const notes=[...details.querySelectorAll('[data-junction]')];
    const focus=index=>{
      details.dataset.detail=index;
      for(const button of notes)button.setAttribute('aria-pressed',String(button.dataset.junction===index));
      for(const note of details.querySelectorAll('[data-wall-note]'))note.hidden=note.dataset.wallNote!==index;
    };
    for(const button of notes)on(button,'click',()=>focus(button.dataset.junction));
    const visibility=study.querySelector('[data-lettering]');
    on(visibility,'change',()=>{
      for(const view of study.querySelectorAll('[data-signed]'))view.hidden=Number(view.dataset.signed)!==Number(visibility.checked);
    });
  }
  for(const shelf of root.querySelectorAll('.dossier-tabs')){
    let visible=shelf.querySelector('.study-panel:not([hidden]) input');
    on(shelf,'selection',()=>{
      const next=shelf.querySelector('.study-panel:not([hidden]) input');
      if(visible===next)return;
      const frame=visible.value;
      visible=next;
      if(next.value!==frame){
        next.value=frame;
        next.dispatchEvent(new Event('input'));
      }
    });
    for(const cue of shelf.querySelectorAll('[data-portrait-stop]')){
      on(cue,'click',()=>{
        visible.value=cue.dataset.portraitStop;
        visible.dispatchEvent(new Event('input'));
        const movie=cue.closest('.dossier-leaf').querySelector('video');
        const rect=movie.getBoundingClientRect();
        if(rect.top<60||rect.bottom>innerHeight)movie.scrollIntoView({block:'center',behavior:'instant'});
      });
    }
  }
  bindGravity(root,on);
  for(const winter of root.querySelectorAll('.frost')){
    const map=winter.querySelector('.frost-panorama');
    let split=map.querySelector('[data-choice-panel]:not([hidden]) input');
    on(map,'selection',()=>{
      const next=map.querySelector('[data-choice-panel]:not([hidden]) input');
      if(next===split)return;
      next.value=split.value;
      split=next;
      split.dispatchEvent(new Event('input'));
    });
    const colours=winter.querySelector('.frost-family');
    on(colours,'selection',event=>winter.dataset.tone=event.detail.index);
    const guide=winter.querySelector('.frost-guide');
    on(guide,'click',()=>guide.setAttribute('aria-pressed',String(guide.getAttribute('aria-pressed')!=='true')));
    const quiz=winter.querySelector('.frost-quiz');
    const modes=quiz.querySelectorAll('[data-quiz-mode]');
    for(const mode of modes)on(mode,'click',()=>{
      const view=mode.dataset.quizMode;
      for(const button of modes)button.setAttribute('aria-pressed',String(button===mode));
      // Keep the selected view as the reader moves between drawings.
      for(const panel of quiz.querySelectorAll('[data-choice-panel]')){
        panel.querySelector('.quiz-ink').hidden=view!=='art';
        panel.querySelector('.quiz-card').hidden=view==='art'||view==='frame';
        panel.querySelector('.quiz-trace').hidden=view!=='line';
        panel.querySelector('.quiz-frame').hidden=view!=='frame';
        panel.querySelector('.quiz-desc').hidden=view==='frame';
        panel.querySelector('.quiz-font').hidden=view!=='frame';
      }
      for(const measure of quiz.querySelectorAll('[data-view]'))measure.hidden=measure.dataset.view!==view;
    });
    if(!inDialog&&location.hash===prefix+quiz.id)requestAnimationFrame(()=>quiz.scrollIntoView({block:'start'}));
  }
  bindExhibition(root,on);
  for(const section of root.querySelectorAll('.deck-translation')){
    const languages=section.querySelectorAll('[data-deck-ver]');
    const covers=section.querySelectorAll('[data-deck-language]');
    for(const choice of languages)on(choice,'click',()=>{
      for(const button of languages)button.setAttribute('aria-pressed',String(button===choice));
      for(const cover of covers)cover.hidden=choice.dataset.deckVer!==cover.dataset.deckLanguage;
    });
  }
  for(const section of root.querySelectorAll('.campus-icons')){
    const sizes=section.querySelectorAll('[data-icon-size]');
    for(const button of sizes)on(button,'click',()=>{
      for(const size of sizes)size.setAttribute('aria-pressed',String(size===button));
      section.style.setProperty('--icon-width',button.dataset.iconSize+'px');
    });
  }
  for(const set of root.querySelectorAll('.stone-reels')){
    let current=set.querySelector('[data-choice-panel]:not([hidden]) input');
    on(set,'selection',()=>{
      const next=set.querySelector('[data-choice-panel]:not([hidden]) input');
      if(!next||current===next)return;
      next.value=current.value;
      current=next;
      next.dispatchEvent(new Event('input'));
    });
  }
  for(const tray of root.querySelectorAll('.express-tray')){
    for(const button of tray.querySelectorAll('[data-small],[data-night]'))on(button,'click',()=>{
      const pressed=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(pressed));
      tray.classList.toggle(button.hasAttribute('data-small')?'is-small':'is-night',pressed);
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
    on(card.closest('[data-options]'),'selection',()=>{
      if(card.closest('[data-choice-panel]').hidden)face('question');
    });
  }
  for(const town of root.querySelectorAll('.campus-town')){
    const train=town.querySelector('.campus-train');
    const toggle=town.querySelector('[data-mask]');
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
    on(toggle,'click',()=>{
      const visible=toggle.getAttribute('aria-pressed')!=='true';
      toggle.setAttribute('aria-pressed',String(visible));
      town.querySelector('.campus-foreground').hidden=!visible;
    });
    on(town,'selection',event=>{
      const active=event.detail.index;
      for(const label of town.querySelectorAll('[data-map-label]'))label.hidden=Number(label.dataset.mapLabel)!==active;
      if(active===1&&!reduced.matches)run();
    });
  }
  // Both edits and their Blender passes occupy one frame. Changing the
  // visible row never swaps a source or starts a second decoder.
  for(const group of root.querySelectorAll('.rail-layouts')){
    const movie=group.querySelector('video');
    const input=group.querySelector('input');
    const crop=group.querySelector('[data-rail-crop]');
    on(crop,'click',()=>crop.setAttribute('aria-pressed',String(group.classList.toggle('is-cropped'))));
    for(const stop of group.querySelectorAll('[data-rail-stop]'))on(stop,'click',()=>{
      input.value=stop.dataset.railStop;
      input.dispatchEvent(new Event('input'));
      movie.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  }
  for(const panel of root.querySelectorAll('.rail-projector')){
    const film=panel.querySelector('video');
    const scales=[...panel.querySelectorAll('[data-rail-view]')];
    const frame=()=>{
      // Follow the steam engine, then centre the square and reveal the full closing title.
      const progress=Math.min(1,Math.max(0,(film.currentTime-1.6)/1.8));
      const focus=12+38*progress*progress*(3-2*progress);
      film.style.setProperty('--sight',focus.toFixed(2)+'%');
      panel.classList.toggle('is-title',film.currentTime>8.42);
    };
    const scale=which=>{
      scales.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===which)));
      panel.classList.toggle('is-close',which===1);
      frame();
    };
    scale(matchMedia('(max-width:760px)').matches?1:0);
    for(const [i,button] of scales.entries())on(button,'click',()=>scale(i));
    for(const event of ['timeupdate','seeked','loadedmetadata','ended'])on(film,event,frame);
  }
  for(const slider of root.querySelectorAll('[data-layer-gap]')){
    const separate=()=>slider.closest('figure').style.setProperty('--lift',(-Number(slider.value)*1.3)+'px');
    on(slider,'input',separate);
    separate();
  }
  for(const slider of root.querySelectorAll('[data-tilt]')){
    const turn=()=>slider.closest('.word-turn').style.setProperty('--tilt',slider.value+'deg');
    on(slider,'input',turn);
    for(const angle of slider.closest('.word-turn').querySelectorAll('[data-angle]')){
      on(angle,'click',()=>{slider.value=angle.dataset.angle;turn()});
    }
    turn();
  }
  for(const screen of root.querySelectorAll('.otr-programme, .eco-premiere, .film-launch')){
    const movie=screen.querySelector('video');
    const play=document.createElement('button');
    play.type='button';
    const action=document.documentElement.lang==='en'?'Play':'Смотреть';
    if(screen.dataset.duration){
      play.className='film-start';
      play.textContent=action+' · '+screen.dataset.duration;
    }else play.className=screen.matches('.eco-premiere')?'eco-start':'otr-start';
    play.setAttribute('aria-label',(play.textContent||action)+' · '+movie.getAttribute('aria-label'));
    const scrub=screen.closest('.frame-reader')?.querySelector('.frame-scrub');
    if(scrub){
      bindScrubPlayback(movie,play,scrub,on);
      continue;
    }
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
    if(!screen.closest('[data-frames]'))on(movie,'seeking',reveal);
    on(movie,'error',reveal);
  }
  for(const entry of root.querySelectorAll('.district [data-section], .stone-jump, .gifts [data-section]'))on(entry,'click',()=>{
    const target=root.querySelector('[data-place-target="'+entry.dataset.section+'"]');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  for(const group of root.querySelectorAll('[data-options]:has(.study-paging)')){
    const stage=group.querySelector('.study-panels');
    let swipe=null,blockClick=false;
    on(stage,'pointerdown',event=>{
      blockClick=false;
      if(!event.isPrimary || event.pointerType==='mouse' || event.target.closest('video,input,[data-section]')){swipe=null;return}
      swipe={x:event.clientX,y:event.clientY};
    });
    on(stage,'pointercancel',()=>{swipe=null});
    on(stage,'pointerup',event=>{
      if(!swipe)return;
      const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;
      swipe=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){
        blockClick=true;
        choose(group.querySelector('[data-choice]'),dx<0?1:-1);
      }
    });
    on(stage,'click',event=>{
      if(blockClick && event.detail){event.preventDefault();event.stopPropagation()}
      blockClick=false;
    },{capture:true});
  }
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
      panel.hidden=shown!==Number(panel.dataset.choicePanel);
      if(panel.hidden)panel.querySelectorAll('video').forEach(v=>v.pause());
    }
    const display=group.querySelector('[data-readout]');
    if(display)display.textContent=[index+1,list.length].map(n=>(''+n).padStart(2,'0')).join(' / ');
    const current=list[index],bar=current.parentNode;
    if(bar.scrollWidth>bar.clientWidth)bar.scrollLeft+=current.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-current.clientWidth)/2;
    if(moveFocus)current.focus({preventScroll:true});
    group.dispatchEvent(new CustomEvent('selection',{bubbles:true,detail:{index}}));
  }
  on(root,'click',event=>{
    const node=event.target.closest('[data-choice],[data-shift]');
    if(node)choose(node,Number(node.dataset.shift||0));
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
  for(const player of root.querySelectorAll('[data-cue-player]')){
    const cuts=[...player.querySelectorAll('video')];
    let movie=cuts[0];
    const markers=[...player.querySelectorAll('[data-cue]')];
    const set=selected=>markers.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===selected)));
    const scrub=player.querySelector('[data-cue-track]');
    const fps=scrub?Number(scrub.closest('[data-fps]').dataset.fps):0;
    const toTime=value=>(Number(value)-.5)/fps;
    const positions=new Map(cuts.map(cut=>[cut,bindPausedSeek(cut,on,fps)]));
    const display=time=>{
      set(markers.findLast(btn=>Number(btn.dataset.cue)<=time+.003));
      if(scrub) {
        scrub.value=Math.floor(time*fps)+1;
        scrub.dispatchEvent(new Event('framechange'));
      }
    };
    function moveTo(time) {
      display(time);
      positions.get(movie).move(time);
    }
    for(const cut of cuts){
      for(const type of ['seeked','timeupdate'])on(cut,type,()=>{
        if(movie===cut&&positions.get(cut).active&&positions.get(cut).target===null&&(cut.paused||!scrub||!cut.requestVideoFrameCallback))display(cut.currentTime);
      });
    }
    if(scrub) for(const cut of cuts){
      if(!cut.requestVideoFrameCallback)continue;
      let frame=null;
      const paint=(_now,{mediaTime})=>{
        frame=null;
        if(!cut.isConnected||movie!==cut||cut.paused)return;
        if(positions.get(cut).target===null)display(mediaTime+.001);
        frame=cut.requestVideoFrameCallback(paint);
      };
      on(cut,'playing',()=>{
        if(frame===null)frame=cut.requestVideoFrameCallback(paint);
      });
      on(cut,'pause',()=>{
        if(frame!==null)cut.cancelVideoFrameCallback(frame);
        frame=null;
        if(movie===cut&&positions.get(cut).active&&positions.get(cut).target===null)display(cut.currentTime);
      });
    }
    for(const button of markers)on(button,'click',()=>moveTo(Number(button.dataset.cue)));
    if(scrub) {
      on(scrub,'input',()=>moveTo(toTime(scrub.value)));
      const selectors=[...player.querySelectorAll('[data-cue-cut]')];
      const alternate=player.querySelector('.motion-source');
      for(const button of selectors)on(button,'click',()=>{
        const next=cuts[Number(button.dataset.cueCut)];
        if(next===movie)return;
        // Metadata can arrive while the poster still shows a frame halfway
        // through a film. Carry that frame over on the first switch.
        const time=positions.get(movie).target??(movie.paused?toTime(scrub.value):movie.currentTime);
        positions.get(movie).cancel();
        movie.pause();
        for(const choice of selectors)choice.setAttribute('aria-pressed',String(button===choice));
        cuts[0].closest('.motion-original').hidden=next!==cuts[0];
        alternate.hidden=next===cuts[0];
        movie=next;
        moveTo(time);
      });
    }
  }
  for(const slider of root.querySelectorAll('.compare-stack input')){
    const box=slider.closest('.study-compare');
    const sync=()=>{
      box.style.setProperty('--split',slider.value+'%');
      const [a,b]=box.querySelectorAll('[data-alt]');
      slider.setAttribute('aria-valuetext',`${a.dataset.alt} ${slider.value}%, ${b.dataset.alt} ${100-slider.value}%`);
    };
    on(slider,'input',sync);
    sync();
  }
}


// Keep the entire picture visible on pause, including the bottom edge on mobile.
function bindScrubPlayback(movie,play,scrub,on){
  scrub.prepend(play);
  const title=play.getAttribute('aria-label');
  play.textContent='';
  const pause=(document.documentElement.lang==='en'?'Pause':'Пауза')+' · '+movie.getAttribute('aria-label');
  const update=()=>{
    const active=!movie.paused;
    const native=active||movie.error||document.fullscreenElement===movie||movie.webkitDisplayingFullscreen;
    if(!native&&movie===document.activeElement)play.focus({preventScroll:true});
    movie.controls=Boolean(native);
    play.classList.toggle('is-playing',active);
    play.setAttribute('aria-label',active?pause:title);
  };
  const launch=()=>{
    if(!movie.paused){movie.pause();return}
    if(movie.duration-movie.currentTime<.1)movie.currentTime=0;
    movie.play().catch(error=>{if(error.name!=='AbortError')movie.controls=true});
  };
  on(play,'click',launch);
  on(movie,'click',()=>{if(!movie.controls)launch()});
  for(const name of ['play','pause','error','ended','fullscreenchange','webkitendfullscreen'])on(movie,name,update);
  update();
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

// Both mug designs use one film. Their flat artwork has different print
// widths, but the camera and the 3° turn per frame are the same in Blender.
function mugProjection(study) {
  const sheets=[...study.querySelectorAll('[data-wrap-width]')].map(node=>({
    mask:node.querySelector('.gift-sight'),
    arc:360*Number(node.dataset.wrapWidth)/257
  }));
  // The lens is 10.65 cylinder radii from its axis. Tangents to the
  // cylinder delimit the visible sector, before occlusion by the handle.
  const half=Math.acos(1/10.65)*180/Math.PI;
  return frame=>{
    const facing=(frame-1)*3-90;
    for(const {mask,arc} of sheets){
      const fractions=[];
      // Facing the handle can put both ends of a wrap in view.
      for(const center of [facing-360,facing,facing+360]){
        const left=Math.max(0,.5+(center-half)/arc);
        const right=Math.min(1,.5+(center+half)/arc);
        if(left<right)fractions.push(left,right);
      }
      for(const [i,name] of ['a','b','c','d'].entries()){
        mask.style.setProperty('--'+name,100*(fractions[i]??1)+'%');
      }
    }
  };
}

function bindFrameReaders(root,on) {
  for(const viewer of root.querySelectorAll('[data-frames]')){
    const movie=viewer.querySelector('video');
    const slider=viewer.querySelector('input');
    const display=viewer.querySelector('[data-frame]');
    const fps=Number(viewer.dataset.fps);
    const count=Number(slider.max);
    const steam=viewer.closest('.steam-demo');
    const mugs=viewer.closest('.gift-cups');
    const project=steam?steamIndicator(steam):mugs?mugProjection(mugs):null;
    const needle=viewer.querySelector('[data-needle]');
    const path=needle?viewer.querySelector('polyline').points:null;
    const paired=viewer.closest('.rail-layouts');
    const sequence=paired?.querySelector('[data-rail-frames]').dataset.railFrames.split(' ');
    const poster=paired?.closest('.rail-last').querySelector('.rail-poster');
    const posterNumber=poster?.querySelector('[data-frame-link]');
    const posterAlt=poster?.dataset.alt;
    const position=bindPausedSeek(movie,on,fps,paired ? .27 : undefined);
    // Some video decoders keep the previous picture when seeking close to
    // zero. Use the actual frame exported from this cut for editorial stops.
    // Only the requested still is fetched, and playback stays on the video.
    const stills=viewer.dataset.stills?JSON.parse(viewer.dataset.stills):null;
    const enlarge=viewer.querySelector('.frame-open');
    const label=viewer.querySelector('[data-frame-name]');
    let still,fetchTimer;
    const hold=(url,delay=0)=>{
      clearTimeout(fetchTimer);
      still?.remove();
      still=null;
      if(enlarge){
        label.hidden=false;
        enlarge.hidden=true;
        delete enlarge.dataset.zoom;
      }
      if(!url)return;
      const img=new Image();
      img.className='frame-still';
      img.alt='';
      img.hidden=true;
      img.onload=()=>{
        if(img!==still)return;
        img.hidden=false;
        if(!enlarge)return;
        label.hidden=true;
        enlarge.hidden=false;
        enlarge.dataset.zoom=url;
        enlarge.dataset.alt=movie.getAttribute('aria-label')+' · '+display.textContent+' / '+count;
      };
      img.onerror=()=>{if(still===img)hold()};
      still=img;
      // While dragging, the native preview follows the pointer. Only fetch
      // the full-resolution comparison once the reader stops on a frame.
      const load=()=>{
        if(img!==still||!movie.isConnected)return;
        movie.after(img);
        img.src=url;
      };
      if(delay)fetchTimer=setTimeout(load,delay);
      else load();
    };
    if(stills||sequence)on(movie,'play',()=>hold());
    const show=index=>{
      slider.value=String(Math.max(1,Math.min(index,count)));
      if(viewer.dataset.degrees){
        display.textContent=(Number(slider.value)-1)*Number(viewer.dataset.degrees)+'°';
        slider.setAttribute('aria-valuetext',display.textContent);
      }else display.textContent=slider.value.padStart(3,'0');
      if(poster){
        poster.dataset.zoom=sequence[slider.valueAsNumber-1];
        poster.dataset.alt=posterAlt+' · '+display.textContent+' / '+count;
        posterNumber.textContent=display.textContent;
      }
      if(project)project(slider.valueAsNumber);
      if(viewer.hasAttribute('data-strip'))viewer.style.setProperty('--pos',((Number(slider.value)-1)/(count-1)*100)+'%');
      if(needle){
        const point=path.getItem(Number(slider.value)-1);
        const box=viewer.querySelector('svg').viewBox.baseVal;
        needle.style.left=(point.x/box.width*100)+'%';
        needle.style.setProperty('--level',(point.y/box.height*100)+'%');
      }
    };
    const select=index=>{
      show(index);
      if(stills)hold(stills[slider.value]);
      else if(sequence)hold(sequence[slider.valueAsNumber-1],110);
      position.move((slider.valueAsNumber-.5)/fps);
    };
    on(slider,'input',()=>select(Number(slider.value)));
    for(const cue of viewer.querySelectorAll('[data-frame-to]'))on(cue,'click',()=>select(Number(cue.dataset.frameTo)));
    for(const step of viewer.querySelectorAll('[data-jump]'))on(step,'click',()=>select(Number(slider.value)+Number(step.dataset.jump)));
    if(project||sequence||viewer.dataset.degrees||viewer.hasAttribute('data-strip'))show(slider.value);
    const sync=()=>{if(position.active&&position.target===null&&!still&&!movie.seeking)show(1+Math.floor(movie.currentTime*fps+1e-4))};
    let presented=null;
    if(paired){
      // Capture the last frame sent for display in the same event as the tab
      // switch. A pending manual seek always takes priority.
      let running=false;
      on(movie,'playing',()=>{running=true;sync()});
      const pin=()=>{
        if(!movie.paused)return;
        if(running&&!movie.ended&&!movie.seeking&&position.target===null){
          select(presented??(1+Math.floor(movie.currentTime*fps+1e-4)));
        }else sync();
        presented=null;
        running=false;
      };
      on(poster,'click',()=>{movie.pause();pin()});
      on(paired,'selection',()=>{movie.pause();pin()});
      on(movie,'pause',pin);
      on(movie,'seeking',()=>{presented=null});
      if(movie.requestVideoFrameCallback)on(movie,'timeupdate',()=>{if(presented===null)sync()});
    }
    if((project||paired)&&movie.requestVideoFrameCallback){
      let next=null;
      const paint=(_now,{mediaTime})=>{
        next=null;
        if(!movie.isConnected||movie.paused)return;
        if(position.target===null&&!movie.seeking){
          presented=1+Math.round(mediaTime*fps);
          show(presented);
        }
        next=movie.requestVideoFrameCallback(paint);
      };
      on(movie,'playing',()=>{if(next===null)next=movie.requestVideoFrameCallback(paint)});
      on(movie,'pause',()=>{
        if(next!==null)movie.cancelVideoFrameCallback(next);
        next=null;
        sync();
      });
    }else on(movie,'timeupdate',sync);
    on(movie,'seeked',sync);
    on(movie,'ended',sync);
  }
}
