import CONFIG from './config.js';

// Check if we should use Supabase Cloud Mode
const useSupabase = CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY;
const supabase = useSupabase && window.supabase ? window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY) : null;

let allProjects = [];
let update3DTheme = (accentHex, bgHex) => {};
let targetY = window.scrollY || 0;
let currentY = window.scrollY || 0;
let savedMainScrollY = window.scrollY || 0;
let isPhysicsActive = true;
let isSnapping = false;
let snapTimeout = null;

document.addEventListener('DOMContentLoaded', () => {
  initCustomCursor();
  init3DBackground();
  fetchAndRenderProjects();
  setupModal();
  setupInfoOverlayModal();
  setupHeaderScroll();
  initCustomPhysicsEngine();
});

// 1. Custom Cursor Handler
function initCustomCursor() {
  const container = document.getElementById('custom-cursor-container');
  const cursorRing = document.getElementById('custom-cursor-ring');
  const cursorDot = document.getElementById('custom-cursor-dot');
  
  if (!container || !cursorRing || !cursorDot) return;

  if (window.matchMedia('(pointer: coarse)').matches) return;

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let isInitialized = false;

  function onMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

    if (!isInitialized) {
      ringX = mouseX;
      ringY = mouseY;
      container.classList.add('is-active');
      isInitialized = true;
    }
  }

  document.addEventListener('mousemove', onMouseMove);

  function animateCursor() {
    if (isInitialized) {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
    }
    requestAnimationFrame(animateCursor);
  }
  requestAnimationFrame(animateCursor);

  document.addEventListener('mouseover', (e) => {
    const target = e.target;
    if (!target) return;

    const isInteractive = target.closest('a, button, input[type="submit"], input[type="button"], select, label, .hoverable, .case-card, .btn, .nav-link, .modal-close');
    const isText = !isInteractive && target.closest('p, h1, h2, h3, h4, h5, h6, input[type="text"], input[type="email"], textarea, .text-content');
    const isDrag = target.closest('.case-3d-canvas, .bg-3d-canvas, [data-drag]');

    if (isInteractive) {
      container.classList.add('is-hovering');
      container.classList.remove('is-text', 'is-drag');
    } else if (isText) {
      container.classList.add('is-text');
      container.classList.remove('is-hovering', 'is-drag');
    } else if (isDrag) {
      container.classList.add('is-drag');
      container.classList.remove('is-hovering', 'is-text');
    } else {
      container.classList.remove('is-hovering', 'is-text', 'is-drag');
    }
  });

  document.addEventListener('mouseleave', () => {
    container.classList.add('is-hidden');
  });
  document.addEventListener('mouseenter', () => {
    container.classList.remove('is-hidden');
  });

  document.addEventListener('mousedown', () => {
    container.classList.add('is-clicking');
  });
  document.addEventListener('mouseup', () => {
    container.classList.remove('is-clicking');
  });
}

// 2. Fetch Projects (Local / Supabase)
async function fetchAndRenderProjects() {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;

  try {
    if (useSupabase && supabase) {
      console.log('Fetching projects from Supabase...');
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      allProjects = (data || []).map(p => ({
        ...p,
        coverImage: p.coverImage || p.coverimage
      }));
    } else {
      console.log('Fetching projects...');
      let response;
      try {
        response = await fetch('/api/projects?t=' + Date.now());
        if (!response.ok) throw new Error();
        allProjects = await response.json();
      } catch (e) {
        console.log('Local API not available, fetching static database...');
        response = await fetch('/database/projects.json?t=' + Date.now());
        if (!response.ok) throw new Error('Failed to fetch static projects');
        allProjects = await response.json();
      }
    }
    renderProjects(allProjects);
  } catch (err) {
    console.error('Error fetching projects:', err);
    grid.innerHTML = `
      <div class="loading-status" style="color: #ff5c12;">
        Не удалось загрузить проекты. Убедитесь, что база данных доступна.
      </div>
    `;
  }
}

// Category translation mapping
const CATEGORY_MAP = {
  '3d': '3D Графика',
  'motion': 'Моушн дизайн',
  'graphic': 'Графический дизайн',
  'presentation': 'Дизайн презентаций',
  'print': 'Верстка полиграфии',
  'ui-ux': 'UI/UX & Интерактивные системы'
};

// Project specific configurations: colors (body background), brightness, title fonts, and premium accent colors matching palettes
const PROJECT_THEMES = {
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
  const visualGrid = document.getElementById('portfolio-grid');
  const infoContainer = document.getElementById('project-info-container');
  const pager = document.getElementById('projects-pager');
  
  if (!visualGrid || !infoContainer) return;

  if (projects.length === 0) {
    visualGrid.innerHTML = `
      <div class="loading-status">
        <p>Пока нет загруженных проектов.</p>
      </div>
    `;
    infoContainer.innerHTML = '';
    if (pager) pager.innerHTML = '';
    return;
  }

  // Clear loading statuses
  visualGrid.innerHTML = '';
  infoContainer.innerHTML = '';
  if (pager) pager.innerHTML = '';
  
  projects.forEach((proj, idx) => {
    // 1. Get configurations for backgrounds and fonts
    const theme = PROJECT_THEMES[proj.id] || PROJECT_THEMES[proj.category] || THEME_CYCLE[idx % THEME_CYCLE.length];
    
    // 2. Select Cover Visual
    let coverUrl = '/placeholder-cover.jpg';
    if (proj.coverImage) {
      coverUrl = proj.coverImage;
    }

    // Helper to prevent words with hyphens (e.g. 3D-модель, PBR-текстурами) from breaking across lines
    const preventHyphenBreak = (str) => {
      if (!str) return '';
      return str.replace(/([a-zA-Zа-яА-Я0-9]+)-([a-zA-Zа-яА-Я0-9]+)/gu, '<span style="white-space: nowrap;">$1-$2</span>');
    };

    const formattedTitle = preventHyphenBreak(proj.title);
    const formattedDesc = preventHyphenBreak(proj.description || 'Интерактивный кейс и визуальные материалы проекта.');

    // 3. Render Left Column metadata text blocks (absolute overlay cards)
    const textBlock = document.createElement('div');
    textBlock.className = `info-text-block ${theme.fontClass}`;
    textBlock.id = `info-block-${proj.id}`;
    textBlock.innerHTML = `
      <div class="project-category">${CATEGORY_MAP[proj.category] || proj.category}</div>
      <h2 class="project-title">${formattedTitle}</h2>
      <p class="project-desc">${formattedDesc}</p>
      <a href="javascript:void(0)" class="project-cta hoverable">
        Смотреть кейс
        <svg width="22" height="14" viewBox="0 0 22 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 7H21M21 7L15 1M21 7L15 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </a>
    `;
    
    // Modal trigger for left column CTA
    textBlock.querySelector('.project-cta').addEventListener('click', () => openProjectModal(proj));
    infoContainer.appendChild(textBlock);

    // 4. Render Right Column 3D Visual Blocks (flowing list scroll snapped)
    const visualItem = document.createElement('div');
    visualItem.className = `project-visual-item ${theme.fontClass}`;
    visualItem.dataset.id = proj.id;
    visualItem.innerHTML = `
      <!-- Mobile Fallback Content (Hidden on desktop, shown on mobile) -->
      <div class="mobile-meta-content">
        <div class="project-category">${CATEGORY_MAP[proj.category] || proj.category}</div>
        <h2 class="project-title">${formattedTitle}</h2>
        <p class="project-desc">${formattedDesc}</p>
        <a href="javascript:void(0)" class="project-cta mobile-cta hoverable">
          Смотреть кейс
          <svg width="22" height="14" viewBox="0 0 22 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 7H21M21 7L15 1M21 7L15 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </a>
      </div>

      <div class="project-visual-column hoverable">
        <div class="project-3d-stage">
          <div class="project-3d-panel">
            <img class="project-visual-img" src="${coverUrl}" alt="${proj.title}" loading="lazy">
          </div>
        </div>
      </div>
    `;

    // Modal triggers for mobile CTA and visual cards
    visualItem.querySelector('.mobile-cta').addEventListener('click', () => openProjectModal(proj));
    visualItem.querySelector('.project-visual-column').addEventListener('click', () => openProjectModal(proj));
    
    visualGrid.appendChild(visualItem);

    // 5. Render dynamic dots inside the right-hand dashboard pager
    if (pager) {
      const dot = document.createElement('div');
      dot.className = 'pager-dot hoverable';
      dot.dataset.idx = idx;
      dot.addEventListener('click', () => {
        const visualItems = document.querySelectorAll('.project-visual-item');
        if (visualItems[idx]) {
          const rect = visualItems[idx].getBoundingClientRect();
          const itemTargetY = window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          targetY = Math.max(0, Math.min(maxScroll, itemTargetY));
        }
      });
      pager.appendChild(dot);
    }
  });

  // Setup dynamic intersections and 3D tilts
  setup3DTilt();
  setupVisualSnapObserver();

  // Scroll/snap the first project to the exact vertical center on load
  setTimeout(() => {
    const visualItems = document.querySelectorAll('.project-visual-item');
    if (visualItems[0]) {
      visualItems[0].scrollIntoView({ behavior: 'auto', block: 'center' });
    }
  }, 100);
}

