const fs = require('fs');

const projectsPath = 'd:/Portfolio_site — копия/database/projects.json';
const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

const shProject = projects.find(p => p.id === 'smart-home-interactive-system');
if (shProject) {
  // Block index 6 is Section 05: "05. ГРУППА ЭКРАНОВ: ВХОД И РЕГИСТРАЦИЯ"
  shProject.blocks[6] = {
    type: 'text',
    value: `<div class="sh-section05-split-wrapper" style="margin-bottom: 35px;"><div class="sh-section05-text-col"><div class="sh-text-card"><h3 class="sh-title-lg" style="margin-bottom: 6px;">05. ГРУППА ЭКРАНОВ: ВХОД И РЕГИСТРАЦИЯ</h3><p style="font-size: 1.05rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; margin: 0;">Стартовый сценарий для владельца или нового пользователя</p></div><div class="sh-text-card"><h4 class="sh-title-md" style="font-size: 1.3rem; margin-bottom: 8px; color: #f2e394;">Что показано</h4><p style="font-size: 1.15rem; line-height: 1.65; color: #e2e8e4; margin: 0;">Два состояния стартового интерфейса: вход в существующий аккаунт и регистрация нового пользователя. Экран сохраняет общий визуальный код проекта и сразу связывает сервис с образом жилого пространства.</p></div><div class="sh-text-card"><h4 class="sh-title-md" style="font-size: 1.3rem; margin-bottom: 8px; color: #f2e394;">Зачем это нужно</h4><p style="font-size: 1.15rem; line-height: 1.65; color: #e2e8e4; margin: 0;">Авторизация отделяет персональные настройки, сценарии и устройства конкретной квартиры. Пользователь получает понятную точку входа перед переходом к управлению или настройке системы.</p></div><div class="sh-text-card" style="border-left: 4px solid #f2e394; background: rgba(242, 227, 148, 0.08);"><strong style="color: #f2e394; display: block; font-size: 1.1rem; margin-bottom: 8px; font-family: 'Outfit', sans-serif; letter-spacing: 0.04em;">КЛЮЧЕВЫЕ ФУНКЦИИ ВХОДА</strong><span style="font-size: 1.08rem; color: #ffffff; line-height: 1.7; display: block;">✦ Безопасная аутентификация пользователя и разделение прав доступа<br>✦ Персонализация сценарных графов конкретной жилой квартиры<br>✦ Единый визуальный кодекс предметной домашней среды</span></div></div><div class="sh-section05-images-col"><div class="sh-hero-img-wrap"><img class="sh-hero-img-raw" src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран входа (1).png" alt="Вход в аккаунт" style="object-fit: contain;"></div><div class="sh-hero-img-wrap"><img class="sh-hero-img-raw" src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран входа (2).png" alt="Регистрация" style="object-fit: contain;"></div></div></div>`
  };

  fs.writeFileSync(projectsPath, JSON.stringify(projects, null, 2), 'utf8');
  console.log('SUCCESSFULLY SPLIT SECTION 05 TEXT INTO 4 STACKED CARDS IN PROJECTS JSON!');
}
