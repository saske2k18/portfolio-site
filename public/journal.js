const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels = {'3d':'3D / Пространство',motion:'Motion / Истории','ui-ux':'UI/UX / Системы',print:'Графика / Издания'};
export function caseOverview(project) {
  const e = project.editorial;
  if(!e) return '';
  return `<header class="case-navigation"><span>${escape(e.title)}</span><nav aria-label="Разделы кейса"><button data-section="overview" type="button">О проекте</button><button data-section="materials" type="button">Материалы</button><button data-section="result" type="button">Итог</button></nav></header><section class="case-overview"><p class="journal-kicker">${escape(labels[project.category])} / ${escape(project.date)}</p><h2>${escape(e.title)}</h2><p class="case-summary">${escape(e.summary)}</p><dl class="case-passport"><div><dt>Контекст</dt><dd>${escape(e.context)}</dd></div><div><dt>Моя роль</dt><dd>${escape(e.role)}</dd></div><div><dt>Статус</dt><dd>${escape(e.status)}</dd></div></dl><p><a href="/projects/${project.id}/" style="color:inherit">Ссылка на отдельную страницу кейса ↗</a></p><div class="case-brief"><div><h3>Задача</h3><p>${escape(e.task)}</p></div><div><h3>Решение</h3><p>${escape(e.solution)}</p></div></div>${e.steps?.length ? `<section class="case-process"><h3>Процесс и решения</h3><ol class="case-steps">${e.steps.map(step=>`<li><strong>${escape(step.title)}</strong><p>${escape(step.body)}</p></li>`).join('')}</ol></section>` : ''}${e.demoOriginal ? `<p><a href="${escape(e.demoOriginal)}">Видео в исходном качестве · ${(e.demoOriginalBytes / 1024 / 1024).toFixed(1)} МБ</a></p>` : ''}${e.image?`<figure><img src="${escape(e.image)}" alt="Концептуальная иллюстрация жилого пространства" loading="lazy"><figcaption>Концептуальная AI-иллюстрация сценария. Создана для объяснения идеи интерфейса.</figcaption></figure>`:''}</section>`;
}
export function caseEnding(project, projects, open) {
  const e=project.editorial;if(!e)return document.createElement('div');
  const el=document.createElement('section');el.className='case-ending';
  const next=projects[(projects.findIndex(p=>p.id===project.id)+1)%projects.length];
  el.innerHTML=`<p class="journal-kicker">Итог и следующий шаг</p><h2>${escape(e.result)}</h2><p>${escape(e.learning)}</p><details><summary>Что проверить при развитии проекта</summary><p>${escape(e.validation)}</p></details><div class="case-end-links"><a href="mailto:shcherbinindaniil@gmail.com">Обсудить похожую задачу ↗</a><button type="button">Следующий проект: ${escape(next.editorial?.title || next.title)} →</button></div>`;
  el.querySelector('button').addEventListener('click',()=>open(next));return el;
}
