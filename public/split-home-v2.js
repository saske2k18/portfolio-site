const escape = (value) => String(value ?? '').replace(/[&<>"']/gu, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

const labels = {
  '3d': '3D / Пространство',
  motion: 'Motion / Коммуникации',
  'ui-ux': 'UI/UX / Цифровые системы',
  print: 'Графика / Издания'
};

const themes = {
  'social-motion-collection': ['#ecebe3', '#292c25', '#963f31'],
  'smart-home-interactive-system': ['#182920', '#f0efdc', '#d5dba1'],
  'vniizht-services-catalog': ['#f5f4f0', '#142d40', '#007daa'],
  'gothic-architecture-interactive-app': ['#232320', '#eee9df', '#d8b780'],
  'moscow-3-architectural-visualization': ['#dfe8de', '#233e2f', '#3e694a'],
  'project-cobra-3d-pipeline': ['#101b18', '#e7eee5', '#a9c9ad']
};

let cleanup = () => {};

export function renderSplitHome(projects, open) {
  cleanup();
  const abort = new AbortController();
  let frame = 0;
  let current = -1;
  document.body.classList.add('split-layout');
  const root = document.getElementById('portfolio-grid');
  if (!root) return;

  const copy = (project) => {
    const date = /^\d{4}-\d{2}$/u.test(project.date) ? project.date.slice(0, 4) : project.date;
    return `<p class="split-eyebrow">${escape(labels[project.category])} <span>${escape(date)}</span></p>
      <h2>${escape(project.editorial?.title || project.title)}</h2>
      <p class="split-description">${escape(project.editorial?.summary || project.description)}</p>
      <a href="#project/${project.id}" data-open="${project.id}" class="split-open">Исследовать кейс <span aria-hidden="true">↗</span></a>`;
  };

  const projectMarkup = projects.map((project, index) => {
    const title = project.editorial?.title || project.title;
    const width = Number(project.coverWidth) || 1600;
    const height = Number(project.coverHeight) || 900;
    const loading = index === 0 ? 'eager' : 'lazy';
    const priority = index === 0 ? 'high' : 'low';
    return `<section class="split-project" data-slide="${index}" aria-label="${escape(project.title)}">
      <div class="split-mobile-copy">${copy(project)}</div>
      <a href="#project/${project.id}" data-open="${project.id}" class="split-preview" aria-label="Открыть: ${escape(title)}">
        <img src="${escape(project.coverVariants?.[0]?.url || project.coverImage)}" srcset="${(project.coverVariants || []).map(v => `${escape(v.url)} ${v.width}w`).join(', ')}" sizes="(max-width: 760px) calc(100vw - 48px), 55vw" alt="${escape(title)} — обложка кейса" width="${width}" height="${height}" loading="${loading}" fetchpriority="${priority}" decoding="async">
        <span class="split-preview-arrow" aria-hidden="true">↗</span>
      </a>
      <div class="split-preview-caption"><span>${String(index + 1).padStart(2, '0')} / ${escape(project.client || 'Авторский проект')}</span><span>Посмотреть кейс ↗</span></div>
    </section>`;
  }).join('');

  const intro = root.querySelector(':scope > .journal-intro');
  [...root.children].forEach((child) => {
    if (child !== intro) child.remove();
  });
  if (!intro) {
    root.insertAdjacentHTML('afterbegin', `<header class="journal-intro">
      <p class="journal-kicker">Даниил Щербинин · Москва</p>
      <h1>Дизайн, который<br>обретает <em>форму.</em></h1>
      <div class="journal-intro-bottom"><p>Мультимедийный дизайнер и арт-директор.<br>Создаю визуальные системы, 3D и анимацию для технологических и культурных проектов.</p><a href="#work-index">Смотреть работы ↓</a></div>
    </header>`);
  }
  root.insertAdjacentHTML('beforeend', `<section class="split-showcase" id="work-index" aria-label="Избранные проекты">
    <aside class="split-copy" aria-label="Выбранный проект">
      <p class="split-author">Мультимедийный дизайн<br><span>Визуальные системы · 3D · Motion</span></p>
      <div class="split-copy-stage">${projects.map((project, index) => `<article class="split-copy-item" data-copy="${index}" ${index ? 'inert aria-hidden="true"' : ''}>${copy(project)}</article>`).join('')}</div>
      <div class="split-index"><span class="split-count" aria-live="polite"></span><nav aria-label="Выбрать проект">${projects.map((project, index) => `<button type="button" data-step="${index}" aria-label="${escape(project.editorial?.title || project.title)}"><span></span></button>`).join('')}</nav><span class="split-scroll-note">Листайте вниз ↓</span></div>
    </aside>
    <div class="split-projects">${projectMarkup}</div>
  </section>
  <section class="journal-about" id="about"><p class="journal-kicker">О подходе</p><h2>От задачи —<br>до работающей формы.</h2><p>Соединяю графику, движение и интерактивность. В каждом проекте показываю исходную задачу, собственную роль, ключевые решения и ограничения результата.</p><div class="journal-services"><a href="/selected-works.pdf" download>Опыт и избранные работы · PDF ↓</a><span>Визуальные системы и издания</span><span>3D и архитектурная визуализация</span><span>Анимация и цифровые интерфейсы</span></div></section>
  <footer class="journal-footer"><p>Нужны 3D-визуализация, анимация или дизайн издания? Напишите задачу и сроки — обсудим объём работы по email или в Telegram.</p><a href="mailto:shcherbinindaniil@gmail.com">Обсудить проект ↗</a><div><span>Даниил Щербинин / Портфолио</span><a href="https://t.me/Saske_2k18">Telegram</a></div></footer>`);

  const slides = [...root.querySelectorAll('[data-slide]')];
  const applyTheme = (theme) => ['--home-paper', '--home-ink', '--home-accent'].forEach((name, index) => document.body.style.setProperty(name, theme[index]));

  function select(index) {
    if (index === current || !projects[index]) return;
    current = index;
    const project = projects[index];
    const theme = themes[project.id] || themes['social-motion-collection'];
    applyTheme(theme);
    root.querySelectorAll('[data-copy]').forEach((element, itemIndex) => {
      const active = itemIndex === index;
      element.classList.toggle('is-active', active);
      element.inert = !active;
      element.setAttribute('aria-hidden', String(!active));
    });
    slides.forEach((element, itemIndex) => element.classList.toggle('is-current', itemIndex === index));
    root.querySelectorAll('[data-step]').forEach((element, itemIndex) => {
      if (itemIndex === index) element.setAttribute('aria-current', 'true');
      else element.removeAttribute('aria-current');
    });
    root.querySelector('.split-count').textContent = `${String(index + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
  }

  function measure() {
    frame = 0;
    if (document.body.classList.contains('modal-open')) return;
    let index = 0;
    let nearest = Infinity;
    slides.forEach((element, itemIndex) => {
      const rect = element.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - innerHeight / 2);
      if (distance < nearest) {
        nearest = distance;
        index = itemIndex;
      }
    });
    select(index);
    const bounds = root.querySelector('.split-showcase').getBoundingClientRect();
    applyTheme(bounds.top < innerHeight * 0.55 && bounds.bottom > innerHeight * 0.45
      ? themes[projects[index].id]
      : ['#f2f0e9', '#24251f', '#a34732']);
  }

  function update() {
    if (!frame) frame = requestAnimationFrame(measure);
  }

  root.querySelectorAll('[data-open]').forEach((anchor) => anchor.addEventListener('click', (event) => {
    event.preventDefault();
    open(projects.find((project) => project.id === anchor.dataset.open), anchor);
  }, { signal: abort.signal }));
  root.querySelectorAll('[data-step]').forEach((button) => button.addEventListener('click', () => {
    slides[Number(button.dataset.step)].scrollIntoView({
      block: 'center',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }, { signal: abort.signal }));
  window.addEventListener('scroll', update, { passive: true, signal: abort.signal });
  window.addEventListener('resize', update, { signal: abort.signal });
  select(0);
  update();
  cleanup = () => {
    abort.abort();
    cancelAnimationFrame(frame);
  };
}
