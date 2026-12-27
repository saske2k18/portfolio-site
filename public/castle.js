export function bindCastle(root,on,en) {
  const route=root.querySelector('.castle-route');
  const controls=Array.from(route.querySelectorAll('[data-choice]'));
  const pins=Array.from(route.querySelectorAll('[data-place]'));
  for(const [i,pin] of pins.entries())on(pin,'click',()=>controls[i].click());
  on(route,'selection',event=>pins.forEach((pin,i)=>pin.setAttribute('aria-pressed',String(event.detail.index===i))));
  const lock=root.querySelector('[data-lock]');
  const rings=Array.from(lock.querySelectorAll('[data-ring]'));
  let positions=[-2,3];
  function update(){
    const correct=positions.map(i=>i%8===0);
    const open=correct.every(Boolean);
    rings.forEach((ring,i)=>{
      ring.style.setProperty('--angle',positions[i]*45+'deg');
      ring.classList.toggle('aligned',correct[i]);
    });
    lock.classList.toggle('unlocked',open);
    const result=en?['Locked','Outer ring aligned','Inner ring aligned','Door unlocked']:['Закрыто','Внешнее кольцо на месте','Внутреннее кольцо на месте','Дверь открыта'];
    lock.querySelector('[data-state]').textContent=result[Number(correct[0])+2*Number(correct[1])];
  }
  for(const dial of lock.querySelectorAll('[data-rotate]')){
    const turn=amount=>{ positions[Number(dial.dataset.rotate)]+=amount;update() };
    on(dial,'click',()=>turn(1));
    on(dial,'keydown',event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      turn(event.key==='ArrowRight'?1:-1);
    });
  }
  on(lock.querySelector('[data-reset]'),'click',()=>{positions=[-2,3];update()});
}