// 4. Procedural 3D Particle Cloud Background Engine
function createCircleParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.6)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(32, 32, 32, 0, Math.PI * 2);
  ctx.fill();
  
  return new THREE.CanvasTexture(canvas);
}

function init3DBackground() {
  const canvas = document.getElementById('bg-3d-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  // Scene, Camera, Renderer
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 8;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Color lerping target state
  let targetAccentColor = new THREE.Color('#66ffde');
  let currentAccentColor = targetAccentColor.clone();
  let targetBgColor = new THREE.Color('#0d0d0d');
  let currentBgColor = targetBgColor.clone();

  // Floating Ambient Particle Cloud (450+ round particles)
  const particleCount = 450;
  const particlePositions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 22;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 22;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.14,
    map: createCircleParticleTexture(),
    color: currentAccentColor,
    transparent: true,
    opacity: 0.25, // Halved opacity for subtler ambient effect
    alphaTest: 0.01,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const particleCloud = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particleCloud);

  // Ambient Light and Point Light Setup
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(currentAccentColor, 1.5, 20);
  pointLight.position.set(-4, -4, 4);
  scene.add(pointLight);

  // Interactive Mouse Reaction
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Helper to update SVG background blob gradient colors dynamically matching project accent
  function updateBackgroundBlobColors(hex) {
    const ids = ['blob-grad-unified-1', 'blob-grad-unified-2', 'blob-grad-unified-3', 'blob-grad-unified-4'];
    ids.forEach(id => {
      const grad = document.getElementById(id);
      if (!grad) return;
      const stops = grad.querySelectorAll('stop');
      if (stops.length >= 4) {
        stops[0].setAttribute('stop-color', hex);
        stops[1].setAttribute('stop-color', hex);
      }
    });
  }

  // Global Theme Color Update (Lerping)
  window.update3DTheme = (accentHex, bgHex) => {
    if (accentHex) {
      targetAccentColor.set(accentHex);
      updateBackgroundBlobColors(accentHex);
    }
    if (bgHex) {
      targetBgColor.set(bgHex);
    }
  };
  update3DTheme = window.update3DTheme;

  // Animation Loop with Theme Lerp & Rotation
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Mouse Movement Smoothing
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    // Smooth Color Lerping to Active Project Accent
    currentAccentColor.lerp(targetAccentColor, 0.05);
    particleMaterial.color.copy(currentAccentColor);
    pointLight.color.copy(currentAccentColor);

    // Subtle Particle Cloud Drift and Mouse Tilt
    particleCloud.rotation.y = time * 0.02 + mouseX * 0.15;
    particleCloud.rotation.x = time * 0.015 + mouseY * 0.15;

    // Camera Shift: Mouse movement subtly offsets camera target with lerp smooth damping
    camera.position.x = mouseX * 0.6;
    camera.position.y = -mouseY * 0.6;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();

  // Responsive Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });
}

// 5. Header background on scroll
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

let is3DTiltInitialized = false;

