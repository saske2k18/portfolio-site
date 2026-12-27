const {esc}=require('../layout.cjs');

// The guides and loupe use the 2480 × 3508 coordinates of the Figma covers.
// Always zoom the whole composition, including the margin outside the picture.
module.exports=function digest(ctx) {
  const {t,blocks,image,label,intro}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [desk,series,march,word]=blocks;
  const months=t(['Март','Апрель','Май'],['March','April','May']);
  const guides=width=>`<svg viewBox="0 0 2480 3508" preserveAspectRatio="none" aria-hidden="true">
     <path d="M265 0V3508 M2215 0V3508 M0 1167H2480 M0 3168H2480"/>
     <rect x="265" y="479" width="1736" height="360"/>
     <rect x="265" y="937" width="${width}" height="60"/>
   </svg>`;
  const numbers=[252,301,230];
  const show=tabs(series.assets.map((a,i)=>({name:months[i],a})),({a},i)=>`
    <div class="issue-proof">
      <figure class="issue-paper">
        ${enlarge(a,false,'(max-width:480px) 76vw,(max-width:900px) 360px, min(34vw,480px)')}
        ${guides(numbers[i])}
      </figure>
      <p class="issue-cut">${esc(series.notes[i])}</p>
    </div>`,{kind:'issue-months',name:t('Месяц выпуска','Issue month'),index:2});
  const endings=t(['До поля','До края листа'],['To the margin','To the page edge']);
  const edgeTitles=t(['Кабина','Вагоны'],['Cab','Carriages']);
  const ends=march.assets.map((a,i)=>`
    <button class="issue-fragment" type="button" data-zoom="${esc(a.src)}" data-alt="${esc(label(a))}" aria-label="${esc(endings[i])} · ${t('Открыть всю обложку','Open full cover')}">
      <span class="issue-closeup">${image(a,false,'(max-width:600px) 146vw,(max-width:900px) 74vw, min(62vw,900px)')}</span>
      <span class="issue-legend">${esc(endings[i])} <span aria-hidden="true">↗</span></span>
    </button>`).join('');
  return `<div class="issue-lead">
   ${intro(`<a class="issue-link" href="#march-cuts">${t('Сравнить два варианта марта','Compare the March covers')} <span aria-hidden="true">↓</span></a>`)}
   <figure>${enlarge(desk.assets[0],true,'(max-width:900px) 90vw,min(53vw,900px)')}<figcaption>${esc(desk.text)}</figcaption></figure>
  </div>
  <section class="issue-library" id="digest-grid">
    <div class="issue-note">
      ${heading(series,t('Март — май 2026','March to May 2026'))}
      <dl class="issue-type">
        <div><dt>${t('Название','Title')}</dt><dd>FSRAILWAY Bold · 150 px</dd></div>
        <div><dt>${t('Дата','Date')}</dt><dd>FSRAILWAY Book · 50 px</dd></div>
      </dl>
      <p>${t('В майском выпуске я сохранил название в две строки. Кегль даты втрое меньше. Иллюстрация начинается под ней, поэтому тёмные арки не мешают читать текст.','I kept the May title on two lines, with the month at a third of its size. The illustration starts below the date, keeping the dark arches clear of the type.')}</p>
      <label class="issue-guide-switch"><input type="checkbox" checked> ${t('Показать сетку','Show guides')}</label>
    </div>
    ${show}
  </section>
  <section class="issue-march" id="march-cuts">
    ${heading(march,t('Март 2026','March 2026'))}
    <div class="issue-glass">
      <div class="issue-track">
        <div class="issue-view" aria-hidden="true">
          ${image(march.assets[0],false,'(max-width:900px) 86vw,min(32vw,440px)','')}
          <i></i>
        </div>
        <div class="issue-control">
          <button type="button" data-edge="0">${edgeTitles[0]}</button>
          <input type="range" min="0" max="100" step="1" value="100" aria-label="${t('Положение лупы на двух обложках','Magnifier position on both covers')}">
          <button type="button" data-edge="100">${edgeTitles[1]}</button>
        </div>
      </div>
      <div class="issue-strips">${ends}</div>
    </div>
    <p class="issue-credit">${t('В мартовском и апрельском макетах использованы иллюстрации, созданные с помощью ИИ.','The March and April layouts use AI-assisted illustrations.')}</p>
  </section>
  <section class="issue-word" id="may-cover">
    <div>
      ${heading(word,t('Май 2026 · Word','May 2026 · Word'))}
      <label class="issue-guide-switch"><input type="checkbox" checked> ${t('Показать границы текста','Show text margins')}</label>
    </div>
    <div class="issue-documents">
      ${[t('Если вставить в текст','Inline example'),t('В выпуске','Final issue')].map((line,i)=>`<figure>
          <div class="issue-width" aria-hidden="true"><span>${i?210:165} ${t('мм','mm')}</span></div>
          <div class="issue-page">
            ${enlarge(series.assets[2],false,'(max-width:720px) 48vw, min(27vw,410px)')}
          </div>
          <figcaption>${line}</figcaption>
        </figure>`).join('')}
    </div>
  </section>`;
};
