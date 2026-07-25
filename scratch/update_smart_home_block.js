const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../database/projects.json');
const projects = JSON.parse(fs.readFileSync(filePath, 'utf8'));
const shIndex = projects.findIndex(p => p.id === 'smart-home-interactive-system');

if (shIndex !== -1) {
  const sh = projects[shIndex];
  console.log('Current blocks count:', sh.blocks.length);

  const newBlockHtml = `<div class="sh-section-block" style="width: 100%; max-width: 100%; box-sizing: border-box;"><div class="sh-section05-split-wrapper sh-watch-split-wrapper" style="width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 35px;"><div class="sh-section05-text-col"><div class="sh-text-card"><h3 class="sh-title-lg" style="margin-bottom: 6px;">08. WEARABLE UI & СИМУЛЯТОР СМАРТ-ЧАСОВ</h3><p style="font-size: 1.05rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; margin: 0;">Микро-интерфейс носимых устройств для быстрого контроля на запястье</p></div><div class="sh-text-card"><h4 class="sh-title-md" style="font-size: 1.3rem; margin-bottom: 8px; color: #f2e394;">Компактный Wearable UI</h4><p style="font-size: 1.15rem; line-height: 1.65; color: #e2e8e4; margin: 0;">Специально адаптированный круглый микро-интерфейс для смарт-часов (44mm). Обеспечивает быстрый просмотр температуры, замков и запуск сценариев в 1 касание.</p></div><div class="sh-text-card"><h4 class="sh-title-md" style="font-size: 1.3rem; margin-bottom: 8px; color: #f2e394;">Интерактивный Безель</h4><p style="font-size: 1.15rem; line-height: 1.65; color: #e2e8e4; margin: 0;">Нажимайте на безель часов, кнопки навигации или любую миниатюру в сетке ниже для переключения 12 экранов Wearable UI: от кипячения чайника (40°C–100°C) до статуса замков.</p></div><div class="sh-text-card" style="border-left: 4px solid #f2e394; background: rgba(242, 227, 148, 0.08);"><strong style="color: #f2e394; display: block; font-size: 1.1rem; margin-bottom: 8px; font-family: 'Outfit', sans-serif; letter-spacing: 0.04em;">КЛЮЧЕВЫЕ ВОЗМОЖНОСТИ WEARABLE UI</strong><span style="font-size: 1.08rem; color: #ffffff; line-height: 1.7; display: block;">✦ 12 реальных экранов носимого интерфейса<br>✦ Увеличенный симулятор с поворотным безелем<br>✦ Интерактивная галерея всех 12 мокапов часов</span></div></div><div class="sh-section05-images-col sh-watch-images-col"><div id="sh-watch-simulator-app" class="sh-watch-simulator-container"><div class="sh-watch-frame-outer"><div class="sh-watch-frame-body"><div id="sh-watch-bezel" class="sh-watch-bezel-ring" title="Кликните для поворота безеля"></div><div id="sh-watch-screen-display" class="sh-watch-screen-viewport"></div></div></div><div class="sh-watch-controls-bar"><button id="sh-watch-prev" class="sh-btn-reset" type="button">◀ Пред. экран</button><span id="sh-watch-counter" class="sh-watch-counter-badge">Экран 1 / 12</span><button id="sh-watch-next" class="sh-btn-sim" type="button">След. экран ▶</button></div><div class="sh-watch-info-panel"><h5 id="sh-watch-title-text" class="sh-watch-info-title">01. Выбор целевой температуры нагрева (40°C–100°C)</h5><p id="sh-watch-desc-text" class="sh-watch-info-desc">Сегментное колесо калибровки целевого нагрева чайника от 0°C до 100°C с быстрыми метками 40°C, 60°C, 80°C и 100°C.</p></div></div></div></div><div class="sh-watch-gallery-section"><h4 class="sh-title-md" style="margin: 0 0 16px 0; color: #f2e394; font-size: 1.25rem;">ПОЛНАЯ СЕТКА ЭКРАНОВ WEARABLE UI</h4><div id="sh-watch-gallery-grid" class="sh-watch-gallery-grid"></div></div></div>`;

  sh.blocks[9] = { type: 'text', value: newBlockHtml };

  fs.writeFileSync(filePath, JSON.stringify(projects, null, 2), 'utf8');
  console.log('Successfully updated database/projects.json block 08 with un-nested bezel ring!');
} else {
  console.error('Project smart-home-interactive-system not found!');
}
