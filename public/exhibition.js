export function bindExhibition(root,on){
  bindPark(root.querySelector('.expo-park'),on);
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
