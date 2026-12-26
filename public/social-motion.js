export function bindMotion(section,on,en) {
  const revealBoard=()=>{
    if(!location.hash||!section.isConnected)return;
    const board=section.querySelector('.motion-boards');
    const target=board?.querySelector('[data-choice] [id="'+CSS.escape(location.hash.slice(1))+'"]');
    if(!target)return;
    target.closest('button').click();
    board.scrollIntoView({block:'start'});
  };
  if(location.hash)requestAnimationFrame(revealBoard);
  on(window,'hashchange',revealBoard);
  const list=Array.from(section.querySelectorAll('.motion-entry'));
  const filters=Array.from(section.querySelectorAll('[data-motion-filter]'));
  const more=section.querySelector('.motion-more');
  const count=section.querySelector('.motion-count');
  const reel=section.querySelector('.motion-reel');
  for(const pair of section.querySelectorAll('.motion-layers')){
    const plot=JSON.parse(pair.dataset.curve);
    const track=pair.querySelector('[data-cue-track]');
    const curve=pair.querySelector('.motion-curve');
    const angle=pair.querySelector('[data-angle]');
    const position=pair.querySelector('[data-pos]');
    const refresh=()=>{
      const index=Number(track.value)-1;
      const amount=plot[index];
      const text=amount===null?'—':Math.round(amount)+'°';
      curve.style.setProperty('--cursor',100*index/(plot.length-1)+'%');
      position.textContent=String(index+1).padStart(3,'0');
      angle.textContent=text;
      track.setAttribute('aria-valuetext',`${en?'Frame':'Кадр'} ${index+1} / ${plot.length} · ${text}`);
    };
    on(track,'framechange',refresh);
    refresh();
  }
  const guide=section.querySelector('.motion-crop');
  on(guide,'click',()=>{
    const active=guide.getAttribute('aria-pressed')!=='true';
    guide.setAttribute('aria-pressed',String(active));
    guide.closest('.motion-formats').classList.toggle('is-cropped',active);
  });
  const panels=section.querySelector('.motion-pairs');
  let active=panels.querySelector('.study-panel:not([hidden])');
  on(panels,'selection',event=>{
    const current=panels.querySelector('.study-panel:not([hidden])');
    if(current===active)return;
    // The two station compositions share the exact same 300-frame vertical cut.
    if(Number(active.dataset.choicePanel)>=3&&event.detail.index>=3){
      const next=current.querySelector('input');
      next.value=active.querySelector('input').value;
      next.dispatchEvent(new Event('input'));
    }
    active=current;
  });
  let group='all',limit=6;
  function show(append=false){
    const matches=list.filter(card=>group==='all'||group===card.dataset.group);
    const visible=new Set(matches.slice(0,limit));
    for(const card of list){
      card.hidden=!visible.has(card);
      if(card.hidden)card.querySelector('video')?.pause();
    }
    for(const filter of filters)filter.setAttribute('aria-pressed',String(filter.dataset.motionFilter===group));
    count.textContent=visible.size+' / '+matches.length;
    more.hidden=limit>=matches.length;
    if(append)matches[limit-6]?.querySelector('video,button:not([hidden])')?.focus({preventScroll:true});
  }
  for(const button of filters)on(button,'click',()=>{
    group=button.dataset.motionFilter;
    limit=6;
    show();
  });
  on(more,'click',()=>{limit+=6;show(true)});
  on(reel,'toggle',()=>{if(!reel.open)reel.querySelector('video').pause()});
  for(const play of section.querySelectorAll('.motion-play'))on(play,'click',()=>{
    const video=document.createElement('video');
    video.className='motion-video';
    video.setAttribute('aria-label',play.dataset.label);
    video.poster=play.querySelector('img').src;
    video.controls=true;
    video.playsInline=true;
    video.tabIndex=0;
    const fallback=document.createElement('a');
    fallback.textContent=en?'Open video ↗':'Открыть файл ↗';
    fallback.href=play.dataset.url;
    fallback.target='_blank';
    fallback.rel='noopener';
    fallback.hidden=true;
    on(video,'error',()=>{fallback.hidden=false;video.hidden=true});
    video.src=play.dataset.url;
    play.replaceWith(video,fallback);
    video.focus({preventScroll:true});
    video.play().catch(()=>{ /* Native controls work when playback requires another gesture. */ });
  });
  show();
}