// 5. Global Mouse Tracking 3D Tilt (20° angle on stage container)
function setup3DTilt() {
  if (is3DTiltInitialized) return;
  is3DTiltInitialized = true;

  // Global mouse tracking across the entire viewport (20° tilt angle on stage container)
  document.addEventListener('mousemove', (e) => {
    const visualItems = document.querySelectorAll('.project-visual-item');
    if (!visualItems.length) return;

    const mouseNormX = (e.clientX / window.innerWidth) - 0.5;
    const mouseNormY = (e.clientY / window.innerHeight) - 0.5;

    const hoverCard = (e.target && typeof e.target.closest === 'function') ? e.target.closest('.project-visual-column') : null;

    visualItems.forEach(item => {
      const stage = item.querySelector('.project-3d-stage');
      if (!stage) return;

      const isHovered = hoverCard && item.contains(hoverCard);

      // Global tracking angle: 28° tilt relative to cursor position on screen (+6deg added)
      const rotY = mouseNormX * 28;
      const rotX = -mouseNormY * 28;
      const scale = isHovered ? 1.03 : 1.0;

      stage.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) scale3d(${scale}, ${scale}, ${scale})`;
    });
  });
}

// 6. IntersectionObserver to coordinate fixed panel transitions with visual slides scroll snapping
function setupVisualSnapObserver() {
  const visualItems = document.querySelectorAll('.project-visual-item');
  const infoBlocks = document.querySelectorAll('.info-text-block');
  const pager = document.getElementById('projects-pager');
  
  if (visualItems.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '-45% 0px -45% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const activeId = entry.target.dataset.id;
        const activeIdx = Array.from(visualItems).indexOf(entry.target);
        const proj = allProjects[activeIdx];
        
        if (!proj) return;

        const theme = PROJECT_THEMES[proj.id] || PROJECT_THEMES[proj.category] || THEME_CYCLE[activeIdx % THEME_CYCLE.length];

        document.body.style.backgroundColor = theme.bgHex;
        
        // Dynamically update global CSS accent color property on root element
        document.documentElement.style.setProperty('--accent-color', theme.accentHex);
        if (window.update3DTheme) window.update3DTheme(theme.accentHex, theme.bgHex);

        // Toggle text contrast themes (adjust header, fixed texts and pager indicator colors)
        if (theme.isDark) {
          document.body.style.color = '#ffffff';
          document.querySelector('.site-header')?.classList.remove('theme-dark-text');
          document.getElementById('project-info-container')?.classList.remove('theme-dark-text');
          pager?.classList.remove('theme-dark-text');
        } else {
          document.body.style.color = '#0d0d0d';
          document.querySelector('.site-header')?.classList.add('theme-dark-text');
          document.getElementById('project-info-container')?.classList.add('theme-dark-text');
          pager?.classList.add('theme-dark-text');
        }

        // Fade in matching info text block, fade out others
        infoBlocks.forEach(block => {
          if (block.id === `info-block-${activeId}`) {
            block.classList.add('active');
          } else {
            block.classList.remove('active');
          }
        });

        // Set active class on the centered visual card item
        visualItems.forEach((vItem, vIdx) => {
          if (vIdx === activeIdx) {
            vItem.classList.add('active');
          } else {
            vItem.classList.remove('active');
          }
        });

        // Highlight matching pager indicator dot
        const dots = document.querySelectorAll('.pager-dot');
        dots.forEach((dot, dIdx) => {
          if (dIdx === activeIdx) {
            dot.classList.add('active');
          } else {
            dot.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  visualItems.forEach(item => observer.observe(item));
}

// 7. Resume & Contacts Overlay Modal Logic (Separate swiping panels inheriting active state colors)
function setupInfoOverlayModal() {
  const triggers = document.querySelectorAll('.modal-trigger');
  
  triggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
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
    document.querySelectorAll('.info-overlay-modal').forEach(modal => {
      modal.classList.remove('active');
    });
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

  if (modalContent) {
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
    modal.classList.remove('active');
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
  };

  closeBtn.addEventListener('click', closeModal);
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

// Render dynamic project blocks in modal (Swiping full screen overlay inheriting project styles)
function openProjectModal(project) {
  const modal = document.getElementById('project-modal');
  if (!modal) return;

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
  
  modal.className = `modal-overlay active ${theme.fontClass}`;
  if (theme.isDark) {
    modal.classList.remove('theme-dark-text');
  } else {
    modal.classList.add('theme-dark-text');
  }

  // Update dynamic accent color globally to match project modal content exactly
  document.documentElement.style.setProperty('--accent-color', theme.accentHex);

  const modalContent = modal.querySelector('.modal-content');
  if (modalContent) {
    modalContent.scrollTop = 0;
  }

  const bodyContainer = document.getElementById('modal-project-body');
  bodyContainer.innerHTML = '';

  project.blocks.forEach(block => {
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
            <video src="${block.url}" controls playsinline preload="metadata"></video>
          </div>
          ${block.caption ? `<div class="block-caption">${block.caption}</div>` : ''}
        `;
        break;

      case 'pdf':
        blockEl.className = 'block-pdf fit-width';
        blockEl.innerHTML = `<div class="pdf-loading" style="padding: 40px; text-align: center; color: var(--text-muted); font-size: 0.95rem;">Загрузка страниц документа...</div>`;
        renderPdfPages(block.url, blockEl, block.caption);
        break;

      case 'carousel':
        blockEl.className = 'block-carousel-sticky-wrapper';
        blockEl.innerHTML = `
          <div class="carousel-sticky-container">
            ${block.title ? `<h4 class="carousel-sticky-title">${block.title}</h4>` : ''}
            <div class="carousel-horizontal-track">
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

  // Setup scroll-driven horizontal animations for sticky carousels inside modal content viewport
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
    });
  }

  document.body.style.overflow = 'hidden';

  if (project.id === 'smart-home-interactive-system') {
    setTimeout(() => {
      initSmartHomeInteractiveFeatures(bodyContainer);
    }, 50);
  }
}

// 9. Interactive 3D Model Viewer for Case Studies Modal
function initCase3DViewer(container, projectCategory) {
  if (!container || typeof THREE === 'undefined') return;

  container.innerHTML = `
    <div class="case-3d-viewport-wrapper">
      <canvas class="case-3d-canvas"></canvas>
      <div class="case-3d-controls">
        <button class="case-3d-btn case-3d-wireframe-btn hoverable" type="button">Каркас: ВЫКЛ</button>
        <button class="case-3d-btn case-3d-autorotate-btn hoverable" type="button">Вращение: ВКЛ</button>
      </div>
    </div>
  `;

  const wrapper = container.querySelector('.case-3d-viewport-wrapper');
  const canvas = container.querySelector('.case-3d-canvas');
  const wireframeBtn = container.querySelector('.case-3d-wireframe-btn');
  const autoRotateBtn = container.querySelector('.case-3d-autorotate-btn');

  if (!wrapper || !canvas) return;

  const width = wrapper.clientWidth || 800;
  const height = wrapper.clientHeight || 440;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.4);
  dirLight1.position.set(5, 10, 7);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0x66ffde, 0.8);
  dirLight2.position.set(-6, -6, -4);
  scene.add(dirLight2);

  const pointLight = new THREE.PointLight(0xffffff, 1.0, 30);
  pointLight.position.set(0, 5, 5);
  scene.add(pointLight);

  // Group for the 3D model
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const activeAccent = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim() || '#66ffde';

  let isWireframe = false;
  const pbrMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(activeAccent),
    roughness: 0.25,
    metalness: 0.75,
    wireframe: false,
    flatShading: false
  });

  // Architectural 3D mesh building
  const mainGeo = new THREE.TorusKnotGeometry(1.2, 0.35, 128, 32, 2, 3);
  const mainMesh = new THREE.Mesh(mainGeo, pbrMaterial);
  modelGroup.add(mainMesh);

  // Base pedestal
  const baseGeo = new THREE.CylinderGeometry(2.2, 2.6, 0.3, 32);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x222222,
    roughness: 0.5,
    metalness: 0.5,
    wireframe: false
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -1.8;
  modelGroup.add(baseMesh);

  // Outer architectural wireframe cage grid rings
  const ringGeo = new THREE.TorusGeometry(2.4, 0.04, 16, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(activeAccent),
    wireframe: true,
    transparent: true,
    opacity: 0.35
  });
  const ringMesh1 = new THREE.Mesh(ringGeo, ringMat);
  ringMesh1.rotation.x = Math.PI / 2;
  ringMesh1.position.y = -0.5;
  modelGroup.add(ringMesh1);

  const ringMesh2 = ringMesh1.clone();
  ringMesh2.rotation.y = Math.PI / 4;
  ringMesh2.position.y = 0.5;
  modelGroup.add(ringMesh2);

  // Orbit controls state
  let isDragging = false;
  let previousMousePosition = { x: 0, y: 0 };
  let targetRotation = { x: 0.3, y: 0 };
  let currentRotation = { x: 0.3, y: 0 };
  let targetDistance = 6.5;
  let cameraDistance = 6.5;
  let autoRotate = true;

  // Mouse rotation (Yaw / Pitch)
  canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - previousMousePosition.x;
    const deltaY = e.clientY - previousMousePosition.y;

    targetRotation.y += deltaX * 0.008;
    targetRotation.x += deltaY * 0.008;
    targetRotation.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, targetRotation.x));

    previousMousePosition = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  // Touch rotation for mobile
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - previousMousePosition.x;
    const deltaY = e.touches[0].clientY - previousMousePosition.y;

    targetRotation.y += deltaX * 0.008;
    targetRotation.x += deltaY * 0.008;
    targetRotation.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, targetRotation.x));

    previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDragging = false;
  });

  // Scroll wheel zoom
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetDistance += e.deltaY * 0.005;
    targetDistance = Math.max(2.5, Math.min(15, targetDistance));
  }, { passive: false });

  // Wireframe toggle button
  if (wireframeBtn) {
    wireframeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isWireframe = !isWireframe;
      pbrMaterial.wireframe = isWireframe;
      baseMat.wireframe = isWireframe;
      wireframeBtn.textContent = `Каркас: ${isWireframe ? 'ВКЛ' : 'ВЫКЛ'}`;
      wireframeBtn.style.background = isWireframe ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.1)';
      wireframeBtn.style.color = isWireframe ? '#000' : '#fff';
    });
  }

  // Auto-Rotate toggle button
  if (autoRotateBtn) {
    autoRotateBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      autoRotate = !autoRotate;
      autoRotateBtn.textContent = `Вращение: ${autoRotate ? 'ВКЛ' : 'ВЫКЛ'}`;
      autoRotateBtn.style.background = autoRotate ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)';
    });
  }

  // Render loop
  let animId;
  function renderLoop() {
    if (!document.body.contains(canvas)) {
      cancelAnimationFrame(animId);
      return;
    }
    animId = requestAnimationFrame(renderLoop);

    if (autoRotate && !isDragging) {
      targetRotation.y += 0.006;
    }

    currentRotation.x += (targetRotation.x - currentRotation.x) * 0.08;
    currentRotation.y += (targetRotation.y - currentRotation.y) * 0.08;
    cameraDistance += (targetDistance - cameraDistance) * 0.08;

    camera.position.x = cameraDistance * Math.sin(currentRotation.y) * Math.cos(currentRotation.x);
    camera.position.y = cameraDistance * Math.sin(currentRotation.x);
    camera.position.z = cameraDistance * Math.cos(currentRotation.y) * Math.cos(currentRotation.x);
    camera.lookAt(0, 0, 0);

    modelGroup.position.y = Math.sin(Date.now() * 0.0015) * 0.1;

    renderer.render(scene, camera);
  }

  renderLoop();

  // Resize handler
  const handleResize = () => {
    if (!wrapper || !document.body.contains(wrapper)) return;
    const newWidth = wrapper.clientWidth;
    const newHeight = wrapper.clientHeight || 440;
    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);
  };
  window.addEventListener('resize', handleResize);
}


// Markdown-to-HTML helper for case description text formatting
function parseMarkdown(text) {
  if (!text) return '';
  
  let html = text;
  
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="hoverable" target="_blank" style="color: var(--accent-color); text-decoration: underline; font-weight: 500;">$1</a>');
  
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
async function renderPdfPages(pdfUrl, container, caption) {
  try {
    container.className = 'block-pdf fit-width';
    const loadingTask = pdfjsLib.getDocument(pdfUrl);
    const pdf = await loadingTask.promise;
    
    container.innerHTML = '';
    
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.5 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width = '100%';
      canvas.style.height = 'auto';
      canvas.style.display = 'block';
      
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      
      await page.render(renderContext).promise;
      container.appendChild(canvas);
    }

    if (caption) {
      const captionEl = document.createElement('div');
      captionEl.className = 'block-caption';
      captionEl.textContent = caption;
      container.appendChild(captionEl);
    }
  } catch (err) {
    console.error('Error rendering PDF pages:', err);
    container.innerHTML = `
      <div style="padding: 40px; text-align: center; color: #ff5c5c; font-size: 0.95rem;">
        Не удалось отрендерить PDF-файл. <a href="${pdfUrl}" target="_blank" style="color: var(--accent-color); text-decoration: underline;">Скачать документ напрямую</a>.
      </div>
    `;
  }
}

function initCustomPhysicsEngine() {
  targetY = window.scrollY || 0;
  currentY = window.scrollY || 0;

  window.addEventListener('scroll', () => {
    if (document.body.classList.contains('modal-open')) return;
    if (Math.abs((window.scrollY || 0) - currentY) > 60) {
      targetY = window.scrollY || 0;
      currentY = window.scrollY || 0;
    }
  }, { passive: true });

  let lastTime = performance.now();
  function physicsLoop(now) {
    if (!document.body.classList.contains('modal-open') && isPhysicsActive) {
      const dt = Math.min((now - lastTime) / 1000, 0.08) || 0.016;
      const diff = targetY - currentY;
      if (Math.abs(diff) > 0.05) {
        // Lenis-style exponential smoothing formula
        const lerpFactor = 1 - Math.exp(-8.5 * dt);
        currentY += diff * lerpFactor;
        window.scrollTo(0, currentY);
      } else {
        currentY = targetY;
      }
    }
    lastTime = now;
    requestAnimationFrame(physicsLoop);
  }
  requestAnimationFrame(physicsLoop);

  setupKinematicFrictionEvents();
}

function setupKinematicFrictionEvents() {
  window.addEventListener('wheel', (e) => {
    if (document.body.classList.contains('modal-open')) return;

    const visualItems = document.querySelectorAll('.project-visual-item');
    if (!visualItems.length) return;

    const viewportCenterY = window.innerHeight / 2;
    // 60% of viewport height boundary radius
    const R = window.innerHeight * 0.60;

    let minDistance = Infinity;
    visualItems.forEach(item => {
      const rect = item.getBoundingClientRect();
      const itemCenterY = rect.top + rect.height / 2;
      const distance = Math.abs(viewportCenterY - itemCenterY);
      if (distance < minDistance) {
        minDistance = distance;
      }
    });

    e.preventDefault();

    let deltaY = e.deltaY;
    if (e.deltaMode === 1) deltaY *= 16;
    else if (e.deltaMode === 2) deltaY *= window.innerHeight;

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    if (minDistance < R) {
      const proximity = 1 - (minDistance / R);
      // Progressive smooth curve: 1.0 at 60% boundary down to 0.29 at exact center
      const factor = 0.29 + 0.71 * Math.pow(1 - proximity, 1.8);

      // 1. Scale incoming wheel delta
      const scaledDelta = deltaY * factor;

      // 2. Direct momentum decay on existing velocity gap
      const remainingVelocity = targetY - currentY;
      targetY = currentY + (remainingVelocity * factor) + scaledDelta;
    } else {
      targetY += deltaY;
    }

    targetY = Math.max(0, Math.min(maxScroll, targetY));
  }, { passive: false });
}

// ==========================================================================
// SMART HOME INTERACTIVE SYSTEM (SH-*) CLIENT MODULES
// ==========================================================================
function initSmartHomeInteractiveFeatures(container) {
  if (!container) return;

  initSmartHomeNodeCanvas(container);
  initSmartHomeFloorplan(container);
  initSmartHomeWatch3D(container);
  initSmartHomeNodeDeck(container);
  initSmartHomeCarousels(container);
}

// 1. Live Node Builder Canvas with Drag, Bezier wires, Category Library & Drag-Wiring
function initSmartHomeNodeCanvas(container) {
  const workspace = container.querySelector('#sh-canvas-workspace');
  const svgLayer = container.querySelector('#sh-canvas-svg-layer');
  if (!workspace || !svgLayer) return;

  const simBtn = container.querySelector('#sh-sim-btn');
  const resetBtn = container.querySelector('#sh-reset-btn');
  const searchInput = container.querySelector('#sh-node-search');
  const catTabs = container.querySelectorAll('.sh-cat-tab');
  const pillsList = container.querySelector('#sh-node-pills-list');
  const quickPills = container.querySelectorAll('.sh-pill-btn');

  // Available node catalog library
  const nodeCatalog = [
    { name: 'Если Я Скажу:', cat: 'conditions', type: 'trigger', desc: '«Я Вернулся» (Голос)' },
    { name: 'В Указанное Время', cat: 'conditions', type: 'trigger', desc: 'Расписание 08:00 (Таймер)' },
    { name: 'Температура <', cat: 'conditions', type: 'gate', desc: '20°C (Датчик)' },
    { name: 'Температура >', cat: 'conditions', type: 'gate', desc: '26°C (Датчик)' },
    { name: 'Датчик Движения', cat: 'conditions', type: 'trigger', desc: 'Зона: Холл (PIR-сенсор)' },

    { name: 'Тёплый Пол', cat: 'actions', type: 'actuator', desc: 'Температура 24°C' },
    { name: 'Отопление', cat: 'actions', type: 'actuator', desc: 'Температура 22°C' },
    { name: 'Вентиляция', cat: 'actions', type: 'actuator', desc: 'Режим 2 (Проветривание)' },
    { name: 'Уведомление', cat: 'actions', type: 'actuator', desc: 'Push в Telegram' },

    { name: 'Умная Лампа', cat: 'devices', type: 'actuator', desc: 'Яркость 800 лм (80%)' },
    { name: 'Умный Чайник', cat: 'devices', type: 'actuator', desc: 'Поддержание 60°C' },
    { name: 'Замок Прихожей', cat: 'devices', type: 'actuator', desc: 'Заблокировано' },
    { name: 'Силовое Реле', cat: 'devices', type: 'actuator', desc: 'Канал 1 (Power 220V)' }
  ];

  let currentCategory = 'conditions';

  // Render node library pills based on category/search
  function renderNodeLibrary() {
    if (!pillsList) return;
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = nodeCatalog.filter(item => {
      const matchCat = item.cat === currentCategory;
      const matchQuery = !query || item.name.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    let html = '';
    filtered.forEach(item => {
      html += `<div class="sh-node-pill" data-name="${item.name}"><span>+</span> <span>${item.name}</span></div>`;
    });
    pillsList.innerHTML = html || '<span style="color:#a0aea5; font-size:0.85rem;">Ничего не найдено</span>';

    // Click pill to spawn node
    pillsList.querySelectorAll('.sh-node-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const name = pill.getAttribute('data-name');
        const template = nodeCatalog.find(n => n.name === name);
        if (template) spawnNode(template);
      });
    });
  }

  // Category Tab switching
  catTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      catTabs.forEach(t => t.className = 'sh-cat-tab');
      const cat = tab.getAttribute('data-cat');
      currentCategory = cat;
      tab.classList.add(`active-${cat}`);
      renderNodeLibrary();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', renderNodeLibrary);
  }

  quickPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const preset = pill.getAttribute('data-preset');
      if (preset === 'time') {
        spawnNode(nodeCatalog[1]);
      } else if (preset === 'voice') {
        spawnNode(nodeCatalog[0]);
      } else if (preset === 'temp') {
        spawnNode(nodeCatalog[2]);
      }
    });
  });

  // Initial sequential graph nodes (Left-to-right flow)
  let nodes = [
    { id: 'node-1', name: 'Квартира / Где', type: 'trigger', x: 30, y: 190, outPort: { x: 175, y: 38 }, desc: 'Зона: Гостиная' },
    { id: 'node-2', name: 'Если Я Скажу:', type: 'trigger', x: 230, y: 80, inPort: { x: 0, y: 38 }, outPort: { x: 175, y: 38 }, desc: '«Я Вернулся» (Голос)' },
    { id: 'node-3', name: 'Температура <', type: 'gate', x: 440, y: 190, inPort: { x: 0, y: 38 }, outPort: { x: 175, y: 38 }, desc: '20°C (Датчик)' },
    { id: 'node-4', name: 'Тёплый Пол', type: 'actuator', x: 650, y: 80, inPort: { x: 0, y: 38 }, outPort: { x: 175, y: 38 }, desc: 'Температура 24°C' },
    { id: 'node-5', name: 'Отопление', type: 'actuator', x: 650, y: 300, inPort: { x: 0, y: 38 }, outPort: { x: 175, y: 38 }, desc: 'Температура 22°C' },
    { id: 'node-6', name: 'Температура >', type: 'gate', x: 860, y: 190, inPort: { x: 0, y: 38 }, outPort: { x: 175, y: 38 }, desc: '26°C (Датчик)' }
  ];

  let connections = [
    { from: 'node-1', to: 'node-2' },
    { from: 'node-2', to: 'node-3' },
    { from: 'node-3', to: 'node-4' },
    { from: 'node-3', to: 'node-5' },
    { from: 'node-5', to: 'node-6' }
  ];

  let activeDragWire = null; // Temp wire while dragging mouse from port

  function spawnNode(template) {
    const newNodeId = `node-${Date.now()}`;
    const newX = 40 + (nodes.length % 4) * 210;
    const newY = 120 + (nodes.length % 3) * 110;
    nodes.push({
      id: newNodeId,
      name: template.name,
      type: template.type,
      x: newX,
      y: newY,
      inPort: { x: 0, y: 38 },
      outPort: { x: 175, y: 38 },
      desc: template.desc
    });
    renderNodes();
    renderSVGConnections();
  }

  function renderSVGConnections(activePulseProgress = 0) {
    let svgHTML = '';
    connections.forEach((conn, index) => {
      const fromNode = nodes.find(n => n.id === conn.from);
      const toNode = nodes.find(n => n.id === conn.to);
      if (!fromNode || !toNode) return;

      const x1 = fromNode.x + (fromNode.outPort ? fromNode.outPort.x : 175);
      const y1 = fromNode.y + (fromNode.outPort ? fromNode.outPort.y : 38);
      const x2 = toNode.x + (toNode.inPort ? toNode.inPort.x : 0);
      const y2 = toNode.y + (toNode.inPort ? toNode.inPort.y : 38);

      const dx = Math.abs(x2 - x1) * 0.5;
      const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

      svgHTML += `<path class="sh-conn-line" data-conn-index="${index}" d="${pathD}" stroke="rgba(242, 227, 148, 0.45)" stroke-width="3" fill="none" stroke-dasharray="4 4" style="cursor:pointer;" />`;

      if (activePulseProgress > 0) {
        const pulseX = x1 + (x2 - x1) * activePulseProgress;
        const pulseY = y1 + (y2 - y1) * activePulseProgress;
        svgHTML += `<circle cx="${pulseX}" cy="${pulseY}" r="6" fill="#10b981" filter="drop-shadow(0 0 8px #10b981)" />`;
        svgHTML += `<path d="${pathD}" stroke="#10b981" stroke-width="3" fill="none" stroke-dasharray="10 100" stroke-dashoffset="${-activePulseProgress * 100}" />`;
      }
    });

    if (activeDragWire) {
      const dx = Math.abs(activeDragWire.x2 - activeDragWire.x1) * 0.5;
      const dragD = `M ${activeDragWire.x1} ${activeDragWire.y1} C ${activeDragWire.x1 + dx} ${activeDragWire.y1}, ${activeDragWire.x2 - dx} ${activeDragWire.y2}, ${activeDragWire.x2} ${activeDragWire.y2}`;
      svgHTML += `<path d="${dragD}" stroke="#f2e394" stroke-width="3.5" fill="none" stroke-dasharray="6 6" filter="drop-shadow(0 0 10px #f2e394)" />`;
    }

    svgLayer.innerHTML = svgHTML;

    // Click wire line to remove connection
    svgLayer.querySelectorAll('.sh-conn-line').forEach(path => {
      path.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-conn-index'), 10);
        if (!isNaN(idx)) {
          connections.splice(idx, 1);
          renderSVGConnections(activePulseProgress);
        }
      });
    });
  }

  function renderNodes() {
    workspace.querySelectorAll('.sh-node').forEach(el => el.remove());

    nodes.forEach(nodeData => {
      const el = document.createElement('div');
      el.className = 'sh-node';
      el.id = nodeData.id;
      el.style.left = `${nodeData.x}px`;
      el.style.top = `${nodeData.y}px`;

      el.innerHTML = `
        <button class="sh-node-delete-btn" title="Удалить ноду">✕</button>
        <div class="sh-node-header">
          <span>${nodeData.name}</span>
          <span style="font-size:0.7rem; color:#10b981;">● ACTIVE</span>
        </div>
        <div class="sh-node-body">${nodeData.desc}</div>
        ${nodeData.inPort ? `<div class="sh-port sh-port-in" data-node="${nodeData.id}" title="Входной порт (Отпустите мышь здесь)"></div>` : ''}
        ${nodeData.outPort ? `<div class="sh-port sh-port-out" data-node="${nodeData.id}" title="Зажмите и тяните линию к другой ноде"></div>` : ''}
      `;

      workspace.appendChild(el);

      // Delete Node Button
      const delBtn = el.querySelector('.sh-node-delete-btn');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          nodes = nodes.filter(n => n.id !== nodeData.id);
          connections = connections.filter(c => c.from !== nodeData.id && c.to !== nodeData.id);
          renderNodes();
          renderSVGConnections();
        });
      }

      // DRAG-TO-CONNECT WIRING FROM PORT OUT
      const outPort = el.querySelector('.sh-port-out');
      if (outPort) {
        outPort.addEventListener('mousedown', (e) => {
          e.stopPropagation();
          e.preventDefault();

          const rect = workspace.getBoundingClientRect();
          const startX = nodeData.x + (nodeData.outPort ? nodeData.outPort.x : 175);
          const startY = nodeData.y + (nodeData.outPort ? nodeData.outPort.y : 38);

          activeDragWire = { x1: startX, y1: startY, x2: startX, y2: startY };
          renderSVGConnections();

          const onWireMove = (moveEv) => {
            const currentX = moveEv.clientX - rect.left;
            const currentY = moveEv.clientY - rect.top;
            activeDragWire.x2 = currentX;
            activeDragWire.y2 = currentY;
            renderSVGConnections();
          };

          const onWireUp = (upEv) => {
            document.removeEventListener('mousemove', onWireMove);
            document.removeEventListener('mouseup', onWireUp);

            // Check if dropped over another node's input port
            const targetEl = document.elementFromPoint(upEv.clientX, upEv.clientY);
            if (targetEl && targetEl.classList.contains('sh-port-in')) {
              const targetNodeId = targetEl.getAttribute('data-node');
              if (targetNodeId && targetNodeId !== nodeData.id) {
                const exists = connections.some(c => c.from === nodeData.id && c.to === targetNodeId);
                if (!exists) {
                  connections.push({ from: nodeData.id, to: targetNodeId });
                }
              }
            }

            activeDragWire = null;
            renderSVGConnections();
          };

          document.addEventListener('mousemove', onWireMove);
          document.addEventListener('mouseup', onWireUp);
        });
      }

      // Drag node position on canvas
      let isDragging = false;
      let startX, startY, initialNodeX, initialNodeY;

      el.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('sh-port') || e.target.classList.contains('sh-node-delete-btn')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialNodeX = nodeData.x;
        initialNodeY = nodeData.y;
        el.style.zIndex = 20;

        const onMouseMove = (moveEv) => {
          if (!isDragging) return;
          const dx = moveEv.clientX - startX;
          const dy = moveEv.clientY - startY;
          nodeData.x = Math.max(10, Math.min(workspace.clientWidth - 195, initialNodeX + dx));
          nodeData.y = Math.max(10, Math.min(workspace.clientHeight - 90, initialNodeY + dy));
          el.style.left = `${nodeData.x}px`;
          el.style.top = `${nodeData.y}px`;
          renderSVGConnections();
        };

        const onMouseUp = () => {
          isDragging = false;
          el.style.zIndex = 5;
          document.removeEventListener('mousemove', onMouseMove);
          document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
      });
    });
  }

  renderNodeLibrary();
  renderNodes();
  renderSVGConnections();

  const statusMsg = container.querySelector('#sh-scenario-status-msg');

  // Simulation & Graph Validation Handler
  let animTimer = null;
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      if (animTimer) clearInterval(animTimer);

      if (nodes.length === 0) {
        if (statusMsg) {
          statusMsg.style.color = '#ef4444';
          statusMsg.innerHTML = '✖ Ошибка: На холсте нет нод! Добавьте ноды из каталога справа.';
        }
        return;
      }

      // Graph validation logic
      let hasError = false;

      nodes.forEach(node => {
        const nodeEl = workspace.querySelector(`#${node.id}`);
        if (!nodeEl) return;

        nodeEl.classList.remove('sh-node-success', 'sh-node-error');
        const badge = nodeEl.querySelector('.sh-node-header span:last-child');

        const hasIn = connections.some(c => c.to === node.id);
        const hasOut = connections.some(c => c.from === node.id);

        let isValid = true;
        if (node.type === 'trigger' && !hasOut) isValid = false;
        if (node.type === 'actuator' && !hasIn) isValid = false;
        if (node.type === 'gate' && (!hasIn || !hasOut)) isValid = false;
        if (!hasIn && !hasOut) isValid = false;

        if (isValid) {
          nodeEl.classList.add('sh-node-success');
          if (badge) {
            badge.style.color = '#10b981';
            badge.textContent = '● ВАЛИДНО';
          }
        } else {
          hasError = true;
          nodeEl.classList.add('sh-node-error');
          if (badge) {
            badge.style.color = '#ef4444';
            badge.textContent = '✖ ОШИБКА СВЯЗИ';
          }
        }
      });

      if (!hasError) {
        if (statusMsg) {
          statusMsg.style.color = '#10b981';
          statusMsg.innerHTML = '✓ Сценарий валиден! Запущена симуляция выполнения...';
        }
        let progress = 0;
        animTimer = setInterval(() => {
          progress += 0.04;
          if (progress >= 1) {
            progress = 1;
            clearInterval(animTimer);
          }
          renderSVGConnections(progress);
        }, 30);
      } else {
        if (statusMsg) {
          statusMsg.style.color = '#ef4444';
          statusMsg.innerHTML = '✖ Ошибка в сценарии! Подсвеченные красным ноды требуют соединения портов.';
        }
        renderSVGConnections(0);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (animTimer) clearInterval(animTimer);
      nodes = [];
      connections = [];
      activeDragWire = null;
      renderNodes();
      renderSVGConnections(0);

      if (statusMsg) {
        statusMsg.style.color = '#c8d3cc';
        statusMsg.innerHTML = 'Все ноды сброшены. Добавьте новые ноды из каталога справа.';
      }
    });
  }
}

