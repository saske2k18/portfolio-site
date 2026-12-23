export function bindMotion(section,on,en) {
  const list=Array.from(section.querySelectorAll('.motion-entry'));
  const filters=Array.from(section.querySelectorAll('[data-motion-filter]'));
  const more=section.querySelector('.motion-more');
  const count=section.querySelector('.motion-count');
  const reel=section.querySelector('.motion-reel');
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
