const {esc,img}=require('../layout.cjs');
const controls=require('./controls.cjs');

module.exports=function hrenovium(ctx) {
  const {p,t,e,title,action,blocks:b}=ctx;
  const {tabs,compare,enlarge,heading}=controls(ctx);
  const [home,carousel,split,theme,menu,welcome,colour,palette,shield]=b;
  const views=[t('Главная','Home'),t('Обзор','Overview'),t('Закладки','Bookmarks')].map((name,i)=>({name,item:home.assets[[2,0,1][i]]}));
  const version=n=>t('Интерфейс ','Interface ')+n;
  const tools=b.slice(9,15).map(item=>({...item,name:item.title}));
  const config=[b[16],welcome,b[15]].map((item,i)=>({...item,name:[t('Установка','Install'),t('Первый запуск','First run'),t('Оформление','Appearance')][i]}));
  const key=(br,code)=>`<div class="hr-key">${code.split(' + ').map(k=>`<kbd>${k}</kbd>`).join(' + ')}<span>${br}</span></div>`;
  const tool=(item,i)=>`<div class="hr-panel"><figure>${enlarge(item.assets[0])}</figure><p>${esc(item.text)}</p></div>`;
  return `<article class="hr-case">
    <header class="hr-intro">
      <div>
        <div class="hr-id">${img(p,p.art.brand,'','48px',true)} Windows · Stable 1.21</div>
        <h1>${title}</h1>
        ${action}
      </div>
      <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
    </header>
    <div class="hr-feature">
      ${img(p,p.art.ribbon,'','100vw',true)}
      <figure>${enlarge(carousel.assets[0],true,'83vw')}</figure>
    </div>
    <section class="hr-lead">
      ${heading(carousel,version('1.21'))}
      <div>${key(t('Выбрать вкладку','Select tab'),'← / →')}${key(t('Открыть','Open'),'Enter')}${key(t('Вернуться на страницу','Back to the current page'),'Esc')}</div>
    </section>
    <section class="hr-section hr-route">
      ${heading(split,version('1.21'))}
      ${enlarge(split.assets[0],false,'84vw')}
      <div class="hr-colour">${enlarge(colour.assets[0])}<div><h3>${esc(colour.title)}</h3><p>${esc(colour.text)}</p></div></div>
    </section>
    <section class="hr-section hr-desktop">
      ${heading(home,version('1.21'))}
      ${tabs(views,it=>enlarge(it.item,false,'85vw'),{name:t('Виды новой вкладки','New tab views'),kind:'hr-tabs'})}
      <figure class="hr-dock">${enlarge(home.assets[3])}</figure>
    </section>
    <section class="hr-section hr-compare">
      ${heading(theme,version('1.21'))}
      ${compare(theme.assets[0],theme.assets[1],t('Граница светлой и тёмной тем','Light and dark theme divider'))}
    </section>
    <section class="hr-section">
      <div class="hr-introduction">${heading(menu,'Alt + F')}<p>${t('Слева прежнее меню. В центре и справа обновлённый список в двух темах.','The previous menu is on the left. The updated menu is shown in both themes.')}</p></div>
      <div class="hr-menus">${menu.assets.map((a,i)=>`<figure>${enlarge(a,false,'28vw')}<figcaption>${[t('До 1.21','Before 1.21'),t('1.21 · Тёмная тема','1.21 · Dark'),t('1.21 · Светлая тема','1.21 · Light')][i]}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="hr-section hr-palette">${heading(palette,version('1.14'))}${enlarge(palette.assets[0])}</section>
    <section class="hr-section hr-tools">
      <div class="hr-shield">${enlarge(shield.assets[0],false,'290px')}${heading(shield,version('1.18'))}</div>
      ${tabs(tools,tool,{name:t('Инструменты браузера','Browser tools'),kind:'hr-tabs'})}
    </section>
    <section class="hr-section hr-config">
      <div><p class="study-index">${version('1.21')}</p>
      <h2 class="study-title">${t('До первой вкладки','Before the first tab')}</h2></div>
      ${tabs(config,tool,{name:t('Настройка браузера','Browser setup'),kind:'hr-tabs'})}
      ${action}
    </section>
  </article>`;
};