// 2. Interactive Architectural Floorplan Device Pins
function initSmartHomeFloorplan(container) {
  const floorplanWrap = container.querySelector('#sh-floorplan-app');
  if (!floorplanWrap) return;

  const roomTitle = floorplanWrap.querySelector('#sh-room-title');
  const roomTemp = floorplanWrap.querySelector('#sh-room-temp');
  const roomStatus = floorplanWrap.querySelector('#sh-room-status');

  const deviceData = {
    'lock': { title: 'Умный Замок (Прихожая)', temp: 'ЗАБЛОКИРОВАНО', status: 'Статус: Дверь закрыта • Защитный контур активирован' },
    'camera': { title: 'Камера Наблюдения (Холл)', temp: 'LIVE HD 1080p', status: 'Статус: Запись активна • Движения не обнаружено' },
    'thermostat': { title: 'Термостат (Гостиная)', temp: '22.0°C', status: 'Статус: Отопление включено • Целевая 22°C • Режим Авто' },
    'lamps': { title: 'Умное Освещение (Гостиная)', temp: '800 лм (80%)', status: 'Статус: Включено • Цветовая температура 4000K Warm' },
    'kettle': { title: 'Умный Чайник (Кухня)', temp: 'Вода 35% / 60°C', status: 'Статус: Режим поддержания температуры 60°C активен' }
  };

  const devicePins = floorplanWrap.querySelectorAll('.sh-device-pin');
  devicePins.forEach(pin => {
    pin.addEventListener('click', () => {
      const devKey = pin.getAttribute('data-device');
      const data = deviceData[devKey];
      if (data && roomTitle && roomTemp && roomStatus) {
        roomTitle.textContent = data.title;
        roomTemp.textContent = data.temp;
        roomStatus.textContent = data.status;
      }
    });
  });
}

