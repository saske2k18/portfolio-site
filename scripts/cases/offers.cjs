module.exports = function offers(ctx){
  const {title,blocks,t,e}=ctx;
  const {A,head,art,zoom,credit,esc,spread}=require('./edition.cjs')(ctx);
  const [basket,forms,directory,avatar,series,copy,channel]=blocks;
  const form=`<div class="offer-demo" data-offer>
    <div class="offer-coupon">
      <span>${t('Демонстрационный купон','Sample coupon')}</span>
      <strong>300 ₽</strong>
      <span>${t('На первый заказ от 600 ₽','First order of ₽600 or more')}</span>
    </div>
    <div class="offer-fields">
     <div class="offer-sum">
       <label for="basket">${t('Сумма корзины, ₽','Basket total, ₽')}</label>
       <input id="basket" inputmode="numeric" autocomplete="off" value="900" aria-describedby="basket-note">
     </div>
     <div class="offer-type" role="group" aria-label="${t('Тип заказа','Order type')}">
       <button type="button" aria-pressed="true" data-order="first">${t('Первый','First order')}</button>
       <button type="button" aria-pressed="false" data-order="repeat">${t('Повторный','Repeat order')}</button>
     </div>
     <div class="offer-result" role="status"><span>${t('К оплате','Amount due')}</span><strong data-total>600 ₽</strong><p id="basket-note" data-reason>${t('Условия выполнены. Скидка 300 ₽.','Eligible for a ₽300 discount.')}</p></div>
    </div>
  </div>`;
  return `<article class="offers editorial">
    <header class="offers-start bleed inset">
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
        <a href="#offer-check">${t('Попробовать на примере','Try the example')} ↓</a>
      </div>
      ${art(A(6,1),50,true)}
    </header>
    <section class="offers-example" id="offer-check">
      <div>${head(basket,t('Логика подбора / Демонстрация','Matching logic / Demo'))}
        <p>${esc(e.role)}</p>
      </div>
      ${form}
    </section>
    <section class="offers-ui bleed inset" data-gallery>
      ${head(forms,t('Подбор по корзине','Basket matching'))}
      <div>${spread(forms.assets,55,true)}</div>
    </section>
    <section class="offers-shop" data-gallery>
      ${head(directory,t('Два маршрута','Two routes'))}
      <div>${spread(directory.assets,36,true)}</div>
    </section>
    <section class="offers-check" data-gallery>
      <div>${head(copy,t('Карточка предложения','Offer details'))}${zoom(A(0))}</div>
      ${zoom(A(5))}
    </section>
    <section class="offers-brand bleed inset" data-gallery>
      ${head(avatar,t('Telegram / Promokod_sal','Telegram / Promokod_sal'))}
      <div>${spread(avatar.assets,54)}</div>
    </section>
    <section class="offers-banner" id="channel-window">
      ${head(channel,t('Обложка канала','Channel cover'))}
      <div>
        ${zoom(A(6),40)}
        <div>${[1546,1280].map(width=>`<figure>
          <div class="offers-crop" style="--crop:${width}">${art(A(6),92,false,'')}</div>
          <figcaption>${width} × 424</figcaption>
        </figure>`).join('')}</div>
      </div>
    </section>
    <section class="offers-posts" data-gallery>
      ${head(series,t('21 шаблон для публикаций','21 post templates'))}
      <div>${spread(series.assets,29,true)}</div>
    </section>
  </article>`;
};
