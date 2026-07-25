const fs = require('fs');

const projectsPath = 'd:/Portfolio_site — копия/database/projects.json';
const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

const shProject = projects.find(p => p.id === 'smart-home-interactive-system');
if (shProject) {
  // Block index 6 is Section 05: "05. ГРУППА ЭКРАНОВ: ВХОД И РЕГИСТРАЦИЯ"
  shProject.blocks[6] = {
    type: 'text',
    value: `<div class="sh-section05-split-wrapper" style="margin-bottom: 35px;"><div class="sh-panel" style="margin: 0; display: flex; flex-direction: column; justify-content: space-between;"><h3 class="sh-title-lg">05. ГРУППА ЭКРАНОВ: ВХОД И РЕГИСТРАЦИЯ</h3><p style="font-size: 0.88rem; color: #f2e394; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 16px;">Стартовый сценарий для владельца или нового пользователя</p><h4 class="sh-title-md" style="margin-bottom: 6px;">Что показано</h4><p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 16px;">Два состояния стартового интерфейса: вход в существующий аккаунт и регистрация нового пользователя. Экран сохраняет общий визуальный код проекта и сразу связывает сервис с образом жилого пространства.</p><h4 class="sh-title-md" style="margin-bottom: 6px;">Зачем это нужно</h4><p style="font-size: 0.98rem; line-height: 1.65; color: #e2e8e4; margin-bottom: 20px;">Авторизация отделяет персональные настройки, сценарии и устройства конкретной квартиры. Пользователь получает понятную точку входа перед переходом к управлению или настройке системы.</p><div style="background: rgba(242, 227, 148, 0.08); border-left: 4px solid #f2e394; padding: 14px 18px; border-radius: 0 12px 12px 0;"><strong style="color: #f2e394; display: block; font-size: 0.92rem; margin-bottom: 4px; font-family: 'Outfit', sans-serif;">КЛЮЧЕВЫЕ ФУНКЦИИ ВХОДА</strong><span style="font-size: 0.9rem; color: #ffffff; line-height: 1.5; display: block;">✦ Безопасная аутентификация пользователя<br>✦ Персонализация сценарных графов квартиры<br>✦ Единый стилевой код жилой среды</span></div></div><div class="sh-section05-images-col"><div class="sh-hero-img-wrap"><img class="sh-hero-img-raw" src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран входа (1).png" alt="Вход в аккаунт" style="object-fit: contain;"></div><div class="sh-hero-img-wrap"><img class="sh-hero-img-raw" src="/uploads/умный дом с нодовым редактором сценариев/экраны/экран входа (2).png" alt="Регистрация" style="object-fit: contain;"></div></div></div>`
  };

  fs.writeFileSync(projectsPath, JSON.stringify(projects, null, 2), 'utf8');
  console.log('SUCCESSFULLY BALANCED SECTION 05 PROPORTIONS IN PROJECTS JSON!');
}
