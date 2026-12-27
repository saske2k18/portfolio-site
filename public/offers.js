export function bindOffer(root,on,en){
  const demo=root.querySelector('[data-offer]');
  const basket=demo.querySelector('#basket');
  const orders=demo.querySelectorAll('[data-order]');
  const total=demo.querySelector('[data-total]');
  const reason=demo.querySelector('[data-reason]');
  const format=new Intl.NumberFormat(en?'en-GB':'ru-RU');
  const money=n=>en?'₽'+format.format(n):format.format(n)+' ₽';
  function refresh(){
    const repeat=orders[1].getAttribute('aria-pressed')==='true';
    const raw=basket.value.replace(/\s/g,'');
    if(!/^\d{1,8}$/.test(raw)){
      total.textContent='—';
      reason.textContent=en?'Enter a whole amount in roubles, up to 8 digits.':'Введите сумму в целых рублях, до 8 цифр.';
      basket.setAttribute('aria-invalid','true');
      return;
    }
    basket.removeAttribute('aria-invalid');
    const value=Number(raw);
    const eligible=!repeat && value>=600;
    total.textContent=money(eligible?value-300:value);
    reason.textContent=repeat?(en?'Only available on the first order.':'Купон действует только на первый заказ.'):
      eligible?(en?'Eligible for a ₽300 discount.':'Скидка 300 ₽ применена.'):
        en?'Add '+money(600-value)+' to reach the minimum.':'До минимальной суммы не хватает '+money(600-value)+'.';
  }
  on(basket,'input',refresh);
  for(const button of orders)on(button,'click',()=>{
    for(const option of orders)option.setAttribute('aria-pressed',String(option===button));
    refresh();
  });
  refresh();
}
