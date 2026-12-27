const {esc,num}=require('../layout.cjs');
module.exports=function offers(ctx) {
  const {p,e,title,t,label,image,blocks}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [basket,forms,directory,avatar,series,copy,channel]=blocks;
  const [banner,desk]=channel.assets;
  const mark=avatar.assets[0];
  const real=directory.assets,filter=forms.assets;
  const samples=series.assets.map(a=>({a,tab:`${image(a,false,'154px','')}<span>${esc(label(a))}</span>`}));
  const form=`<div class="offer-demo" data-offer>
    <div class="offer-coupon">
      <span>${t('Демонстрационный купон','Sample coupon')}</span>
      <strong>300 ₽</strong>
      <span>${t('На первый заказ от 600 ₽','First order of ₽600 or more')}</span>
    </div>
    <div class="offer-fields">
     <div class="offer-slider">
       <label for="basket">${t('Корзина','Basket')}</label>
       <output for="basket" data-amount>900 ₽</output>
       <input type="range" min="100" step="50" max="2000" value="900" id="basket">
     </div>
     <div class="offer-type" role="group" aria-label="${t('Тип заказа','Order type')}">
       <button type="button" aria-pressed="true" data-order="first">${t('Первый','First order')}</button>
       <button type="button" aria-pressed="false" data-order="repeat">${t('Повторный','Repeat order')}</button>
     </div>
     <div class="offer-result" role="status"><span>${t('К оплате','Amount due')}</span><strong data-total>600 ₽</strong><p data-reason>${t('Условия выполнены. Скидка 300 ₽.','Eligible for a ₽300 discount.')}</p></div>
    </div>
  </div>`;
  return `<article class="offers">
    <header class="offers-head">
      <div>
        <p class="story-label">Promokod_sal · ${p.date}</p>
        <h1>${title}</h1>
        <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p>
          <a class="offer-try" href="#offer-check">${t('Проверить скидку на примере','Try the discount example')} <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <figure class="offer-desk">${enlarge(desk,true,'(max-width:860px) 92vw,min(48vw,840px)')}
        <figcaption>${t('Экран мини-приложения. Визуализация в Blender.','The mini app screen, visualised in Blender.')}</figcaption>
      </figure>
    </header>
    <section class="offers-example" id="offer-check">
      <div>${heading(basket,t('Пример логики для кейса','Example for this case study'))}
        <p class="offer-note">${t('Данные условные. Подбора реальных промокодов здесь нет.','This example uses sample data. It does not retrieve real offers.')}</p>
      </div>
      ${form}
    </section>
    <section class="offers-app">
      ${heading(forms,t('Подбор по корзине','Basket matching'))}
      <div class="offer-screens">${enlarge(filter[0])}${enlarge(filter[1])}</div>
    </section>
    <section class="offers-dark">
      <div>${heading(directory,t('Два маршрута','Two routes'))}
        <p class="offer-note">${t('Условия и коды на снимках относятся к моменту записи.','Conditions and codes are shown as captured at the time.')}</p></div>
      ${tabs([{name:t('Магазины','Directory'),a:real[0]},{name:t('Поиск','Search'),a:real[1]}],({a})=>enlarge(a),{name:directory.title})}
      ${enlarge(real[2])}
    </section>
    <section class="offers-copy">${heading(copy,t('Карточка предложения','Offer details'))}${enlarge(basket.assets[0])}${enlarge(copy.assets[0])}</section>
    <section class="offer-id">
      <div>${heading(avatar,t('Графика канала','Channel identity'))}
        <p class="offer-note">${t('Для аватара и иллюстрации на баннере я использовал генерацию изображений.','I used image generation for the avatar and banner illustration.')}</p>
        <div class="offer-sizes">${[40,72,125].map(w=>`<figure style="--diameter:${w}px">${image(mark,false,'125px')}<figcaption>${w} px</figcaption></figure>`).join('')}</div>
      </div>
      ${enlarge(avatar.assets[1])}
    </section>
    <section class="offer-window" id="channel-window">
      <div>
        ${heading(channel,t('Обложка · 2560 × 1440','Channel cover · 2560 × 1440'))}
        <div class="offer-window-size">
          <label for="channel-width">${t('Ширина фрагмента','Crop width')}</label>
          <output for="channel-width">1546 px</output>
        </div>
        <input type="range" min="1280" max="2560" value="1546" step="2" id="channel-width">
        <div class="offer-cuts" role="group" aria-label="${t('Примеры обрезки','Crop examples')}">
          ${[1280,1546,2560].map(w=>`<button type="button" data-window-width="${w}" aria-pressed="${w===1546}">${w} px</button>`).join('')}
        </div>
        <p class="offer-note" data-frame-effect role="status">${t('Название и знак помещаются. Перфорация осталась за кадром.','The name and mark fit. The perforations are outside the crop.')}</p>
      </div>
      <figure>
        <div class="offer-banner">
          ${enlarge(banner,false,'(max-width:860px) 91vw,min(53vw,882px)')}
          <span aria-hidden="true"></span>
        </div>
        <div class="offer-strip" aria-hidden="true">${image(banner,false,'(max-width:860px) 180vw,min(106vw,1700px)','')}</div>
        <figcaption>${t('Внизу увеличен центральный фрагмент высотой 424 пикселя. Ширину можно менять.','The detail below shows a strip 424 pixels high. Adjust the width to compare different crops.')}</figcaption>
      </figure>
    </section>
    <section class="offers-posts">
      ${heading(series,t('21 шаблон','21 templates'))}
      ${tabs(samples,({a})=>enlarge(a,false,'(max-width:850px) 91vw,67vw'),{name:series.title,loop:true,kind:'offer-template'})}
    </section>
  </article>`;
};
