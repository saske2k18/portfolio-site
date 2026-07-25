const fs = require('fs');

const projectsPath = 'd:/Portfolio_site — копия/database/projects.json';
const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

const smartHomeBlocks = [
  // Block 1: Editorial Hero & Academic Metadata
  {
    type: 'text',
    value: `<div class="project-editorial-intro">
  <div class="intro-left">
    <span class="editorial-label" style="color: #f2e394;">МАГИСТЕРСКАЯ ДИССЕРТАЦИЯ • НИУ МИЭТ 2026 • ИНСТИТУТ ЦИФРОВОГО ДИЗАЙНА</span>
    <h3 class="editorial-main-title" style="color: #f2e394;">ИНТЕРАКТИВНАЯ СИСТЕМА ДЛЯ УПРАВЛЕНИЯ УМНЫМ ДОМОМ</h3>
    <p style="font-size: 0.9rem; color: #a3b8aa; margin-top: 10px;">
      <strong>Автор:</strong> Щербинин Даниил Андреевич<br>
      <strong>Направление:</strong> 54.04.01 «Дизайн» (Образовательная программа «Лаборатория дизайна»)<br>
      <strong>Руководитель:</strong> доц. Института ЦД Дубова А.А.
    </p>
  </div>
  <div class="intro-right">
    <p class="editorial-lead">Проект представляет собой комплексное мобильное приложение и носимый интерфейс (Wearable UI) с визуальным нодовым редактором сценариев автоматизации. Система позволяет создавать, редактировать, тестировать и сохранять сложные сценарии взаимодействия устройств без программирования.</p>
  </div>
</div>`
  },
  // Block 2: Hero Main Mockups Banner
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div style="background: rgba(14, 23, 18, 0.9); border-radius: 16px; border: 1px solid rgba(242, 227, 148, 0.25); padding: 25px; text-align: center;">
    <img src="/uploads/умный дом с нодовым редактором сценариев/мокапы/все 3 основных экрана вместе.png" alt="Главный мокап системы умный дом" style="width: 100%; max-height: 520px; object-fit: contain; border-radius: 12px; filter: drop-shadow(0 15px 30px rgba(0,0,0,0.6));">
    <span style="display: block; margin-top: 15px; font-size: 0.85rem; color: #f2e394; letter-spacing: 0.08em; text-transform: uppercase;">ТРЁХУРОВНЕВАЯ ЭКОСИСТЕМА: МОБИЛЬНЫЙ ИНТЕРФЕЙС, НОДОВЫЙ ПРОЦЕССОР И WEARABLE UI</span>
  </div>
</div>`
  },
  // Block 3: Key Metrics Grid
  {
    type: 'text',
    value: `<div class="metrics-editorial-grid">
  <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25);">
    <span class="metric-num" style="color: #f2e394;">3 Режима</span>
    <span class="metric-desc">Управление устройствами, Мониторинг и Настройка параметров</span>
  </div>
  <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25);">
    <span class="metric-num" style="color: #f2e394;">No-Code / Low-Code</span>
    <span class="metric-desc">Визуальный нодовый редактор сценарной логики без программирования</span>
  </div>
  <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25);">
    <span class="metric-num" style="color: #f2e394;">12 Экранов</span>
    <span class="metric-desc">Адаптивный сокращённый интерфейс для смарт-часов</span>
  </div>
  <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25);">
    <span class="metric-num" style="color: #f2e394;">10 Пресетов</span>
    <span class="metric-desc">Готовые бытовые сценарии от «Доброе утро» до «Экономия энергии»</span>
  </div>
