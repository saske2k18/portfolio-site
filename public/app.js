const stylesheetPromises = new Map();
function loadStyles(file) {
  if (!stylesheetPromises.has(file)) stylesheetPromises.set(file, new Promise((resolve, reject) => {
    const link = document.createElement('link'); link.rel='stylesheet'; link.href='/' + file;
    link.onload=resolve; link.onerror=()=>{ stylesheetPromises.delete(file); link.remove(); reject(new Error('Styles unavailable: '+file)); };
    document.head.insertBefore(link, document.getElementById('home-styles'));
  }));
  return stylesheetPromises.get(file);
}
import { renderSplitHome } from './split-home-v2.js';
import { caseOverview, caseEnding } from './journal.js';

let catalogCleanup = null;
let allProjects = [];
let update3DTheme = (accentHex, bgHex) => {};
let targetY = window.scrollY || 0;
let currentY = window.scrollY || 0;
let savedMainScrollY = window.scrollY || 0;
let isPhysicsActive = true;
let isSnapping = false;
let snapTimeout = null;
let modalScrollAbort = null;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeDialog = null;
let lastDialogTrigger = null;
let projectObserver = null;

// HTML sanitization helper to prevent XSS from database content
function escapeHTML(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', async () => {
  document.body.classList.add('journal-layout');
  setupModal();
  setupInfoOverlayModal();
  setupMobileNavigation();
  setupDialogFocusTrap();
  setupHeaderScroll();
  await fetchAndRenderProjects();
  setupProjectFilters();

  // Native cursor keeps links and controls predictable.
  // Editorial pages avoid a persistent decorative WebGL render loop.
  // Native page scrolling keeps anchors, keyboard and touch consistent.
});

function setDialogState(modal, isOpen, trigger = null) {
  if (!modal) return;
  document.querySelectorAll('body > .site-header, body > main').forEach(el => { el.inert = isOpen; });

  if (isOpen) {
    activeDialog = modal;
    lastDialogTrigger = trigger || document.activeElement;
    modal.removeAttribute('inert');
    modal.setAttribute('aria-hidden', 'false');
    const preferredTarget = modal.querySelector('[data-dialog-close], .modal-close-btn, .info-modal-close');
    const focusDialog = () => preferredTarget?.focus({ preventScroll: true });
    focusDialog();
    requestAnimationFrame(focusDialog);
    setTimeout(focusDialog, 0);
    modal.addEventListener('transitionend', focusDialog, { once: true });
  } else {
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('inert', '');
    if (activeDialog === modal) activeDialog = null;
    if (lastDialogTrigger instanceof HTMLElement && document.contains(lastDialogTrigger)) {
      lastDialogTrigger.focus({ preventScroll: true });
    }
    lastDialogTrigger = null;
  }
}

function setupDialogFocusTrap() {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || !activeDialog || activeDialog.querySelector('dialog[open]')) return;
    const focusable = [...activeDialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

function setupMobileNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  if (!toggle || !nav) return;

  const setOpen = (isOpen) => {
    nav.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 992) setOpen(false);
  });
}

// 1. Custom Cursor Handler
async function fetchAndRenderProjects() {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;

  try {
    const response = await fetch('/data/projects.json?v=20260907-filters');
    if (!response.ok) throw new Error(`Failed to fetch projects (${response.status})`);
    allProjects = await response.json();
    renderProjects(allProjects);
    openProjectFromHash();
  } catch (err) {
    console.error('Error fetching projects:', err);
    grid.insertAdjacentHTML('beforeend', '<p class="loading-status" role="status">Не удалось загрузить интерактивные проекты. <a href="/projects/social-motion-collection/">Открыть работы</a> или <a href="mailto:shcherbinindaniil@gmail.com">написать автору</a>.</p>');
  }
}

function openProjectFromHash() {
  const match = window.location.hash.match(/^#project\/(.+)$/u);
  if (!match || !allProjects.length) return;
  let projectId;
  try { projectId = decodeURIComponent(match[1]); } catch { return; }
  const project = allProjects.find((entry) => entry.id === projectId);
  if (project) openProjectModal(project);
}

window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#project/')) openProjectFromHash();
  else if (document.getElementById('project-modal')?.classList.contains('active')) document.querySelector('#project-modal .modal-close-btn')?.click();
});

// Category translation mapping
const CATEGORY_MAP = {
  '3d': '3D-визуализация',
  'motion': 'Моушн-дизайн',
  'graphic': 'Графический дизайн',
  'presentation': 'Дизайн презентаций',
  'print': 'Печатный дизайн',
  'ui-ux': 'UI/UX-дизайн'
};

