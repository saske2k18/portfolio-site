module.exports = function railway(ctx) {
  const {t,title,blocks,e,en}=ctx;
  const {A,head,film,art,zoom,spread,credit,esc,link,still}=require('./edition.cjs')(ctx);
  const [town,wide,station,card,transport,platform,steam]=blocks;
  const track=[[0.5,t('Депо','Depot')],[3.9,t('Сквер','Square')],[6.6,t('Институт','Institute')],[9.6,t('Знак','Emblem')]];
  const service=[['rail-town','Город','City'],['platform-layout','Перрон','Platform'],['moscow-railway','Москва','Moscow'],['steam-engine','Паровоз','Steam']];
  const passes=A(4,4);
  const keys=[[45,'Появление','Arrival'],[94,'Знак ребром','Edge on'],[142,'Оба поезда','Both trains']].map(([n,ru,en])=>still(passes,passes.stills[n],ru,en,(n-.5)*1001/30000));
  return `<article class="railway editorial">
    <header class="rail-heading">
      <p>${credit()}</p>
      <h1>${title}</h1>
      <nav aria-label="${t('Маршрут','Stops')}">${service.map(([id,ru,en])=>`<a href="#${id}">${t(ru,en)}</a>`).join('')}</nav>
    </header>
    <div class="rail-winter bleed">${art(A(0),'100vw',true)}</div>
    <section class="rail-township" id="rail-town" data-gallery>
      <div class="rail-duet">${head(town,t('Станция 1 / Город','Stop 1 / City'))}<div><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div></div>
      <div class="rail-duet">${spread(town.assets.slice(1),46,true)}</div>
    </section>
    <section class="rail-foyer bleed inset" data-gallery>
      ${head(wide,t('Панорамная заставка · 11 секунд','Panoramic ident · 11 seconds'))}
      <div class="rail-movie" data-cue-player>
        ${film(A(1),'0:11')}
        <div class="rail-breaks" role="group" aria-label="${t('По пути','Along the route')}">
          ${track.map(([time,name])=>`<button type="button" aria-pressed="false" data-cue="${time}">${name}</button>`).join('')}
        </div>
      </div>
      <div class="rail-duet">${spread(wide.assets.slice(1),40,true)}</div>
    </section>
    <section class="rail-platform" data-gallery id="platform-layout">
      ${head(station,t('Станция 2 / Перрон','Stop 2 / Platform'))}
      <div class="rail-shots">${spread(station.assets,40,true)}</div>
      <div class="rail-duet">
        ${film(A(3),'0:10')}
        ${head(card,t('День железнодорожника','Railway Workers’ Day'))}
      </div>
      <div class="rail-board">
        ${head(platform,t('Сетка для ленты и портала','Grid for the feed and portal'))}
        ${spread(platform.assets,43,a=>esc(en?a.en.note:a.note))}
      </div>
    </section>
    <section class="rail-transit bleed inset" data-gallery id="moscow-railway">
      <div class="rail-duet">
        ${head(transport,t('Станция 3 / День московского транспорта','Stop 3 / Moscow Transport Day'))}
        ${require('./sequence.cjs')(ctx,passes,keys,{className:'cue-stack',duration:'0:06',name:t('Поворот знака','Turning the mark')})}
      </div>
      <div class="rail-clay">${spread(transport.assets.slice(0,4),40,true)}</div>
      ${link('social-motion-collection',t('Город в графике для соцсетей','The city in social graphics'),'social-graphics')}
    </section>
    ${require('./locomotive.cjs')(ctx,steam)}
  </article>`;
};
