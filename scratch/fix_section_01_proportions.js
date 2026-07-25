const fs = require('fs');

const projectsPath = 'd:/Portfolio_site — копия/database/projects.json';
const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

const shProject = projects.find(p => p.id === 'smart-home-interactive-system');
if (shProject) {
  // Section 01: Text block (58%) left, clean uncropped image (38%) right
  shProject.blocks[2] = {
    type: 'text',
    value: `<div class="sh-split-block"><div class="sh-split-text-col"><div class="sh-panel" style="margin: 0;"><h3 class="sh-title-lg">01. АКТУАЛЬНОСТЬ ТЕМЫ И ЦЕЛЬ ПРОЕКТА</h3><p style="font-size: 0.88rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px;">Проблема прозрачной настройки умного дома до покупки квартиры</p><h4 class="sh-title-md">Актуальность темы</h4><p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 15px;">Современный умный дом включает множество устройств: освещение, климат, розетки, датчики, бытовую технику и системы безопасности. Однако по мере роста количества устройств пользователю становится сложнее настраивать их совместную работу. Большинство приложений предлагают готовые сценарии или простые правила, но сложная логика часто скрыта в технических настройках, текстовых скриптах или разрозненных интерфейсах.</p><p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 20px;">Проблема заключается в том, что пользователь понимает бытовую задачу — например, <em>«если я вернулся домой и температура ниже 20°C, включить отопление и тёплый пол»</em>, — но не всегда может удобно перевести её в формальную последовательность условий и действий. Поэтому актуальной становится разработка визуального инструмента, который позволяет собирать сценарии автоматизации в наглядной нодовой структуре.</p><div style="background: rgba(242, 227, 148, 0.08); border-left: 4px solid #f2e394; padding: 16px 20px; border-radius: 0 12px 12px 0; margin-top: 10px;"><strong style="color: #f2e394; display: block; font-size: 0.95rem; margin-bottom: 6px; font-family: 'Outfit', sans-serif;">ЦЕЛЬ ПРОЕКТА</strong><span style="font-size: 0.92rem; color: #ffffff; line-height: 1.6;">Разработка мобильного приложения для управления умным домом с нодовым редактором сценариев автоматизации, позволяющим пользователю наглядно создавать, редактировать, тестировать и сохранять сложные сценарии взаимодействия устройств без программирования.</span></div></div></div><div class="sh-split-img-col"><img class="sh-split-img-raw" src="/uploads/умный дом с нодовым редактором сценариев/мокапы/нодовый редактор + сценарии.png" alt="План квартиры и этап управления"></div></div>`
  };

  fs.writeFileSync(projectsPath, JSON.stringify(projects, null, 2), 'utf8');
  console.log('SUCCESSFULLY FIXED SECTION 01 PROPORTIONS IN PROJECTS JSON!');
}