function setupProjectFilters() {
  const filters = [...document.querySelectorAll('.project-filter')];
  const status = document.getElementById('project-filter-status');
  const allowed = new Set(filters.map(button => button.dataset.projectFilter));
  const apply = (category, push = false) => {
    if (!allowed.has(category)) category = 'all';
    const projects = category === 'all' ? allProjects : allProjects.filter(project => project.category === category);
    filters.forEach(button => {
      const active = button.dataset.projectFilter === category;
      button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
    });
    renderProjects(projects);
    if (status) status.textContent = projects.length + ' ' + getProjectCountLabel(projects.length);
    if (push) {
      const url = new URL(location.href);
      if (category === 'all') url.searchParams.delete('category'); else url.searchParams.set('category', category);
      history.pushState(null, '', url); window.scrollTo(0, 0);
    }
  };
  filters.forEach(button => {
    const category = button.dataset.projectFilter;
    const count = category === 'all' ? allProjects.length : allProjects.filter(project => project.category === category).length;
    const filterLabel = button.textContent.trim();
    button.insertAdjacentHTML('beforeend', '<span class="filter-count" aria-hidden="true">' + count + '</span>');
    button.setAttribute('aria-label', filterLabel + ': ' + count + ' ' + getProjectCountLabel(count));
    button.addEventListener('click', () => apply(category, true));
  });
  const restore = () => apply(new URL(location.href).searchParams.get('category') || 'all');
  window.addEventListener('popstate', restore);
  if (location.search.includes('category=')) restore();
}

function getProjectCountLabel(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return 'проектов';
  if (last === 1) return 'проект';
  if (last >= 2 && last <= 4) return 'проекта';
  return 'проектов';
}

// Project specific configurations: colors (body background), brightness, title fonts, and premium accent colors matching palettes
const PROJECT_THEMES = {
  'social-motion-collection': { bgHex: '#f0f0e7', accentHex: '#a33227', fontClass: 'font-display-outfit', isDark: false },
  'vniizht-services-catalog': { bgHex: '#f5f6f8', accentHex: '#169dcc', fontClass: 'font-display-outfit', isDark: false },
  'gothic-architecture-interactive-app': { bgHex: '#0b0b0b', accentHex: '#dfb26c', fontClass: 'font-serif-dm', isDark: true },
  'smart-home-interactive-system': { bgHex: '#131f18', accentHex: '#f2e394', fontClass: 'font-display-outfit', isDark: true },
  'moscow-3-architectural-visualization': { bgHex: '#e2eae5', accentHex: '#1b5e3a', fontClass: 'font-display-outfit', isDark: false },
  'project-cobra-3d-pipeline': { bgHex: '#0b0f0c', accentHex: '#00ff88', fontClass: 'font-mono-tech', isDark: true },
  '3d': { bgHex: '#0b0b0b', accentHex: '#dfb26c', fontClass: 'font-serif-dm', isDark: true },          // Gold accent on dark
  'motion': { bgHex: '#3b1eb0', accentHex: '#ff7df2', fontClass: 'font-display-syne', isDark: true },    // Neon pink accent on purple
  'presentation': { bgHex: '#ff2121', accentHex: '#ffd23f', fontClass: 'font-serif-playfair', isDark: true }, // Warm yellow accent on red
  'graphic': { bgHex: '#2fbfae', accentHex: '#0d0d0d', fontClass: 'font-display-outfit', isDark: false },  // Contrast dark accent on teal
  'print': { bgHex: '#6a7e72', accentHex: '#ffeaa7', fontClass: 'font-mono-tech', isDark: true }         // Wheat accent on sage green
};

// Cycle fallbacks with tailored accent colors
const THEME_CYCLE = [
  { bgHex: '#ff2121', accentHex: '#ffd23f', fontClass: 'font-serif-playfair', isDark: true },
  { bgHex: '#2fbfae', accentHex: '#0d0d0d', fontClass: 'font-display-outfit', isDark: false },
  { bgHex: '#3b1eb0', accentHex: '#ff7df2', fontClass: 'font-display-syne', isDark: true },
  { bgHex: '#6a7e72', accentHex: '#ffeaa7', fontClass: 'font-mono-tech', isDark: true },
  { bgHex: '#ff5c12', accentHex: '#ffffff', fontClass: 'font-display-outfit', isDark: true },
  { bgHex: '#0b0b0b', accentHex: '#dfb26c', fontClass: 'font-serif-dm', isDark: true }
];

