const fs = require('fs');

const projectsPath = 'd:/Portfolio_site — копия/database/projects.json';
const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

const shProject = projects.find(p => p.id === 'smart-home-interactive-system');
if (shProject) {
  const updatedHeroBlock = {
    type: 'text',
    value: `<div class="sh-hero-split-wrapper">
  
  <!-- Left Column: 4 Vertical Metric Cards -->
  <div class="sh-hero-metrics-col">
    <div class="metric-card">
      <span class="metric-num" style="color: #f2e394;">3 Режима</span>
      <span class="metric-desc">Управление устройствами, Мониторинг и Настройка параметров</span>
    </div>
    <div class="metric-card">
      <span class="metric-num" style="color: #f2e394;">No-Code / Low-Code</span>
      <span class="metric-desc">Визуальный нодовый редактор сценарной логики без программирования</span>
    </div>
    <div class="metric-card">
      <span class="metric-num" style="color: #f2e394;">Wearable UI</span>
      <span class="metric-desc">Сокращённый мобильный интерфейс и удалённое управление с часов</span>
    </div>
    <div class="metric-card">
      <span class="metric-num" style="color: #f2e394;">10 Пресетов</span>
      <span class="metric-desc">Готовые бытовые сценарии от «Доброе утро» до «Экономия энергии»</span>
    </div>
  </div>

  <!-- Right Column: 2 Side-by-Side Clean Mockup Images (No Outer Box Panel) -->
  <div class="sh-hero-images-col">
    <img class="sh-hero-img-raw" src="/uploads/умный дом с нодовым редактором сценариев/мокапы/все 3 основных экрана вместе.png" alt="Три основных экрана системы">
    <img class="sh-hero-img-raw" src="/uploads/умный дом с нодовым редактором сценариев/мокапы/нодовый редактор + сценарии.png" alt="Нодовый редактор и сценарии">
  </div>

</div>`
  };

  shProject.blocks[1] = updatedHeroBlock;

  fs.writeFileSync(projectsPath, JSON.stringify(projects, null, 2), 'utf8');
  console.log('SUCCESSFULLY UPDATED HERO LAYOUT IN PROJECTS JSON!');
}
