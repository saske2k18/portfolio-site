// The same viewpoint is kept when the visitor compares the two stand layouts.
export function bindExhibition(root,on){
  const space=root.querySelector('.expo-model');
  if(!space)return;
  bindPark(root.querySelector('.expo-park'),on);
  const sides=[...space.querySelectorAll('[data-stand-side]')];
  const shots=[...space.querySelectorAll('[data-stand-angle]')];
  const turn=i=>{
    for(const side of sides)side.setAttribute('aria-pressed',String(side.dataset.standSide===i));
    for(const shot of shots)shot.hidden=shot.dataset.standAngle!==i;
  };
  for(const side of sides)on(side,'click',()=>turn(side.dataset.standSide));
  for(const range of root.querySelectorAll('[data-assembly]')){
    const parts=range.closest('.expo-pieces');
    on(range,'input',()=>parts.style.setProperty('--spread',range.value/100));
  }
  for(const player of root.querySelectorAll('[data-clip-player]'))bindBelt(player,on);
}

function bindBelt(player,on){
  const movie=player.querySelector('video');
  const play=player.querySelector('[data-clip-play]');
  const time=player.querySelector('[data-clip-time]');
  const timeline=player.querySelector('input');
  const stops=[...player.querySelectorAll('[data-still]')];
  const output=player.querySelector('[data-current-year]');
  const views=[...player.querySelectorAll('[data-expo-view]')];
  let pending=null,active=null;
  const caption=seconds=>[Math.floor(seconds/60),Math.floor(seconds%60)].map(n=>String(n).padStart(2,'0')).join(':');
  function display(){
    const t=pending??movie.currentTime;
    const label=caption(t);
    timeline.value=t;
    timeline.setAttribute('aria-valuetext',label);
    time.textContent=label;
    if(!stops.length)return;
    const now=stops.findLast(stop=>Number(stop.dataset.start)<=t);
    if(now && active!==now){
      for(const stop of stops)stop.setAttribute('aria-pressed',String(stop===now));
      output.textContent=now.textContent+'  ·  '+now.dataset.caption;
      active=now;
    }
  }
  const go=()=>{
    if(pending===null||movie.readyState<1)return;
    movie.currentTime=Math.max(0,Math.min(pending,movie.duration-.04));
    pending=null;
  };
  function jump(t){
    movie.pause();
    pending=t;
    display();
    if(movie.readyState<1){
      if(movie.networkState!==movie.NETWORK_LOADING)movie.load();
    }else go();
  }
  const syncPlay=()=>{
    const playing=!movie.paused&&!movie.ended;
    player.classList.toggle('is-playing',playing);
    play.setAttribute('aria-label',playing?play.dataset.pause:play.dataset.play);
  };
  const showNative=()=>{
    movie.controls=true;
    player.classList.remove('has-transport');
    player.removeAttribute('data-detail');
  };
  const toggle=()=>{
    if(!movie.paused){movie.pause();return}
    if(movie.ended||movie.duration-movie.currentTime<.08)movie.currentTime=0;
    movie.play().catch(e=>{if(e.name!=='AbortError')showNative()});
  };
  on(movie,'loadedmetadata',go);
  on(movie,'error',showNative);
  for(const evt of ['timeupdate','seeked','ended'])on(movie,evt,display);
  for(const evt of ['play','pause','ended'])on(movie,evt,syncPlay);
  on(play,'click',toggle);
  on(movie,'click',()=>{if(!movie.controls)toggle()});
  on(timeline,'input',()=>jump(Number(timeline.value)));
  for(const stop of stops)on(stop,'click',()=>jump(Number(stop.dataset.still)));
  for(const view of views)on(view,'click',()=>{
    for(const v of views)v.setAttribute('aria-pressed',String(v===view));
    player.dataset.detail=view.dataset.expoView;
  });
  movie.controls=false;
  player.classList.add('has-transport');
  if(views.length && matchMedia('(max-width:640px)').matches)views[2].click();
  display();
}

function bindPark(park,on){
  if(!park)return;
  const faces=park.querySelectorAll('[data-park-face]');
  const views=park.querySelectorAll('[data-park-view]');
  const buttons=park.querySelectorAll('[data-park-zone]');
  const notes=park.querySelectorAll('[data-park-info]');
  const frame=park.querySelector('.expo-park-focus');
  for(const button of faces)on(button,'click',()=>{
    for(const choice of faces)choice.setAttribute('aria-pressed',String(choice===button));
    for(const view of views)view.hidden=button.dataset.parkFace!==view.dataset.parkView;
  });
  const point=button=>{
    const [x,y,w]=button.dataset.rect.split(' ').map(Number);
    for(const choice of buttons)choice.setAttribute('aria-pressed',String(choice===button));
    for(const note of notes)note.hidden=button.dataset.parkZone!==note.dataset.parkInfo;
    // The full view and the 3:2 magnifier use the same coordinates on both drawings.
    frame.style.setProperty('--x',x);
    frame.style.setProperty('--y',y);
    frame.style.setProperty('--w',w);
  };
  for(const [i,button] of buttons.entries()){
    on(button,'click',()=>point(button));
    on(button,'keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
      event.preventDefault();
      const direction=['ArrowRight','ArrowDown'].includes(event.key)?1:-1;
      const next=buttons[(i+direction+buttons.length)%buttons.length];
      point(next);
      next.focus({preventScroll:true});
    });
  }
  point(buttons[0]);
}
