const {festival,forum,conference}=require('../database/recognition.json');
const {esc}=require('./layout.cjs');
function credits(lang){
  const ru=lang==='ru';
  const display=item=>esc(item[lang]);
  const source=(record,ruLabel,enLabel)=>`<a href="${record.url}" target="_blank" rel="noopener">${ru?ruLabel:enLabel} ↗</a>`;
  const forumLink=source(forum,'Результаты конкурса','Competition results');
  const awardLink=source(festival,'Итоги фестиваля','Festival results');
  const conferenceLink=source(conference,'Программа конференции','Conference programme');
  const topics=`<ol>${conference.topics.map(item=>`<li>${display(item)}</li>`).join('')}</ol>`;
  return {
    bio:`<section class="job credits">
      <h3>${ru?'Награды':'Awards'}</h3>
      <div>
        <h4>${festival.year} · ${display(festival)}</h4>
        <p>${display(festival.portfolio)}.</p>
        <p>${display(festival.smart)}.</p>
        ${awardLink}
        <h4>${forum.year} · ${display(forum)}</h4>
        <p>${display(forum.credit)}</p>
        ${forumLink}
      </div>
    </section>
    <section class="job credits">
      <h3>${ru?'Научная работа':'Research'}</h3>
      <div>
        <h4>${conference.year} · ${display(conference)}</h4>
        <p>${ru?'Две темы об интерфейсе «Умного дома» в программе международной конференции.':'Two contributions on the Smart Home interface in the international conference programme.'}</p>
        ${topics}
        ${conferenceLink}
      </div>
    </section>`,
    smart:`<section class="recognition pad">
      <div><p class="eyebrow">${festival.year} · ${display(festival)}</p>
        <h2>${ru?'Диплом III степени':'Third-degree diploma'}</h2>
        ${awardLink}
      </div>
      <div><p class="eyebrow">${ru?'Исследования · НГУАДИ':'Research · NSUADA'}</p>
        <p>${ru?'Две темы проекта вошли в программу конференции':'Two parts of this project featured in the conference'} ${display(conference)}.</p>
        ${topics}
        ${conferenceLink}
      </div>
    </section>`
  };
}
module.exports=credits;
