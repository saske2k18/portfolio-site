const fs = require('fs');

const projectsPath = 'd:/Portfolio_site — копия/database/projects.json';
const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

const shProject = projects.find(p => p.id === 'smart-home-interactive-system');
if (shProject) {
  // Replace block 2 (banner) and block 3 (horizontal metrics) with single combined layout
  const newCombinedBlock = {
    type: 'text',
    value: `<div class="sh-section-block" style="margin-bottom: 40px;">
  <div style="display: grid; grid-template-columns: 380px 1fr; gap: 35px; align-items: center;">
    
    <!-- Left Column: Vertical Metric Cards -->
    <div style="display: flex; flex-direction: column; gap: 16px;">
      <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25); background: rgba(14, 23, 18, 0.95); margin: 0;">
        <span class="metric-num" style="color: #f2e394;">3 Режима</span>
        <span class="metric-desc">Управление устройствами, Мониторинг и Настройка параметров</span>
      </div>
      <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25); background: rgba(14, 23, 18, 0.95); margin: 0;">
        <span class="metric-num" style="color: #f2e394;">No-Code / Low-Code</span>
        <span class="metric-desc">Визуальный нодовый редактор сценарной логики без программирования</span>
      </div>
      <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25); background: rgba(14, 23, 18, 0.95); margin: 0;">
        <span class="metric-num" style="color: #f2e394;">Wearable UI</span>
        <span class="metric-desc">Сокращённый мобильный интерфейс и удалённое управление с часов</span>
      </div>
      <div class="metric-card" style="border-color: rgba(242, 227, 148, 0.25); background: rgba(14, 23, 18, 0.95); margin: 0;">
        <span class="metric-num" style="color: #f2e394;">10 Пресетов</span>
        <span class="metric-desc">Готовые бытовые сценарии от «Доброе утро» до «Экономия энергии»</span>
      </div>
    </div>

    <!-- Right Column: Visualization Image Only (No Background Card/Box) -->
    <div style="text-align: center;">
      <img src="/uploads/умный дом с нодовым редактором сценариев/мокапы/все 3 основных экрана вместе.png" alt="Трёхуровневая экосистема умного дома" style="width: 100%; height: auto; max-height: 540px; object-fit: contain; border-radius: 20px; filter: drop-shadow(0 20px 40px rgba(0,0,0,0.7)); display: block;">
    </div>
  </div>
</div>`
  };

  // Replace block index 1 and remove block index 2
  shProject.blocks.splice(1, 2, newCombinedBlock);

  fs.writeFileSync(projectsPath, JSON.stringify(projects, null, 2), 'utf8');
  console.log('SUCCESSFULLY REPLACED HERO BLOCK WITH VERTICAL CARDS AND RAW ROUNDED IMAGE!');
}