</div>`
  },
  // Block 4: 01. Актуальность темы и цель проекта
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">01. АКТУАЛЬНОСТЬ ТЕМЫ И ЦЕЛЬ ПРОЕКТА</h3>
    <p style="font-size: 0.9rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 15px;">Проблема прозрачной настройки умного дома до покупки квартиры</p>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; align-items: start;">
      <div>
        <h4 class="sh-title-md">Актуальность темы</h4>
        <p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 15px;">Современный умный дом включает множество устройств: освещение, климат, розетки, датчики, бытовую технику и системы безопасности. Однако по мере роста количества устройств пользователю становится сложнее настраивать их совместную работу. Большинство приложений предлагают готовые сценарии или простые правила, но сложная логика часто скрыта в технических настройках, текстовых скриптах или разрозненных интерфейсах.</p>
        <p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 20px;">Проблема заключается в том, что пользователь понимает бытовую задачу — например, <em>«если я вернулся домой и температура ниже 20°C, включить отопление и тёплый пол»</em>, — но не всегда может удобно перевести её в формальную последовательность условий и действий. Поэтому актуальной становится разработка визуального инструмента, который позволяет собирать сценарии автоматизации в наглядной нодовой структуре.</p>
        
        <div style="background: rgba(242, 227, 148, 0.08); border-left: 4px solid #f2e394; padding: 16px 20px; border-radius: 0 12px 12px 0;">
          <strong style="color: #f2e394; display: block; font-size: 1rem; margin-bottom: 6px; font-family: 'Outfit', sans-serif;">ЦЕЛЬ ПРОЕКТА</strong>
          <span style="font-size: 0.95rem; color: #ffffff; line-height: 1.6;">Разработка мобильного приложения для управления умным домом с нодовым редактором сценариев автоматизации, позволяющим пользователю наглядно создавать, редактировать, тестировать и сохранять сложные сценарии взаимодействия устройств без программирования.</span>
        </div>
      </div>
      
      <div style="background: #0e1712; border-radius: 14px; padding: 20px; border: 1px solid rgba(242, 227, 148, 0.2); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/мокапы/нодовый редактор + сценарии.png" alt="План квартиры и этап управления" style="width: 100%; max-height: 440px; object-fit: contain; border-radius: 10px;">
        <span style="display: block; margin-top: 12px; font-size: 0.82rem; color: #f2e394;">ЭТАПЫ: «ПЛАН КВАРТИРЫ» (ПОКУПКА) ➔ «УПРАВЛЕНИЕ» (ЭКСПЛУАТАЦИЯ)</span>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 5: 02. Ключевые задачи проекта
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">02. КЛЮЧЕВЫЕ ЗАДАЧИ ПРОЕКТА</h3>
    <p style="font-size: 0.9rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px;">От анализа рынка до прототипа и проверки удобства</p>
    
    <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 15px;">
      <div style="background: rgba(14, 23, 18, 0.9); border: 1px solid rgba(242, 227, 148, 0.2); border-radius: 12px; padding: 18px; display: flex; flex-direction: column; gap: 10px;">
        <span style="font-size: 1.6rem; font-weight: 900; color: #f2e394; font-family: 'Outfit', sans-serif;">01</span>
        <h4 style="font-size: 0.95rem; color: #ffffff; font-weight: 700; margin: 0;">Анализ решений</h4>
        <p style="font-size: 0.85rem; color: #c8d3cc; line-height: 1.4; margin: 0;">Проанализировать существующие решения в области управления умным домом, сценарной автоматизации и визуальных low-code редакторов.</p>
      </div>
      <div style="background: rgba(14, 23, 18, 0.9); border: 1px solid rgba(242, 227, 148, 0.2); border-radius: 12px; padding: 18px; display: flex; flex-direction: column; gap: 10px;">
        <span style="font-size: 1.6rem; font-weight: 900; color: #f2e394; font-family: 'Outfit', sans-serif;">02</span>
        <h4 style="font-size: 0.95rem; color: #ffffff; font-weight: 700; margin: 0;">Требования к UI</h4>
        <p style="font-size: 0.85rem; color: #c8d3cc; line-height: 1.4; margin: 0;">Сформировать требования к мобильному интерфейсу, позволяющему создавать сценарии без программирования на основе условий, действий и подключённых устройств.</p>
      </div>
      <div style="background: rgba(14, 23, 18, 0.9); border: 1px solid rgba(242, 227, 148, 0.2); border-radius: 12px; padding: 18px; display: flex; flex-direction: column; gap: 10px;">
        <span style="font-size: 1.6rem; font-weight: 900; color: #f2e394; font-family: 'Outfit', sans-serif;">03</span>
        <h4 style="font-size: 0.95rem; color: #ffffff; font-weight: 700; margin: 0;">Структура приложения</h4>
        <p style="font-size: 0.85rem; color: #c8d3cc; line-height: 1.4; margin: 0;">Разработать структуру приложения с разделением на основные режимы: управление устройствами, мониторинг, настройка параметров и редактор сценариев.</p>
      </div>
      <div style="background: rgba(14, 23, 18, 0.9); border: 1px solid rgba(242, 227, 148, 0.2); border-radius: 12px; padding: 18px; display: flex; flex-direction: column; gap: 10px;">
        <span style="font-size: 1.6rem; font-weight: 900; color: #f2e394; font-family: 'Outfit', sans-serif;">04</span>
        <h4 style="font-size: 0.95rem; color: #ffffff; font-weight: 700; margin: 0;">Нодовый редактор</h4>
        <p style="font-size: 0.85rem; color: #c8d3cc; line-height: 1.4; margin: 0;">Спроектировать нодовый редактор, в котором пользователь может визуально собирать сценарии из блоков: событие, условие, устройство, действие, параметр и результат.</p>
      </div>
      <div style="background: rgba(14, 23, 18, 0.9); border: 1px solid rgba(242, 227, 148, 0.2); border-radius: 12px; padding: 18px; display: flex; flex-direction: column; gap: 10px;">
        <span style="font-size: 1.6rem; font-weight: 900; color: #f2e394; font-family: 'Outfit', sans-serif;">05</span>
        <h4 style="font-size: 0.95rem; color: #ffffff; font-weight: 700; margin: 0;">Прототипирование</h4>
        <p style="font-size: 0.85rem; color: #c8d3cc; line-height: 1.4; margin: 0;">Реализовать прототип интерфейса, включающий главную панель умного дома, экраны управления устройствами, список сценариев и экран сценарной логики.</p>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 6: 03. Анализ существующих решений и пробелы
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">03. АНАЛИЗ СУЩЕСТВУЮЩИХ РЕШЕНИЙ И ИХ ПРОБЕЛЫ</h3>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 25px; margin-bottom: 25px;">
      <div style="background: rgba(14, 23, 18, 0.9); padding: 20px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);">
        <h4 style="color: #f2e394; font-size: 1.05rem; font-weight: 700; margin-bottom: 12px; font-family: 'Outfit', sans-serif;">СРАВНЕНИЕ АНАЛОГОВ</h4>
        <div style="display: flex; flex-direction: column; gap: 12px; font-size: 0.92rem;">
          <div>
            <strong style="color: #ffffff; display: block; margin-bottom: 2px;">1. Приложения для управления (Apple Home, Google Home, Yandex):</strong>
            <span style="color: #c8d3cc; line-height: 1.45; display: block;">Преимущество — доступность и привычный мобильный формат. Ограничение — сложная логика часто сведена к линейным правилам, а пользователь не всегда видит полную структуру сценария.</span>
          </div>
          <div>
            <strong style="color: #ffffff; display: block; margin-bottom: 2px;">2. No-code сервисы (IFTTT и аналоги):</strong>
            <span style="color: #c8d3cc; line-height: 1.45; display: block;">Используют модель «если событие ➔ действие». Удобно для простых связок, но при усложнении сценариев трудно отслеживать несколько условий, параллельные действия и исключения.</span>
          </div>
          <div>
            <strong style="color: #ffffff; display: block; margin-bottom: 2px;">3. Low-code и нодовые редакторы (Node-RED, Home Assistant):</strong>
            <span style="color: #c8d3cc; line-height: 1.45; display: block;">Дают гибкие возможности с потоками данных, но рассчитаны на технических специалистов. Требуется более простой и визуально понятный мобильный интерфейс.</span>
          </div>
        </div>
      </div>
      
      <div style="background: rgba(14, 23, 18, 0.9); padding: 20px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);">
        <h4 style="color: #f2e394; font-size: 1.05rem; font-weight: 700; margin-bottom: 12px; font-family: 'Outfit', sans-serif;">КЛЮЧЕВЫЕ ПРОБЕЛЫ СУЩЕСТВУЮЩИХ СИСТЕМ</h4>
        <ul style="padding-left: 18px; margin: 0; color: #e2e8e4; font-size: 0.92rem; line-height: 1.6;">
          <li style="margin-bottom: 8px;">Большинство приложений хорошо решают задачу ручного управления устройствами, но хуже показывают сложную логику автоматизации.</li>
          <li style="margin-bottom: 8px;">Готовые сценарии удобны для типовых ситуаций, однако не всегда позволяют точно настроить поведение системы под реальные привычки пользователя.</li>
          <li style="margin-bottom: 8px;">Текстовые и скриптовые редакторы дают гибкость, но требуют технических знаний и плохо подходят для массового пользователя.</li>
          <li style="margin-bottom: 8px;">При большом количестве устройств пользователь теряет понимание, какие условия запускают сценарий, какие действия выполняются и в какой последовательности.</li>
          <li>Отсутствует наглядная визуальная среда, где сценарий можно собрать, проверить, изменить и сохранить как понятную схему.</li>
        </ul>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 7: 04. Визуальный язык интерфейса & Все 18 компонентов
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">04. ВИЗУАЛЬНЫЙ ЯЗЫК И ОСНОВНЫЕ КОМПОНЕНТЫ ИНТЕРФЕЙСА</h3>
    <p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 20px;">
      Графическая система строится на спокойной домашней атмосфере: тёмно-зелёные панели создают ощущение технологичности, телесный/палевый цвет выделяет активные состояния, а фиолетовый используется для ключевых управляющих действий. Визуализации показывают интерфейс как часть предметной среды.
    </p>

    <h4 class="sh-title-md" style="margin-bottom: 15px;">Полная дизайн-система элементов (Все 18 компонентов):</h4>
    
    <div id="sh-node-deck-app">
      <div style="display:flex; gap:10px; margin-bottom:20px; flex-wrap:wrap;">
        <button class="sh-deck-btn sh-btn-sim" data-filter="all" type="button">Все 18 элементов</button>
        <button class="sh-deck-btn sh-btn-reset" data-filter="triggers" type="button">Входные триггеры и кнопки</button>
        <button class="sh-deck-btn sh-btn-reset" data-filter="gates" type="button">Логические операторы и условия</button>
        <button class="sh-deck-btn sh-btn-reset" data-filter="widgets" type="button">Виджеты устройств и таймеры</button>
      </div>
      
      <div class="sh-component-grid-18">
        <div class="sh-comp-card" data-cat="triggers">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Group 1000012472.png" alt="Нода расписания"></div>
          <span class="sh-comp-title">Нода расписания и времени</span>
        </div>
        <div class="sh-comp-card" data-cat="triggers">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Frame 119.png" alt="Карточка выключателя"></div>
          <span class="sh-comp-title">Карточка привязки выключателя</span>
        </div>
        <div class="sh-comp-card" data-cat="triggers">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Frame 126.png" alt="Панель входных сигналов"></div>
          <span class="sh-comp-title">Панель входных сигналов</span>
        </div>
        <div class="sh-comp-card" data-cat="triggers">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Frame 32.png" alt="Индикатор сенсора"></div>
          <span class="sh-comp-title">Индикатор типа сенсора</span>
        </div>
        <div class="sh-comp-card" data-cat="triggers">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/sdfv.png" alt="Панель добавления"></div>
          <span class="sh-comp-title">Панель добавления элементов</span>
        </div>
        <div class="sh-comp-card" data-cat="triggers">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/sdfvsdfvsdfv.png" alt="Виджет быстрого отклика"></div>
          <span class="sh-comp-title">Виджет быстрого отклика</span>
        </div>
        <div class="sh-comp-card" data-cat="gates">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Frame 137.png" alt="Оператор условий"></div>
          <span class="sh-comp-title">Логический оператор проверки</span>
        </div>
        <div class="sh-comp-card" data-cat="gates">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant9.png" alt="Вентиль ИЛИ"></div>
          <span class="sh-comp-title">Логический вентиль ИЛИ</span>
        </div>
        <div class="sh-comp-card" data-cat="gates">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant5.png" alt="Селектор порогов"></div>
          <span class="sh-comp-title">Селектор пороговых значений</span>
        </div>
        <div class="sh-comp-card" data-cat="gates">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant3.png" alt="Порт межнодовой связи"></div>
          <span class="sh-comp-title">Порт межнодовой связи</span>
        </div>
        <div class="sh-comp-card" data-cat="gates">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Default.png" alt="Состояние покоя"></div>
          <span class="sh-comp-title">Состояние ноды: В покое</span>
        </div>
        <div class="sh-comp-card" data-cat="gates">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/vbwergbwergb.png" alt="Маркер условия"></div>
          <span class="sh-comp-title">Служебный маркер условия</span>
        </div>
        <div class="sh-comp-card" data-cat="widgets">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Group 1000012473.png" alt="Управление лампами"></div>
          <span class="sh-comp-title">Нода управления лампами</span>
        </div>
        <div class="sh-comp-card" data-cat="widgets">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Frame 138.png" alt="Блок таймера"></div>
          <span class="sh-comp-title">Блок таймера и задержки</span>
        </div>
        <div class="sh-comp-card" data-cat="widgets">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant6.png" alt="Силовое реле"></div>
          <span class="sh-comp-title">Силовое реле устройств</span>
        </div>
        <div class="sh-comp-card" data-cat="widgets">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant2.png" alt="Индикатор импульса"></div>
          <span class="sh-comp-title">Индикатор активного импульса</span>
        </div>
        <div class="sh-comp-card" data-cat="widgets">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant4.png" alt="Виджет питания"></div>
          <span class="sh-comp-title">Виджет автономного питания</span>
        </div>
        <div class="sh-comp-card" data-cat="widgets">
          <div class="sh-comp-img-wrap"><img src="/uploads/умный дом с нодовым редактором сценариев/компоненты интерфейса/Property 1=Variant10.png" alt="Статус выполнения"></div>
          <span class="sh-comp-title">Плашка статуса выполнения</span>
        </div>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 8: 05. Группа экранов: Вход и регистрация
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">05. ГРУППА ЭКРАНОВ: ВХОД И РЕГИСТРАЦИЯ</h3>
    <p style="font-size: 0.9rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 15px;">Стартовый сценарий для владельца или нового пользователя</p>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; align-items: center;">
      <div>
        <h4 class="sh-title-md">Что показано</h4>
        <p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 15px;">Два состояния стартового интерфейса: вход в существующий аккаунт и регистрация нового пользователя. Экран сохраняет общий визуальный код проекта и сразу связывает сервис с образом жилого пространства.</p>
        
        <h4 class="sh-title-md" style="margin-top: 20px;">Зачем это нужно</h4>
        <p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4;">Авторизация отделяет персональные настройки, сценарии и устройства конкретной квартиры. Пользователь получает понятную точку входа перед переходом к управлению или настройке системы.</p>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; background: #0e1712; border-radius: 14px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15);">
        <div style="text-align: center;">
          <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран входа (1).png" alt="Вход в аккаунт" style="width: 100%; max-height: 420px; object-fit: contain; border-radius: 8px;">
          <span style="font-size: 0.8rem; color: #f2e394; display: block; margin-top: 8px;">Вход в аккаунт</span>
        </div>
        <div style="text-align: center;">
          <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран входа (2).png" alt="Регистрация" style="width: 100%; max-height: 420px; object-fit: contain; border-radius: 8px;">
          <span style="font-size: 0.8rem; color: #f2e394; display: block; margin-top: 8px;">Регистрация</span>
        </div>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 9: 06. Главная панель и управление устройствами
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">06. ГЛАВНАЯ ПАНЕЛЬ И УПРАВЛЕНИЕ УСТРОЙСТВАМИ</h3>
    <p style="font-size: 0.9rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px;">Единый центр управления, настройки и мониторинга</p>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 25px; margin-bottom: 30px;">
      <div>
        <h4 class="sh-title-md">Главная панель умного дома</h4>
        <p style="font-size: 0.95rem; line-height: 1.6; color: #e2e8e4; margin-bottom: 12px;">Главный экран представлен в трёх режимах: <strong>управление устройствами</strong>, <strong>настройка параметров</strong> и <strong>мониторинг энергопотребления</strong>. Верхний блок сохраняет логику выбора по системам и зонам, а нижняя часть адаптируется под задачу пользователя.</p>
        <p style="font-size: 0.95rem; line-height: 1.6; color: #e2e8e4;">Такая структура уменьшает фрагментацию: пользователь не переключается между несколькими приложениями, а получает быстрый доступ к устройствам, статистике и настройкам из одного интерфейса.</p>
      </div>
      <div>
        <h4 class="sh-title-md">Управление устройствами (Лампа & Чайник)</h4>
        <p style="font-size: 0.95rem; line-height: 1.6; color: #e2e8e4;">Экран устройства раскрывает управление: включение и выключение, яркость лампы, температура чайника, расписание и режим поддержания параметров. Визуальный образ устройства помогает быстрее понять его текущее состояние.</p>
      </div>
    </div>

    <!-- Screen Mockups Matrix -->
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 25px;">
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран управления.png" alt="Экран управления" style="max-height: 420px; width: 100%; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 0.95rem; margin-top: 10px;">01. Режим Управления</h4>
      </div>
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/окно настройки.png" alt="Окно настройки" style="max-height: 420px; width: 100%; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 0.95rem; margin-top: 10px;">02. Настройка Параметров</h4>
      </div>
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/окно мониторинга.png" alt="Окно мониторинга" style="max-height: 420px; width: 100%; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 0.95rem; margin-top: 10px;">03. Мониторинг Энергии</h4>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран устройства (1).png" alt="Управление Лампой" style="max-height: 380px; width: 100%; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 0.95rem; margin-top: 10px;">Управление Умной Лампой (Яркость 800 лм & График)</h4>
      </div>
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран устройства (2).png" alt="Управление Чайником" style="max-height: 380px; width: 100%; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 0.95rem; margin-top: 10px;">Управление Умным Чайником (Поддержание 60°C & Пороговый уровень)</h4>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 10: 07. Сценарии автоматизации & Живой Интерактивный Нодовый Симулятор
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">07. СЦЕНАРИИ АВТОМАТИЗАЦИИ И НОДОВЫЙ РЕДАКТОР</h3>
    <p style="font-size: 0.9rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px;">Готовые шаблоны и графическая сборка сценарной логики</p>
    
    <div style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 20px;">
      <p style="margin-bottom: 12px;">Раздел сценариев предназначен для настройки сложных действий умного дома без программирования. Пользователь может выбрать готовый сценарий или создать собственную цепочку условий, действий и подключённых устройств.</p>
      <p style="margin-bottom: 12px;">В приложения предусмотрены типовые сценарии: <strong>«Доброе утро», «Спокойной ночи», «Я вернулся», «Вечерний фильм», «Ночное освещение», «Проветривание», «Детский режим», «Экономия энергии», «Романтический ужин» и «Тёплый пол»</strong>. Такой набор закрывает основные бытовые ситуации и помогает быстро настроить поведение квартиры под привычки владельца.</p>
      <p>Отдельный экран редактора позволяет собирать сценарий в виде нодовой схемы. Пользователь задаёт условие, например голосовую команду, время, температуру или состояние устройства, после чего связывает его с нужным действием: включением отопления, запуском тёплого пола, изменением освещения или отключением оборудования.</p>
    </div>

    <!-- Screen Mockups for Scenarios -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/список сценариев.png" alt="Список сценариев" style="max-height: 420px; width: 100%; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 0.95rem; margin-top: 10px;">10 Готовых шаблонов сценариев</h4>
      </div>
      <div style="background: #0e1712; border-radius: 12px; padding: 15px; border: 1px solid rgba(242, 227, 148, 0.15); text-align: center;">
        <img src="/uploads/умный дом с нодовым редактором сценариев/экраны/нодовый редактор.png" alt="Нодовый редактор в приложении" style="max-height: 420px; width: 100%; object-fit: contain; border-radius: 8px;">
        <h4 style="color: #e8db7d; font-size: 0.95rem; margin-top: 10px;">Схема связей нодового редактора в UI</h4>
      </div>
    </div>

    <!-- Interactive Live Node Simulator Canvas -->
    <div style="background: rgba(14, 23, 18, 0.95); border: 1px solid rgba(242, 227, 148, 0.3); border-radius: 16px; padding: 25px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; flex-wrap: wrap; gap: 10px;">
        <div>
          <h4 class="sh-title-md" style="margin: 0; color: #f2e394;">🕹️ ЖИВОЙ ИНТЕРАКТИВНЫЙ НОДОВЫЙ СИМУЛЯТОР СЦЕНАРИЯ</h4>
          <span style="font-size: 0.85rem; color: #c8d3cc;">Точное воспроизведение графа сценария «Я вернулся» из презентации диплома</span>
        </div>
        <div style="display: flex; gap: 10px;">
          <button id="sh-sim-btn" class="sh-btn-sim" type="button">▶ ТЕСТИРОВАТЬ СЦЕНАРИЙ</button>
          <button id="sh-reset-btn" class="sh-btn-reset" type="button">СОХРАНИТЬ</button>
        </div>
      </div>

      <div id="sh-canvas-workspace" class="sh-canvas-workspace" style="height: 520px;">
        <svg id="sh-canvas-svg-layer" class="sh-canvas-svg-layer"></svg>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 11: 08. Строительный план квартиры с устройствами
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">08. 🏠 СТРОИТЕЛЬНЫЙ ПЛАН КВАРТИРЫ И РАЗМЕЩЕНИЕ УСТРОЙСТВ</h3>
    <p style="font-size: 0.98rem; line-height: 1.6; color: #e2e8e4; margin-bottom: 20px;">
      Интерактивный архитектурный чертёж планировки квартиры. Кликните по интерактивным иконкам устройств на плане, чтобы просмотреть состояние датчиков, климат-контроля и умных замков в реальном времени.
    </p>

    <div id="sh-floorplan-app" class="sh-floorplan-container">
      <div class="sh-floorplan-svg-wrap" style="padding: 10px;">
        <svg viewBox="0 0 700 450" style="width: 100%; height: auto; background: #070b08; border-radius: 12px;">
          <!-- Architectural Apartment Layout Drawing -->
          <g stroke="rgba(242, 227, 148, 0.4)" stroke-width="2.5" fill="none">
            <!-- Exterior Walls -->
            <rect x="20" y="20" width="660" height="410" stroke="#f2e394" stroke-width="4" />
            <!-- Inner Room Partition Walls -->
            <line x1="280" y1="20" x2="280" y2="430" stroke="#f2e394" stroke-width="3" />
            <line x1="280" y1="230" x2="680" y2="230" stroke="#f2e394" stroke-width="3" />
            <line x1="20" y1="250" x2="280" y2="250" stroke="#f2e394" stroke-width="3" />
            <line x1="480" y1="230" x2="480" y2="430" stroke="#f2e394" stroke-width="3" />
          </g>

          <!-- Room Labels -->
          <text x="150" y="130" fill="rgba(242,227,148,0.5)" font-size="16" font-weight="800" letter-spacing="2" text-anchor="middle">ГОСТИНАЯ (ЗОНА 1)</text>
          <text x="480" y="130" fill="rgba(242,227,148,0.5)" font-size="16" font-weight="800" letter-spacing="2" text-anchor="middle">КУХНЯ-СТОЛОВАЯ</text>
          <text x="150" y="340" fill="rgba(242,227,148,0.5)" font-size="16" font-weight="800" letter-spacing="2" text-anchor="middle">СПАЛЬНЯ</text>
          <text x="380" y="340" fill="rgba(242,227,148,0.5)" font-size="16" font-weight="800" letter-spacing="2" text-anchor="middle">ПРИХОЖАЯ</text>
          <text x="580" y="340" fill="rgba(242,227,148,0.5)" font-size="16" font-weight="800" letter-spacing="2" text-anchor="middle">ВАННАЯ</text>

          <!-- Interactive Device Hotspots Pins on Floorplan -->
          <g class="sh-device-pin" data-device="lock" transform="translate(380, 410)" style="cursor:pointer;">
            <circle r="18" fill="#131f18" stroke="#f2e394" stroke-width="2" />
            <text text-anchor="middle" dy="5" fill="#f2e394" font-size="14">🔒</text>
          </g>
          
          <g class="sh-device-pin" data-device="camera" transform="translate(380, 250)" style="cursor:pointer;">
            <circle r="18" fill="#131f18" stroke="#f2e394" stroke-width="2" />
            <text text-anchor="middle" dy="5" fill="#f2e394" font-size="14">📷</text>
          </g>

          <g class="sh-device-pin" data-device="thermostat" transform="translate(150, 190)" style="cursor:pointer;">
            <circle r="18" fill="#131f18" stroke="#10b981" stroke-width="2" />
            <text text-anchor="middle" dy="5" fill="#10b981" font-size="14">🌡️</text>
          </g>

          <g class="sh-device-pin" data-device="lamps" transform="translate(150, 80)" style="cursor:pointer;">
            <circle r="18" fill="#131f18" stroke="#f2e394" stroke-width="2" />
            <text text-anchor="middle" dy="5" fill="#f2e394" font-size="14">💡</text>
          </g>

          <g class="sh-device-pin" data-device="kettle" transform="translate(560, 110)" style="cursor:pointer;">
            <circle r="18" fill="#131f18" stroke="#f2e394" stroke-width="2" />
            <text text-anchor="middle" dy="5" fill="#f2e394" font-size="14">🫖</text>
          </g>
        </svg>
      </div>

      <div class="sh-room-info-card">
        <h4 id="sh-room-title" class="sh-title-md" style="color:#f2e394; margin-bottom: 8px;">Термостат (Гостиная)</h4>
        <div style="font-size:2.2rem; font-weight:800; color:#10b981; margin:8px 0;" id="sh-room-temp">22.0°C</div>
        <p id="sh-room-status" style="font-size:0.92rem; color:#c8d3cc; line-height:1.5;">Статус: Отопление включено • Целевая: 22°C • Режим: Автоматический</p>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 12: 09. Wearable UI — Удалённое управление с часов (Все 12 экранов)
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">09. WEARABLE UI — УДАЛЁННОЕ УПРАВЛЕНИЕ С ЧАСОВ</h3>
    <p style="font-size: 0.9rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 15px;">Сокращённый интерфейс для быстрых действий</p>
    
    <p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 25px;">
      Версия для часов выводит только критичные параметры: уровень воды, текущую или заданную температуру и состояние нагрева. Это не замена мобильному приложению, а быстрый удалённый пульт для повседневных действий.
    </p>

    <!-- Smartwatch Gallery Showcase (12 Screens on Wrist / Stand) -->
    <div id="sh-watch-simulator-app" class="sh-watch-wrapper" style="background: rgba(14, 23, 18, 0.95); border: 1px solid rgba(242, 227, 148, 0.2); border-radius: 16px; padding: 30px;">
      <div style="display: grid; grid-template-columns: 320px 1fr; gap: 30px; align-items: center; width: 100%;">
        
        <!-- Interactive Watch Display Frame -->
        <div style="text-align: center;">
          <div class="sh-watch-body-3d" style="width: 260px; height: 260px; margin: 0 auto;">
            <div id="sh-watch-bezel" class="sh-watch-bezel-ring"></div>
            <div class="sh-watch-screen-viewport" style="width: 220px; height: 220px;">
              <img id="sh-watch-img" class="sh-watch-screen-img" src="/uploads/умный дом с нодовым редактором сценариев/мокапы/часы (1).png" alt="Экран часов">
            </div>
            <div class="sh-watch-crown-btn"></div>
          </div>
          <div style="margin-top: 15px; display: flex; justify-content: center; gap: 10px;">
            <button id="sh-watch-prev" class="sh-btn-reset" type="button">◀ Пред.</button>
            <button id="sh-watch-next" class="sh-btn-sim" type="button">След. ▶</button>
          </div>
        </div>

        <!-- Smartwatch Screen Context & Details -->
        <div>
          <h4 id="sh-watch-title-text" class="sh-title-md" style="font-size: 1.3rem; color: #f2e394;">01. Контроль уровня воды в чайнике (35%)</h4>
          <p id="sh-watch-desc-text" style="font-size: 1rem; color: #e2e8e4; line-height: 1.6; margin-top: 10px;">
            Экран выводит индикатор остатка воды (35%) и текущую температуру воды 21°C с круговой шкалой быстрого запуска поддержания температуры.
          </p>
          <div style="background: rgba(242, 227, 148, 0.08); border-left: 3px solid #f2e394; padding: 12px; border-radius: 0 8px 8px 0; margin-top: 15px;">
            <span style="font-size: 0.85rem; color: #f2e394; display: block; font-weight: 700;">ФУНКЦИЯ ЧАСОВ</span>
            <span style="font-size: 0.88rem; color: #c8d3cc;">Быстрое переключение по безелю без необходимости открывать телефон.</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`
  },
  // Block 13: 10. Итоговая логика прототипа & Финал
  {
    type: 'text',
    value: `<div class="sh-section-block">
  <div class="sh-panel">
    <h3 class="sh-title-lg">10. ИТОГОВАЯ ЛОГИКА ПРОТОТИПА</h3>
    <p style="font-size: 0.9rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px;">Одна система — несколько уровней взаимодействия</p>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; align-items: center; margin-bottom: 30px;">
      <div>
        <p style="font-size: 1.05rem; line-height: 1.7; color: #e2e8e4; margin-bottom: 15px;">Приложение объединяет три ключевых слоя: <strong>первичный вход пользователя</strong>, <strong>основную панель управления квартирой</strong> и <strong>расширенные сценарии автоматизации</strong>. Дополнительный интерфейс часов закрывает быстрые бытовые действия без открытия телефона.</p>
        <p style="font-size: 1.05rem; line-height: 1.7; color: #e2e8e4;">За счёт единого визуального языка пользователь видит не набор отдельных экранов, а целостный цифровой продукт для настройки и эксплуатации умного дома.</p>
      </div>
      <div style="text-align: center; background: #0e1712; padding: 20px; border-radius: 14px; border: 1px solid rgba(242, 227, 148, 0.2);">
        <img src="/uploads/умный дом с нодовым редактором сценариев/мокапы/все 3 основных экрана вместе.png" alt="Три уровня взаимодействия" style="width: 100%; max-height: 320px; object-fit: contain;">
      </div>
    </div>

    <!-- Final Defense Contact Card -->
    <div class="project-closing-section">
      <div class="closing-card" style="background: rgba(18, 31, 24, 0.85); border: 1px solid rgba(242, 227, 148, 0.3);">
        <span class="closing-badge" style="color: #f2e394; border-color: rgba(242, 227, 148, 0.4);">ФИНАЛ КЕЙСА</span>
        <h2 class="closing-title" style="color: #f2e394;">СПАСИБО ЗА ПРОСМОТР!</h2>
        <p class="closing-lead">Магистерская диссертация защищена на высший бал в НИУ МИЭТ (Институт цифрового дизайна, 2026 г.). Открыт для сотрудничества!</p>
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
              <span class="contact-val">Москва, МИЭТ / м. Ботанический сад</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`
  }
];

const shProject = projects.find(p => p.id === 'smart-home-interactive-system');
if (shProject) {
  shProject.title = 'Интерактивная система для управления умным домом';
  shProject.description = 'Магистерская диссертация (МИЭТ 2026). Мобильное приложение, визуальный нодовый редактор сценарной логики без кода и удаленный интерфейс смарт-часов (Wearable UI).';
  shProject.client = 'Магистерская диссертация, МИЭТ';
  shProject.date = '2026-06';
  shProject.blocks = smartHomeBlocks;
}

fs.writeFileSync(projectsPath, JSON.stringify(projects, null, 2), 'utf8');
console.log('SUCCESSFULLY REBUILT SMART HOME CASE STUDY IN PROJECTS JSON!');