// 3. 3D Smartwatch Simulator Module
function initSmartHomeWatch3D(container) {
  const watchApp = container.querySelector('#sh-watch-simulator-app');
  if (!watchApp) return;

  const displayContainer = watchApp.querySelector('#sh-watch-screen-display');
  const watchCounter = watchApp.querySelector('#sh-watch-counter');
  const watchTitle = watchApp.querySelector('#sh-watch-title-text');
  const watchDesc = watchApp.querySelector('#sh-watch-desc-text');
  const bezel = watchApp.querySelector('#sh-watch-bezel');
  const prevBtn = watchApp.querySelector('#sh-watch-prev');
  const nextBtn = watchApp.querySelector('#sh-watch-next');
  const galleryGrid = container.querySelector('#sh-watch-gallery-grid');

  const watchScreens = [
    {
      num: 1,
      badge: 'ОТПИЛЕНИЕ / НАГРЕВ',
      badgeColor: '#f2e394',
      val: '60°C',
      sub: 'Целевой нагрев чайника',
      accent: '#f2e394',
      progress: 60,
      footer: 'Уровень воды: 35%',
      title: '01. Выбор целевой температуры нагрева (40°C–100°C)',
      desc: 'Сегментное колесо калибровки целевого нагрева чайника от 0°C до 100°C с быстрыми метками 40°C, 60°C, 80°C и 100°C.'
    },
    {
      num: 2,
      badge: 'ДАТЧИК ВОДЫ',
      badgeColor: '#10b981',
      val: '21°C',
      sub: 'Текущая температура',
      accent: '#10b981',
      progress: 35,
      footer: 'Заполнение: 35% • ГОТОВ',
      title: '02. Уровень воды (35%) и запуск нагрева',
      desc: 'Дисплей индикации заполненности чайника (35% воды), температура 21°C и запуск кипячения.'
    },
    {
      num: 3,
      badge: 'СЦЕНАРИЙ',
      badgeColor: '#f2e394',
      val: 'Я Вернулся',
      valSize: '1.25rem',
      sub: 'Прихожая • Освещение',
      accent: '#10b981',
      progress: 100,
      footer: '● АКТИВИРОВАНО',
      title: '03. Быстрый запуск сценарного пресета',
      desc: 'Активация режима «Я вернулся» в одно касание к смарт-часам.'
    },
    {
      num: 4,
      badge: 'ТЕРМОСТАТ',
      badgeColor: '#f2e394',
      val: '22.5°C',
      sub: 'Гостиная зона',
      accent: '#f2e394',
      progress: 75,
      footer: 'Тёплый пол: Вкл (ON)',
      title: '04. Быстрый статус климат-контроля',
      desc: 'Удаленный мониторинг температуры в квартире с возможностью регулировки.'
    },
    {
      num: 5,
      badge: 'ПОДОГРЕВ',
      badgeColor: '#10b981',
      val: '60°C',
      sub: 'Поддержание тепла',
      accent: '#10b981',
      progress: 60,
      footer: 'Эко-режим активен',
      title: '05. Режим поддержания тепла (60°C)',
      desc: 'Статус поддержания заданной температуры 60°C с индикатором импульса.'
    },
    {
      num: 6,
      badge: 'НАГРЕВ ВОДЫ',
      badgeColor: '#f2e394',
      val: '80°C',
      sub: 'Горячая вода',
      accent: '#f2e394',
      progress: 80,
      footer: 'Уровень воды: 35%',
      title: '06. Горячая вода (80°C) и уровень 35%',
      desc: 'Контроль температуры текущего нагрева 80°C при 35% заполнения чайника.'
    },
    {
      num: 7,
      badge: 'КИПЯЧЕНИЕ',
      badgeColor: '#ef4444',
      val: '100°C',
      sub: 'Максимальный нагрев',
      accent: '#ef4444',
      progress: 100,
      footer: '🔥 Идёт кипячение...',
      title: '07. Режим мгновенного доведения до кипения',
      desc: 'Автоматическое доведение воды до кипения 100°C с уведомлением на запястье.'
    },
    {
      num: 8,
      badge: 'ПРЕДУПРЕЖДЕНИЕ',
      badgeColor: '#ef4444',
      val: '⚠️ МАЛО',
      valSize: '1.35rem',
      sub: 'Уровень воды < 15%',
      accent: '#ef4444',
      progress: 15,
      footer: 'Долейте воду в чайник',
      title: '08. Индикация порогового уровня воды',
      desc: 'Предупреждение о необходимости долива воды перед безопасным включением.'
    },
    {
      num: 9,
      badge: 'БЕЗОПАСНОСТЬ',
      badgeColor: '#10b981',
      val: '🔒 ЗАКРЫТО',
      valSize: '1.25rem',
      sub: 'Входная дверь',
      accent: '#10b981',
      progress: 100,
      footer: 'Охрана: АКТИВНА',
      title: '09. Статус умного замка прихожей',
      desc: 'Проверка защиты квартиры и блокировки дверей через смарт-часы.'
    },
    {
      num: 10,
      badge: 'ОСВЕЩЕНИЕ',
      badgeColor: '#f2e394',
      val: '800 лм',
      sub: 'Яркость света',
      accent: '#f2e394',
      progress: 80,
      footer: 'Тёплый свет 4000K',
      title: '10. Быстрая регулировка света на руке',
      desc: 'Управление плавной диммируемой подсветкой в одно движение.'
    },
    {
      num: 11,
      badge: 'МИКРОКЛИМАТ',
      badgeColor: '#10b981',
      val: '24.0°C',
      sub: 'Спальня',
      accent: '#10b981',
      progress: 70,
      footer: 'Ночной сценарий',
      title: '11. Мониторинг температуры спальни',
      desc: 'Автоматическое поддержание комфортных 24°C для здорового сна.'
    },
    {
      num: 12,
      badge: 'ПРЕСЕТ ВЕЧЕР',
      badgeColor: '#f2e394',
      val: 'ВЕЧЕР',
      valSize: '1.4rem',
      sub: 'Режим отдыха',
      accent: '#f2e394',
      progress: 100,
      footer: 'Свет: 15% • TV: ON',
      title: '12. Итоговый пульт управления Wearable UI',
      desc: 'Быстрый пульт бытового контроля умным домом на запястье.'
    }
  ];

  let currentIndex = 0;

  function renderWatchScreen(item) {
    if (!displayContainer) return;
    const dasharray = 515;
    const dashoffset = dasharray - (dasharray * item.progress) / 100;
    const fontStyle = item.valSize ? `font-size: ${item.valSize};` : '';

    displayContainer.innerHTML = `
      <div class="sh-watch-ui-display">
        <svg class="sh-watch-ui-svg" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="82" fill="none" stroke="rgba(242, 227, 148, 0.12)" stroke-width="7" />
          <circle cx="100" cy="100" r="82" fill="none" stroke="${item.accent}" stroke-width="7" 
            stroke-linecap="round"
            stroke-dasharray="${dasharray}"
            stroke-dashoffset="${dashoffset}"
            transform="rotate(-90 100 100)"
            style="transition: stroke-dashoffset 0.4s ease, stroke 0.4s ease;" />
        </svg>
        <div class="sh-watch-ui-content">
          <div class="sh-watch-ui-badge" style="color: ${item.badgeColor}">${item.badge}</div>
          <div class="sh-watch-ui-val" style="color: ${item.accent}; ${fontStyle}">${item.val}</div>
          <div class="sh-watch-ui-sub">${item.sub}</div>
          <div class="sh-watch-ui-footer" style="color: ${item.accent}">${item.footer}</div>
        </div>
      </div>
    `;
  }

  function updateWatchDisplay(idx) {
    currentIndex = (idx + watchScreens.length) % watchScreens.length;
    const item = watchScreens[currentIndex];
    
    renderWatchScreen(item);

    if (watchCounter) watchCounter.textContent = `Экран ${item.num} / 12`;
    if (watchTitle) watchTitle.textContent = item.title;
    if (watchDesc) watchDesc.textContent = item.desc;
    if (bezel) bezel.style.transform = `rotate(${currentIndex * 30}deg)`;

    if (galleryGrid) {
      const cards = galleryGrid.querySelectorAll('.sh-watch-gallery-card');
      cards.forEach((card, i) => {
        if (i === currentIndex) {
          card.classList.add('active');
        } else {
          card.classList.remove('active');
        }
      });
    }
  }

  // Populate gallery grid: raw rectangular mockup images with rounded corners
  if (galleryGrid) {
    galleryGrid.innerHTML = '';
    watchScreens.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = `sh-watch-gallery-card${index === 0 ? ' active' : ''}`;
      card.innerHTML = `
        <img src="/uploads/умный дом с нодовым редактором сценариев/мокапы/часы (${item.num}).png" alt="Экран ${item.num}" class="sh-watch-gallery-img">
      `;
      card.addEventListener('click', () => updateWatchDisplay(index));
      galleryGrid.appendChild(card);
    });
  }

  // Initial render
  updateWatchDisplay(0);

  if (prevBtn) prevBtn.addEventListener('click', () => updateWatchDisplay(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => updateWatchDisplay(currentIndex + 1));
  if (bezel) bezel.addEventListener('click', () => updateWatchDisplay(currentIndex + 1));
}

