export function bindOffer(root,on,en){
  const demo=root.querySelector('[data-offer]');
  const slider=demo.querySelector('input');
  const orders=demo.querySelectorAll('[data-order]');
  const total=demo.querySelector('[data-total]');
  const reason=demo.querySelector('[data-reason]');
  const amount=demo.querySelector('[data-amount]');
  const format=new Intl.NumberFormat(en?'en-GB':'ru-RU');
  const money=n=>en?'₽'+format.format(n):format.format(n)+' ₽';
  function refresh(){
    const repeat=orders[1].getAttribute('aria-pressed')==='true';
    const value=Number(slider.value);
    const eligible=!repeat && value>=600;
    amount.textContent=money(value);
    total.textContent=money(eligible?value-300:value);
    slider.setAttribute('aria-valuetext',money(value));
    reason.textContent=repeat?(en?'Only available on the first order.':'Купон действует только на первый заказ.'):
      eligible?(en?'Eligible for a ₽300 discount.':'Условия выполнены. Скидка 300 ₽.'):
        en?'Add '+money(600-value)+' to reach the minimum.':'До минимальной суммы не хватает '+money(600-value)+'.';
  }
  on(slider,'input',refresh);
  for(const button of orders)on(button,'click',()=>{
    for(const option of orders)option.setAttribute('aria-pressed',String(option===button));
    refresh();
  });
  refresh();
  bindChannel(root.querySelector('.offer-window'),on,en);
}

function bindChannel(section,on,en){
  if(!section)return;
  const control=section.querySelector('#channel-width');
  const label=section.querySelector('output');
  const note=section.querySelector('[data-frame-effect]');
  const choices=section.querySelectorAll('[data-window-width]');
  // Visible ink in the 2560 × 1440 cover runs from x=590 to x=1946.
  // Both clipped views use the same source and the same centre (1280,720).
  const notes=en?[
    'The left edge cuts into the P. The right edge clips the mark too.',
    'The mark fits now, but the left edge still cuts into the P.',
    'The name and mark fit. The perforations are outside the crop.',
    'The notches are just coming into view. The name and mark are clear.',
    'The perforations and both notches are visible at the edges.'
  ]:[
    'Слева обрезана первая буква названия. Справа пропал край знака.',
    'Справа уже виден весь знак. Слева ещё не помещается первая буква.',
    'Название и знак помещаются. Перфорация осталась за кадром.',
    'По бокам появляются выемки купона. Название и знак видны целиком.',
    'По краям видны обе линии отрыва и круглые выемки купона.'
  ];
  const sync=()=>{
    const width=control.valueAsNumber;
    const inset=(2560-width)/2;
    section.style.setProperty('--ticket-width',String(width));
    label.value=width+' px';
    control.setAttribute('aria-valuetext',width+' px');
    const effect=inset>614?0:inset>590?1:inset>=366?2:inset>262?3:4;
    if(note.textContent!==notes[effect])note.textContent=notes[effect];
    for(const choice of choices)choice.setAttribute('aria-pressed',String(control.value===choice.dataset.windowWidth));
  };
  on(control,'input',sync);
  for(const choice of choices)on(choice,'click',()=>{control.value=choice.dataset.windowWidth;sync()});
  sync();
}
