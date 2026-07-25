const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../database/projects.json');
const projects = JSON.parse(fs.readFileSync(filePath, 'utf8'));
const shIndex = projects.findIndex(p => p.id === 'smart-home-interactive-system');

if (shIndex !== -1) {
  const sh = projects[shIndex];
  console.log('Original blocks count:', sh.blocks.length);

  const closingBlockHtml = `<div class="project-closing-section" style="margin-top: 40px; width: 100%; max-width: 100%; box-sizing: border-box;"><div class="closing-card sh-closing-card"><span class="closing-badge" style="color: #f2e394;">ФИНАЛ КЕЙСА</span><h2 class="closing-title" style="color: #ffffff;">СПАСИБО ЗА ПРОСМОТР!</h2><p class="closing-lead" style="color: #e2e8e4;">Благодарю за внимание к проекту! Открыт для обсуждения сложных UI/UX-систем, разработки мобильных и носимых приложений (Wearable UI), сценарной автоматизации и коммерческого сотрудничества.</p><div class="closing-contacts-grid"><a href="https://t.me/Saske_2k18" target="_blank" class="closing-contact-item sh-contact-item hoverable"><div class="contact-icon sh-contact-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2L2 9.5l7 3 3 7 3.5-5.5L20 18l1.5-16z"/></svg></div><div class="contact-meta"><span class="contact-type" style="color: #f2e394;">Telegram</span><span class="contact-val" style="color: #ffffff;">@Saske_2k18</span></div></a><a href="mailto:shcherbinindaniil@gmail.com" class="closing-contact-item sh-contact-item hoverable"><div class="contact-icon sh-contact-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></div><div class="contact-meta"><span class="contact-type" style="color: #f2e394;">Email</span><span class="contact-val" style="color: #ffffff;">shcherbinindaniil@gmail.com</span></div></a><a href="tel:+79029397362" class="closing-contact-item sh-contact-item hoverable"><div class="contact-icon sh-contact-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div><div class="contact-meta"><span class="contact-type" style="color: #f2e394;">Телефон</span><span class="contact-val" style="color: #ffffff;">+7 (902) 939-73-62</span></div></a><div class="closing-contact-item sh-contact-item"><div class="contact-icon sh-contact-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div><div class="contact-meta"><span class="contact-type" style="color: #f2e394;">Локация</span><span class="contact-val" style="color: #ffffff;">Москва, м. Ботанический сад</span></div></div></div></div></div>`;

  // If a closing block already exists, update it; otherwise append it
  const existingClosingIdx = sh.blocks.findIndex(b => b.value.includes('project-closing-section'));
  if (existingClosingIdx !== -1) {
    sh.blocks[existingClosingIdx] = { type: 'text', value: closingBlockHtml };
  } else {
    sh.blocks.push({ type: 'text', value: closingBlockHtml });
  }

  console.log('New blocks count:', sh.blocks.length);
  fs.writeFileSync(filePath, JSON.stringify(projects, null, 2), 'utf8');
  console.log('Successfully added final closing plaque to Smart Home project!');
} else {
  console.error('Project smart-home-interactive-system not found!');
}