// 4. 18-Node Component 3D Floating Stage (Individual Card Cursor Tracking)
function initSmartHomeNodeDeck(container) {
  const stage = container.querySelector('#sh-3d-floating-stage');
  if (!stage) return;

  const floatCards = stage.querySelectorAll('.sh-3d-float-card');

  stage.addEventListener('mousemove', (e) => {
    floatCards.forEach(card => {
      const cardInner = card.querySelector('.sh-card-inner');
      if (!cardInner) return;

      const rect = card.getBoundingClientRect();
      const cardCenterX = rect.left + rect.width / 2;
      const cardCenterY = rect.top + rect.height / 2;

      const dx = e.clientX - cardCenterX;
      const dy = e.clientY - cardCenterY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = 320;

      if (dist < maxDist) {
        const factor = 1 - dist / maxDist;
        const tiltX = Math.max(-20, Math.min(20, (dy / 8) * -factor));
        const tiltY = Math.max(-20, Math.min(20, (dx / 8) * factor));
        cardInner.style.setProperty('--tilt-x', `${tiltX}deg`);
        cardInner.style.setProperty('--tilt-y', `${tiltY}deg`);
        cardInner.style.setProperty('--tilt-scale', `${1 + 0.12 * factor}`);
      } else {
        cardInner.style.setProperty('--tilt-x', '0deg');
        cardInner.style.setProperty('--tilt-y', '0deg');
        cardInner.style.setProperty('--tilt-scale', '1');
      }
    });
  });

  stage.addEventListener('mouseleave', () => {
    floatCards.forEach(card => {
      const cardInner = card.querySelector('.sh-card-inner');
      if (cardInner) {
        cardInner.style.setProperty('--tilt-x', '0deg');
        cardInner.style.setProperty('--tilt-y', '0deg');
        cardInner.style.setProperty('--tilt-scale', '1');
      }
    });
  });
}

// 5. Interactive Image Carousels for Section 06
function initSmartHomeCarousels(container) {
  const carousels = container.querySelectorAll('.sh-carousel-container');
  carousels.forEach((carousel) => {
    const track = carousel.querySelector('.sh-carousel-track');
    const slides = carousel.querySelectorAll('.sh-carousel-slide');
    const prevBtn = carousel.querySelector('.sh-carousel-prev');
    const nextBtn = carousel.querySelector('.sh-carousel-next');
    const dots = carousel.querySelectorAll('.sh-dot');

    if (!track || slides.length === 0) return;

    let currentIndex = 0;

    function goToSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;
      currentIndex = index;

      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      dots.forEach((dot, idx) => {
        if (idx === currentIndex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    if (prevBtn) {
      prevBtn.onclick = (e) => {
        e.stopPropagation();
        goToSlide(currentIndex - 1);
      };
    }

    if (nextBtn) {
      nextBtn.onclick = (e) => {
        e.stopPropagation();
        goToSlide(currentIndex + 1);
      };
    }

    dots.forEach((dot) => {
      dot.onclick = (e) => {
        e.stopPropagation();
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        if (!isNaN(idx)) goToSlide(idx);
      };
    });
  });
}