// 3. Render Split-Screen Page Projects
function renderProjects(projects) {
  renderSplitHome(projects, openProjectModal);
}

// 4. Procedural 3D Particle Cloud Background Engine
function setupHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

function setupInfoOverlayModal() {
  const triggers = document.querySelectorAll('.modal-trigger');
  let openInfoModal = null;
  
  triggers.forEach(trigger => {
    trigger.addEventListener('click', async (e) => {
      await loadStyles('style.css');
      e.preventDefault();
      const type = trigger.getAttribute('data-modal');
      const modalId = type === 'resume' ? 'experience-modal' : 'contacts-modal';
      const modal = document.getElementById(modalId);
      
      if (!modal) return;

      // Apply background and text colors matching main page current state
      const bodyBg = document.body.style.backgroundColor || '#0d0d0d';
      const bodyColor = document.body.style.color || '#ffffff';
      
      modal.style.backgroundColor = bodyBg;
      modal.style.color = bodyColor;

      // Apply active accent color dynamically on overlays load
      const activeAccent = document.documentElement.style.getPropertyValue('--accent-color') || '#66ffde';
      document.documentElement.style.setProperty('--accent-color', activeAccent);

      // Propagate dark-text theme class if active
      const isHeaderDarkText = document.querySelector('.site-header')?.classList.contains('theme-dark-text');
      if (isHeaderDarkText) {
        modal.classList.add('theme-dark-text');
      } else {
        modal.classList.remove('theme-dark-text');
      }

      savedMainScrollY = window.scrollY || window.pageYOffset;
      modal.classList.add('active');
      setDialogState(modal, true, trigger);
      openInfoModal = modal;
      document.documentElement.classList.add('modal-open');
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';

      // Reset scroll position of inner content viewport to 0 when opening details
      const scrollArea = modal.querySelector('.modal-content');
      if (scrollArea) {
        scrollArea.scrollTop = 0;
      }
    });
  });

  const closeModals = () => {
    if (!openInfoModal) return;
    openInfoModal.classList.remove('active');
    setDialogState(openInfoModal, false);
    openInfoModal = null;
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    targetY = savedMainScrollY;
    currentY = savedMainScrollY;
    window.scrollTo(0, savedMainScrollY);
  };

  document.querySelectorAll('.info-modal-close').forEach(btn => {
    btn.addEventListener('click', closeModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModals();
    }
  });
}

// 8. Project Details Modal Setup
function setupModal() {
  const modal = document.getElementById('project-modal');
  const closeBtn = document.getElementById('modal-close-btn');

  if (!modal || !closeBtn) return;

  const modalContent = modal.querySelector('.modal-content');
  let modalTargetY = 0;
  let modalCurrentY = 0;
  let isModalScrolling = false;

  if (modalContent && !reduceMotion.matches && !document.body.classList.contains('journal-layout')) {
    let lastModalTime = performance.now();
    function modalPhysicsLoop(now) {
      if (modal.classList.contains('active') && isModalScrolling) {
        const dt = Math.min((now - lastModalTime) / 1000, 0.08) || 0.016;
        const diff = modalTargetY - modalCurrentY;
        if (Math.abs(diff) > 0.05) {
          const lerpFactor = 1 - Math.exp(-9.5 * dt);
          modalCurrentY += diff * lerpFactor;
          modalContent.scrollTop = modalCurrentY;
        } else {
          modalCurrentY = modalTargetY;
          modalContent.scrollTop = modalTargetY;
          isModalScrolling = false;
        }
      } else if (!modal.classList.contains('active')) {
        modalTargetY = 0;
        modalCurrentY = 0;
        isModalScrolling = false;
      }
      lastModalTime = now;
      requestAnimationFrame(modalPhysicsLoop);
    }
    requestAnimationFrame(modalPhysicsLoop);

    modalContent.addEventListener('wheel', (e) => {
      if (modal.classList.contains('modal-vniizht') || e.target.closest('.sh-graph-scroll, .sh-node-pills-list')) return;
      e.preventDefault();
      if (!isModalScrolling) {
        modalTargetY = modalContent.scrollTop;
        modalCurrentY = modalContent.scrollTop;
      }

      // Smooth 0.8 scroll power inside project details modal content
      let deltaY = e.deltaY * 0.8;
      if (e.deltaMode === 1) deltaY *= 16;
      else if (e.deltaMode === 2) deltaY *= window.innerHeight;

      const maxScroll = Math.max(0, modalContent.scrollHeight - modalContent.clientHeight);
      modalTargetY = Math.max(0, Math.min(maxScroll, modalTargetY + deltaY));
      isModalScrolling = true;
    }, { passive: false });
  }

  const closeModal = () => {
    openingCase += 1;
    modalScrollAbort?.abort();
    catalogCleanup?.();
    catalogCleanup = null;
    modal.classList.remove('active');
    setDialogState(modal, false);
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    const pager = document.getElementById('projects-pager');
    if (pager) pager.style.display = '';

    targetY = savedMainScrollY;
    currentY = savedMainScrollY;
    window.scrollTo(0, savedMainScrollY);

    const videos = modal.querySelectorAll('video');
    videos.forEach(v => v.pause());

    if (window.location.hash.startsWith('#project/')) {
      history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  };

  closeBtn.addEventListener('click', closeModal);
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active') && !modal.querySelector('dialog[open]')) {
      closeModal();
    }
  });
}

