export function bindOffer(demo,on,en){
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
}
