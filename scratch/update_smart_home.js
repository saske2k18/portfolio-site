const fs = require('fs');

const projectsPath = 'd:/Portfolio_site — копия/database/projects.json';
const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

const smartHomeBlocks = [
  {
    type: 'text',
    value: `<div class="project-editorial-intro">
  <div class="intro-left">
    <span class="editorial-label" style="color: #f2e394;">БАКАЛАВРСКАЯ РАБОТА • МИЭТ 2026 • UX/UI & LOW-CODE SYSTEM</span>
    <h3 class="editorial-main-title" style="color: #f2e394;">УМНЫЙ ДОМ С НОДОВЫМ РЕДАКТОРОМ СЦЕНАРИЕВ</h3>
  </div>
  <div class="intro-right">
    <p class="editorial-lead">Комплексная интерактивная экосистема управления «Умным домом» с встроенным визуальным нодовым процессором автоматизации. Позволяет объединять физические устройства, датчики и виртуальные сервисы в единую логическую сеть без программирования. Кейс включает живой онлайн-симулятор нод, 2.5D карту квартиры, 3D-эмулятор смарт-часов и интерактивный каталог UI-компонентов.</p>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="metrics-editorial-grid">
  <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25);">
    <span class="metric-num" style="color: #f2e394;">3 Режима</span>
    <span class="metric-desc">Управление, Мониторинг и Нодовый редактор сценариев</span>
  </div>
  <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25);">
    <span class="metric-num" style="color: #f2e394;">Low-Code</span>
    <span class="metric-desc">Визуальное программирование алгоритмов без написания кода</span>
  </div>
  <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25);">
    <span class="metric-num" style="color: #f2e394;">12 Экранов</span>
    <span class="metric-desc">Интерактивный 3D-модуль Wearable UI для смарт-часов</span>
  </div>
  <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25);">
    <span class="metric-num" style="color: #f2e394;">&lt; 100 мс</span>
    <span class="metric-desc">Мгновенный отклик и исполнение межнодовых триггеров</span>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">01. АКТУАЛЬНОСТЬ ТЕМЫ И АВТОРИЗАЦИЯ</h3>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; align-items: center;">
      <div>
        <h4 class="sh-title-md">Проблема сложной настройки автоматизации</h4>
        <p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 15px;">Современный умный дом включает множество устройств: освещение, климат, розетки, датчики и системы безопасности. Настраивать их совместную работу в линейных списках сложно. Пользователю нужна наглядная схема связи <em>«Если время 07:00 и температура &lt; 20°C ➔ Включить обогрев и чайник»</em>.</p>
        <div style="background: rgba(242, 227, 148, 0.08); border-left: 3px solid #f2e394; padding: 12px 16px; border-radius: 0 8px 8px 0; margin-bottom: 20px;">
          <strong style="color: #f2e394; display: block; font-size: 0.95rem; margin-bottom: 4px;">ЦЕЛЬ ПРОЕКТА</strong>
          <span style="font-size: 0.92rem; color: #e2e8e4;">Создание мобильного и носимого интерфейса с графическим процессором нод для интуитивного создания сценариев в 1-2 клика.</span>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; background: #0e1712; border-radius: 14px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15);">
        <div style="text-align: center;">
          <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран входа (1).png" alt="Экран входа" style="width: 100%; max-height: 360px; object-fit: contain; border-radius: 8px;">
          <span style="font-size: 0.8rem; color: #f2e394; display: block; margin-top: 6px;">Вход в аккаунт</span>
        </div>
        <div style="text-align: center;">
          <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран входа (2).png" alt="Экран регистрации" style="width: 100%; max-height: 360px; object-fit: contain; border-radius: 8px;">
          <span style="font-size: 0.8rem; color: #f2e394; display: block; margin-top: 6px;">Регистрация</span>
        </div>
      </div>
    </div>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">02. 🕹️ ЖИВОЙ ИНТЕРАКТИВНЫЙ НОДОВЫЙ СИМУЛЯТОР</h3>
    <p style="font-size: 0.98rem; line-height: 1.6; color: #e2e8e4; margin-bottom: 20px;">Попробуйте визуальный редактор прямо здесь! Перетаскивайте блоки мышкой, соединяйте выходы со входами и нажмите <strong>«Запустить симуляцию»</strong>, чтобы увидеть передачу импульса сигнала по нодам.</p>
    <div id="sh-node-canvas-workspace" class="sh-canvas-workspace">
      <svg id="sh-canvas-svg-layer" class="sh-canvas-svg-layer"></svg>
      <div class="sh-canvas-toolbar">
        <button id="sh-sim-btn" class="sh-btn-sim" type="button">▶ Запустить симуляцию</button>
        <button id="sh-reset-btn" class="sh-btn-reset" type="button">Сброс</button>
      </div>
    </div>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">03. 🏠 2.5D ИНТЕРАКТИВНАЯ КАРТА КВАРТИРЫ</h3>
    <p style="font-size: 0.98rem; line-height: 1.6; color: #e2e8e4; margin-bottom: 20px;">Нажимайте на комнаты на схеме ниже, чтобы просмотреть статус микроклимата, освещения и активных приборов.</p>
    <div id="sh-floorplan-app" class="sh-floorplan-container">
      <div class="sh-floorplan-svg-wrap">
        <svg viewBox="0 0 500 350" style="width: 100%; height: auto;">
          <g stroke="#f2e394" stroke-width="2" fill="none">
            <polygon class="sh-room-poly active" data-room="living-room" points="30,40 240,40 240,180 30,180" fill="rgba(16,185,129,0.2)" />
            <polygon class="sh-room-poly" data-room="kitchen" points="250,40 470,40 470,180 250,180" fill="rgba(242,227,148,0.05)" />
            <polygon class="sh-room-poly" data-room="bedroom" points="30,190 240,190 240,320 30,320" fill="rgba(242,227,148,0.05)" />
            <polygon class="sh-room-poly" data-room="bathroom" points="250,190 470,190 470,320 250,320" fill="rgba(242,227,148,0.05)" />
          </g>
          <text x="135" y="115" fill="#f2e394" font-size="14" font-weight="bold" text-anchor="middle">ГОСТИНАЯ</text>
          <text x="360" y="115" fill="#f2e394" font-size="14" font-weight="bold" text-anchor="middle">КУХНЯ</text>
          <text x="135" y="260" fill="#f2e394" font-size="14" font-weight="bold" text-anchor="middle">СПАЛЬНЯ</text>
          <text x="360" y="260" fill="#f2e394" font-size="14" font-weight="bold" text-anchor="middle">ВАННАЯ</text>
        </svg>
      </div>
      <div class="sh-room-info-card">
        <h4 id="sh-room-title" class="sh-title-md" style="color:#f2e394;">Гостиная (Зона А)</h4>
        <div style="font-size:1.8rem; font-weight:800; color:#10b981; margin:10px 0;" id="sh-room-temp">21.5°C</div>
        <p id="sh-room-status" style="font-size:0.9rem; color:#c8d3cc; line-height:1.5;">Освещение: 75% Warm • Климат: В норме</p>
      </div>
    </div>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">04. ⌚ 3D-СИМУЛЯТОР СМАРТ-ЧАСОВ (WEARABLE UI)</h3>
    <p style="font-size: 0.98rem; line-height: 1.6; color: #e2e8e4; margin-bottom: 20px;">Крутите безель часов или используйте кнопки навигации, чтобы просмотреть <strong>все 12 экранов</strong> интерфейса для смарт-часов.</p>
    <div id="sh-watch-simulator-app" class="sh-watch-wrapper">
      <div class="sh-watch-body-3d">
        <div id="sh-watch-bezel" class="sh-watch-bezel-ring"></div>
        <div class="sh-watch-screen-viewport">
          <img id="sh-watch-img" class="sh-watch-screen-img" src="/uploads/умный дом с нодовым редактором сценариев/мокапы/часы (1).png" alt="Экран часов">
        </div>
        <div class="sh-watch-crown-btn"></div>
      </div>
      <div class="sh-watch-controls-side">
        <div id="sh-watch-label" style="font-size: 1.1rem; color:#f2e394; line-height:1.5;">
          <strong>01. Главный экран</strong><br>
          <span style="color:#e2e8e4; font-size:0.85rem;">Текущее время, температура 21°C и статус замков</span>
        </div>
        <div style="display:flex; gap:10px;">
          <button id="sh-watch-prev" class="sh-btn-reset" type="button">◀ Пред.</button>
          <button id="sh-watch-next" class="sh-btn-sim" type="button">След. ▶</button>
        </div>
      </div>
    </div>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">05. 🧩 БИБЛИОТЕКА НОДОВЫХ КОМПОНЕНТОВ (18 ЭЛЕМЕНТОВ)</h3>
    <p style="font-size: 0.98rem; line-height: 1.6; color: #e2e8e4; margin-bottom: 20px;">Графическая система включает 18 оптимизированных элементов. Наводите курсор на карточки для просмотра в 3D.</p>
    <div id="sh-node-deck-app">
      <div style="display:flex; gap:10px; margin-bottom:20px; flex-wrap:wrap;">
        <button class="sh-deck-btn sh-btn-sim" data-filter="all" type="button">Все 18 элементов</button>
        <button class="sh-deck-btn sh-btn-reset" data-filter="trigger" type="button">Входные триггеры</button>
        <button class="sh-deck-btn sh-btn-reset" data-filter="logic" type="button">Логические операторы</button>
        <button class="sh-deck-btn sh-btn-reset" data-filter="actuator" type="button">Исполнители и таймеры</button>
      </div>
      <div class="sh-bento-grid">
        <div class="sh-bento-card" data-cat="trigger">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Group 1000012472.png" alt="Нода времени">
          <span class="sh-bento-label">Нода расписания и времени</span>
        </div>
        <div class="sh-bento-card" data-cat="trigger">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Frame 119.png" alt="Выключатель">
          <span class="sh-bento-label">Карточка выключателя</span>
        </div>
        <div class="sh-bento-card" data-cat="trigger">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Frame 126.png" alt="Сигналы">
          <span class="sh-bento-label">Панель входных сигналов</span>
        </div>
        <div class="sh-bento-card" data-cat="logic">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Frame 137.png" alt="Условие">
          <span class="sh-bento-label">Логический оператор проверки</span>
        </div>
        <div class="sh-bento-card" data-cat="logic">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant9.png" alt="ИЛИ">
          <span class="sh-bento-label">Логический вентиль ИЛИ</span>
        </div>
        <div class="sh-bento-card" data-cat="logic">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant5.png" alt="Пороги">
          <span class="sh-bento-label">Селектор пороговых значений</span>
        </div>
        <div class="sh-bento-card" data-cat="actuator">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Group 1000012473.png" alt="Лампы">
          <span class="sh-bento-label">Нода управления лампами</span>
        </div>
        <div class="sh-bento-card" data-cat="actuator">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Frame 138.png" alt="Таймер">
          <span class="sh-bento-label">Блок таймера и задержки</span>
        </div>
        <div class="sh-bento-card" data-cat="actuator">
          <img class="sh-bento-img" src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant6.png" alt="Реле">
          <span class="sh-bento-label">Силовое реле устройств</span>
        </div>
      </div>
    </div>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">06. 📱 ЭКРАНЫ ПРИЛОЖЕНИЯ И ТАЙМИНГ УСТРОЙСТВ</h3>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px;">
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/нодовый редактор.png" alt="Нодовый редактор" style="max-height: 400px; width: auto; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 1.05rem; margin-top: 12px;">Нодовый редактор сценарной логики</h4>
      </div>
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/окно мониторинга.png" alt="Окно мониторинга" style="max-height: 400px; width: auto; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 1.05rem; margin-top: 12px;">Мониторинг и энергопотребление</h4>
      </div>
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/окно настройки.png" alt="Настройка устройств" style="max-height: 400px; width: auto; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 1.05rem; margin-top: 12px;">Настройка параметров и систем</h4>
      </div>
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/список сценариев.png" alt="Быстрые сценарии" style="max-height: 400px; width: auto; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 1.05rem; margin-top: 12px;">Быстрые шаблоны сценариев</h4>
      </div>
    </div>
    <div style="background: rgba(14, 23, 18, 0.95); border-radius: 12px; padding: 20px; border: 1px solid rgba(242, 227, 148, 0.15);">
      <h4 style="color: #e8db7d; font-size: 1.05rem; font-weight: 700; margin-bottom: 15px; text-transform: uppercase;">Детализация управления конкретными устройствами</h4>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div style="text-align: center; background: #131f18; padding: 15px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);">
          <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран устройства (1).png" alt="Умная лампа" style="max-height: 340px; width: auto; object-fit: contain;">
          <span style="font-size: 0.85rem; color: #f2e394; display: block; margin-top: 8px;">Управление умной лампой</span>
        </div>
        <div style="text-align: center; background: #131f18; padding: 15px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);">
          <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран устройства (2).png" alt="Умный чайник" style="max-height: 340px; width: auto; object-fit: contain;">
          <span style="font-size: 0.85rem; color: #f2e394; display: block; margin-top: 8px;">Управление умным чайником</span>
        </div>
      </div>
    </div>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">07. 🏆 ИТОГОВЫЕ ВЫВОДЫ И ЗАЩИТА ПРОЕКТА</h3>
    <p style="font-size: 1.05rem; line-height: 1.7; color: #e2e8e4; margin-bottom: 15px;">Приложение успешно объединяет три ключевых слоя: первичный вход пользователя, основную панель управления квартирой и расширенные сценарии автоматизации. Дополнительный интерфейс часов закрывает быстрые бытовые действия без открытия телефона.</p>
    <p style="font-size: 1.05rem; line-height: 1.7; color: #e2e8e4;">За счёт единого визуального языка пользователь видит не набор отдельных экранов, а целостный цифровой продукт для настройки и эксплуатации умного дома.</p>
  </div>
</div>`
  },
  {
    type: 'text',
    value: `<div class="project-closing-section">
  <div class="closing-card" style="background: rgba(18, 31, 24, 0.8); border: 1px solid rgba(242, 227, 148, 0.3);">
    <span class="closing-badge" style="color: #f2e394; border-color: rgba(242, 227, 148, 0.4);">ФИНАЛ КЕЙСА</span>
    <h2 class="closing-title" style="color: #f2e394;">СПАСИБО ЗА ПРОСМОТР!</h2>
    <p class="closing-lead">Благодарю за внимание к проекту! Открыт для обсуждения сложных UX/UI систем, проектирования интерактивных сервисов и коммерческого сотрудничества.</p>
    <div class="closing-contacts-grid">
      <a href="https://t.me/Saske_2k18" target="_blank" class="closing-contact-item hoverable">
        <div class="contact-icon" style="color: #f2e394;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2L2 9.5l7 3 3 7 3.5-5.5L20 18l1.5-16z"/></svg>
        </div>
        <div class="contact-meta">
          <span class="contact-type">Telegram</span>
          <span class="contact-val">@Saske_2k18</span>
        </div>
      </a>
      <a href="mailto:shcherbinindaniil@gmail.com" class="closing-contact-item hoverable">
        <div class="contact-icon" style="color: #f2e394;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
        </div>
        <div class="contact-meta">
          <span class="contact-type">Email</span>
          <span class="contact-val">shcherbinindaniil@gmail.com</span>
        </div>
      </a>
      <a href="tel:+79029397362" class="closing-contact-item hoverable">
        <div class="contact-icon" style="color: #f2e394;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        </div>
        <div class="contact-meta">
          <span class="contact-type">Телефон</span>
          <span class="contact-val">+7 (902) 939-73-62</span>
        </div>
      </a>
      <div class="closing-contact-item">
        <div class="contact-icon" style="color: #f2e394;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
        <div class="contact-meta">
          <span class="contact-type">Локация</span>
          <span class="contact-val">Москва, м. Ботанический сад</span>
        </div>
      </div>
    </div>
  </div>
</div>`
  }
];

const shProject = projects.find(p => p.id === 'smart-home-interactive-system');
if (shProject) {
  shProject.description = 'Интерактивная экосистема умного дома с живым процессором нод, 2.5D картой квартиры, 3D симулятором смарт-часов и 18 компонентами UI-системы.';
  shProject.blocks = smartHomeBlocks;
}

fs.writeFileSync(projectsPath, JSON.stringify(projects, null, 2), 'utf8');
console.log('SUCCESSFULLY UPDATED PROJECTS JSON!');