// Render dynamic project blocks in modal (Swiping full screen overlay inheriting project styles)
let openingCase = 0;
async function openProjectModal(project, trigger = null) {
  if (['smart-home-interactive-system','gothic-architecture-interactive-app'].includes(project.id)) {
    location.assign('/projects/' + project.id + '/');
    return;
  }
  const request = ++openingCase;
  try {
    await Promise.all([loadStyles('style.css'), ...({
      'social-motion-collection':['social-motion.css'],
      'vniizht-services-catalog':['vniizht.css'],
      'smart-home-interactive-system':['smart-home.css','smart-home-story.css'],
      'project-cobra-3d-pipeline':['cobra.css']
    }[project.id] || []).map(loadStyles)]);
    const { mountCaseLab } = await import('./case-labs.js');
    const renderMotion = project.id === 'social-motion-collection' ? (await import('./social-motion.js')).renderMotion : null;
    const renderCatalog = project.id === 'vniizht-services-catalog' ? (await import('./vniizht.js')).renderCatalog : null;
    if (request !== openingCase) return;
    renderProjectContent(project, trigger, { mountCaseLab, renderMotion, renderCatalog });
  } catch (error) {
    console.error('Case could not be opened', error);
    location.assign('/projects/' + project.id + '/');
  }
}
function renderProjectContent(project, trigger, { mountCaseLab, renderMotion, renderCatalog }) {
  const modal = document.getElementById('project-modal');
  if (!modal) return;

  catalogCleanup?.();
  catalogCleanup = null;

  // Calculate saved scroll position for the opened project's card
  const visualItem = document.querySelector(`.project-visual-item[data-id="${project.id}"]`);
  if (visualItem) {
    const rect = visualItem.getBoundingClientRect();
    savedMainScrollY = (window.scrollY || window.pageYOffset) + rect.top + rect.height / 2 - window.innerHeight / 2;
  } else {
    savedMainScrollY = window.scrollY || window.pageYOffset;
  }

  document.documentElement.classList.add('modal-open');
  document.body.classList.add('modal-open');
  document.body.style.overflow = 'hidden';
  const pager = document.getElementById('projects-pager');
  if (pager) pager.style.display = 'none';

  const activeIdx = allProjects.findIndex(p => p.id === project.id);
  const theme = PROJECT_THEMES[project.id] || PROJECT_THEMES[project.category] || THEME_CYCLE[activeIdx % THEME_CYCLE.length];

  // Solid opaque modal background matching project theme
  modal.style.backgroundColor = theme.bgHex;
  modal.style.color = theme.isDark ? '#ffffff' : '#0d0d0d';
  
  modal.dataset.project = project.id;
  modal.className = `modal-overlay active ${theme.fontClass}`;
  modal.classList.toggle('modal-smart-home', project.id === 'smart-home-interactive-system');
  modal.classList.toggle('modal-cobra', project.id === 'project-cobra-3d-pipeline');
  if (theme.isDark) {
    modal.classList.remove('theme-dark-text');
  } else {
    modal.classList.add('theme-dark-text');
  }
  setDialogState(modal, true, trigger);

  const projectHash = `#project/${encodeURIComponent(project.id)}`;
  if (window.location.hash !== projectHash) {
    history.pushState({portfolioCase:true}, '', projectHash);
  }

  // Update dynamic accent color globally to match project modal content exactly
  document.documentElement.style.setProperty('--accent-color', theme.accentHex);

  const modalContent = modal.querySelector('.modal-content');
  if (modalContent) {
    modalContent.scrollTop = 0;
  }

  const bodyContainer = document.getElementById('modal-project-body');
  bodyContainer.innerHTML = '';
  const appendLab = () => {
    if (project.editorial?.captions) {
      bodyContainer.querySelectorAll('.case-demo video').forEach(video => {
        const track = document.createElement('track');
        track.kind = 'captions'; track.srclang = 'ru'; track.label = 'Русские субтитры'; track.src = project.editorial.captions;
        video.append(track);
      });
      const link = document.createElement('a'); link.href = project.editorial.transcript;
      link.textContent = 'Текстовое сопровождение видеодемонстрации';
      bodyContainer.querySelector('.case-demo')?.append(link);
    }
    if (project.id !== 'smart-home-interactive-system') mountCaseLab(project, bodyContainer);
    bodyContainer.querySelectorAll('img').forEach(image => {
      const metadata = project.imageMetadata?.[image.getAttribute('src')];
      if (!metadata) return;
      image.width = metadata.width; image.height = metadata.height;
      if (metadata.variants?.length) {
        image.srcset = metadata.variants.map(v => `${v.url} ${v.width}w`).join(', ');
        image.sizes = '(max-width: 760px) 90vw, 1000px';
      }
    });
    bodyContainer.querySelectorAll('[data-section]').forEach(button => button.addEventListener('click', () => {
      const selectors = {overview:'.case-overview', materials: project.id === 'vniizht-services-catalog' ? '.vcat-reader-section' : '.case-demo, .block-text, .motion-page', result:'.case-ending'};
      const target = bodyContainer.querySelector(selectors[button.dataset.section]);
      if (target && modalContent) modalContent.scrollTo({top: target.getBoundingClientRect().top - modalContent.getBoundingClientRect().top + modalContent.scrollTop - 90, behavior:reduceMotion.matches?'instant':'smooth'});
    }));
  };

  if (project.id === 'social-motion-collection') {
    modal.classList.add('modal-motion');
    catalogCleanup = renderMotion(project, bodyContainer);
    bodyContainer.insertAdjacentHTML('afterbegin', caseOverview(project));
    if(project.editorial?.demo) bodyContainer.querySelector('.case-overview').insertAdjacentHTML('afterend','<figure class="case-demo"><video controls playsinline preload="none" poster="'+escapeHTML(project.coverVariants?.find(v=>v.width===960)?.url || project.coverImage)+'" src="'+escapeHTML(project.editorial.demo)+'"></video><figcaption>'+escapeHTML(project.editorial.demoCaption || 'Исходная видеодемонстрация')+'</figcaption></figure>');
    appendLab();
    bodyContainer.append(caseEnding(project, allProjects, openProjectModal));
    return;
  }

  if (project.id === 'vniizht-services-catalog') {
    modal.classList.add('modal-vniizht');
    catalogCleanup = renderCatalog(project, bodyContainer);
    bodyContainer.insertAdjacentHTML('afterbegin', caseOverview(project));
    appendLab();
    bodyContainer.append(caseEnding(project, allProjects, openProjectModal));

    return;
  }


  bodyContainer.innerHTML = caseOverview(project);
  if (project.editorial?.demo) bodyContainer.insertAdjacentHTML('beforeend', '<figure class="case-demo"><video controls playsinline preload="none" poster="'+escapeHTML(project.coverVariants?.find(v=>v.width===960)?.url || project.coverImage)+'" src="'+escapeHTML(project.editorial.demo)+'"></video><figcaption>Видеодемонстрация из исходных материалов проекта</figcaption></figure>');
  (project.blocks || []).forEach((block, blockIndex) => {
    if (blockIndex === 0 || blockIndex === project.blocks.length - 1 || (block.type === 'video' && project.editorial?.demo)) return;
    if (project.id === 'moscow-3-architectural-visualization' && blockIndex === 2) return;
    const blockEl = document.createElement('div');
    
    switch (block.type) {
      case 'text':
        const htmlContent = parseMarkdown(block.value);
        if (!htmlContent || !htmlContent.trim()) return;
        blockEl.className = 'block-text';
        blockEl.innerHTML = htmlContent;
        break;

      case 'image':
        blockEl.className = 'block-image';
        blockEl.innerHTML = `
          <img src="${block.url}" alt="${block.caption || 'Изображение'}" loading="lazy">
          ${block.caption ? `<div class="block-caption">${block.caption}</div>` : ''}
        `;
        break;

      case 'video':
        blockEl.className = 'block-video';
        blockEl.innerHTML = `
          <h3 class="pipeline-section-title" style="margin-bottom: 25px;">ДЕМОНСТРАЦИОННЫЙ ВИДЕОРОЛИК</h3>
          <div class="block-video-wrapper">
            <video src="${block.url}" controls playsinline preload="none"></video>
          </div>
          ${block.caption ? `<div class="block-caption">${block.caption}</div>` : ''}
        `;
        break;

      case 'pdf':
        blockEl.className = 'block-pdf fit-width';
        blockEl.innerHTML = `<a href="${escapeHTML(block.url)}" target="_blank" rel="noopener">${escapeHTML(block.caption || "Открыть PDF")}</a>`;
        break;

      case 'carousel':
        blockEl.className = 'block-carousel-sticky-wrapper';
        blockEl.innerHTML = `
          <div class="carousel-sticky-container">
            ${block.title ? `<h4 class="carousel-sticky-title">${block.title}</h4>` : ''}
            <div class="carousel-horizontal-track" tabindex="0" role="region" aria-label="Галерея ракурсов. Используйте стрелки для прокрутки">
              ${block.urls.map(url => `
                <div class="carousel-horizontal-item hoverable">
                  <img src="${url}" alt="Слайд" loading="lazy">
                </div>
              `).join('')}
            </div>
          </div>
        `;
        break;
    }


    bodyContainer.appendChild(blockEl);
  });


  appendLab();
  bodyContainer.append(caseEnding(project, allProjects, openProjectModal));

  // Setup scroll-driven horizontal animations for sticky carousels inside modal content viewport
  // Cleanup previous scroll listener to prevent memory leaks
  if (modalScrollAbort) modalScrollAbort.abort();
  modalScrollAbort = new AbortController();

  if (modalContent) {
    modalContent.addEventListener('scroll', () => {
      const wrappers = modalContent.querySelectorAll('.block-carousel-sticky-wrapper');
      wrappers.forEach(wrapper => {
        const stickyContainer = wrapper.querySelector('.carousel-sticky-container');
        const track = wrapper.querySelector('.carousel-horizontal-track');
        if (!stickyContainer || !track) return;
        
        const wrapperTop = wrapper.offsetTop;
        const wrapperHeight = wrapper.offsetHeight;
        const containerHeight = modalContent.clientHeight;
        const scrollTop = modalContent.scrollTop;
        
        // Sticky offset of 40px is subtracted from triggers matching CSS top: 40px rule
        const startScroll = wrapperTop - 40;
        const endScroll = wrapperTop + (wrapperHeight - containerHeight) - 40;
        
        if (scrollTop >= startScroll && scrollTop <= endScroll) {
          const progress = (scrollTop - startScroll) / (endScroll - startScroll);
          const maxTranslate = track.scrollWidth - modalContent.clientWidth;
          track.style.transform = `translateX(${-progress * maxTranslate}px)`;
        } else if (scrollTop < startScroll) {
          track.style.transform = 'translateX(0px)';
        } else {
          const maxTranslate = track.scrollWidth - modalContent.clientWidth;
          track.style.transform = `translateX(${-maxTranslate}px)`;
        }
      });
    }, { signal: modalScrollAbort.signal });

  }

  document.body.style.overflow = 'hidden';

  if (project.id === 'smart-home-interactive-system') {
    setTimeout(() => {
      import('./smart-home.js').then(({ initSmartHomeInteractiveFeatures }) => { if (modal.classList.contains('active') && modal.dataset.project === project.id) initSmartHomeInteractiveFeatures(bodyContainer, modalScrollAbort?.signal); });
    }, 50);
  }
}



// 9. Interactive 3D Model Viewer for Case Studies Modal
function parseMarkdown(text) {
  if (!text) return '';
  
  let html = text;
  
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
    // Block dangerous URL schemes (XSS prevention)
    const safeUrl = /^(https?:\/\/|\/|#|mailto:)/i.test(url.trim()) ? url : '#';
    return `<a href="${safeUrl}" class="hoverable" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); text-decoration: underline; font-weight: 500;">${text}</a>`;
  });
  
  const parts = html.split(/\n\n+/);
  const parsedParts = parts.map(p => {
    const trimmed = p.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('<h') || trimmed.startsWith('<a') || trimmed.startsWith('<div')) {
      return trimmed;
    }
    return `<p>${trimmed.replace(/\n/g, '<br>')} </p>`;
  });
  
  return parsedParts.join('');
}

// Render PDF pages inside Modal via PDF.js stacked canvases
