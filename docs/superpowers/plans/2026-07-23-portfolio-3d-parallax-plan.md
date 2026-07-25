# Portfolio 3D & Parallax Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate procedural organic 3D WebGL microorganisms, floating particle cloud, liquid card shaders, depth parallax, interactive 3D model viewport inside case studies, and fix missing contact modal & scroll-snap bugs.

**Architecture:** Use Three.js via CDN for high-performance WebGL rendering. Create a procedural vertex-deformed sphere system reacting to mouse and scroll color lerps, custom WebGL plane shaders for card hover effects, and full HTML/JS modal repair.

**Tech Stack:** Three.js (v0.160+), Vanilla HTML5, CSS3 Variables & 3D Transforms, Express.js Node backend, Playwright testing.

## Global Constraints

- Tech Stack: Vanilla JS (ES Modules), HTML5, CSS3, Express.js, Three.js.
- Clean 60 FPS performance on desktop and mobile.
- Exact file paths: `public/index.html`, `public/app.js`, `public/style.css`, `server.js`.

---

### Task 1: HTML Markup & Three.js CDN Integration & Contacts Modal

**Files:**
- Modify: [index.html](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/index.html)
- Modify: [style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css)

**Interfaces:**
- Consumes: Header navigation triggers `[data-modal="contact"]`.
- Produces: `<canvas id="bg-3d-canvas">` element for Three.js engine and `<div class="info-overlay-modal" id="contacts-modal">`.

- [ ] **Step 1: Include Three.js CDN in index.html head**

Add Three.js script to `<head>` of [index.html](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/index.html):
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
```

- [ ] **Step 2: Add WebGL Canvas container for 3D background**

Replace or add inside `#background-blobs` in [index.html](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/index.html):
```html
<canvas id="bg-3d-canvas" class="bg-3d-canvas"></canvas>
```

- [ ] **Step 3: Add Contacts Overlay Modal HTML**

Add `#contacts-modal` before `</body>` in [index.html](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/index.html):
```html
<div class="info-overlay-modal" id="contacts-modal">
  <button class="info-modal-close hoverable" aria-label="Закрыть">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  </button>
  <div class="modal-content">
    <div class="info-grid">
      <div class="info-column-left">
        <span class="info-label">Даниил Щербинин</span>
        <h2 class="info-section-title">Контакты</h2>
        <p class="contact-modal-lead">Открыт для новых проектов в области 3D-дизайна, моушн-графики, проектирования приложений на UE5 и визуальных кейсов.</p>
        <div class="contact-cards-grid">
          <a href="https://t.me/Saske_2k18" target="_blank" class="contact-modal-card hoverable">
            <span class="contact-card-label">Telegram</span>
            <span class="contact-card-value">@Saske_2k18</span>
          </a>
          <a href="mailto:shcherbinindaniil@gmail.com" class="contact-modal-card hoverable">
            <span class="contact-card-label">Email</span>
            <span class="contact-card-value">shcherbinindaniil@gmail.com</span>
          </a>
          <a href="tel:+79029397362" class="contact-modal-card hoverable">
            <span class="contact-card-label">Телефон</span>
            <span class="contact-card-value">+7 (902) 939-73-62</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</div>
```

- [ ] **Step 4: Fix scroll-snap CSS in style.css**

Remove `scroll-snap-type` from `html` and `body` in [style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css), scoping it cleanly to `.projects-visual-list`.

---

### Task 2: Implement Procedural 3D Organic Microorganisms Background Engine

**Files:**
- Modify: [app.js](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/app.js)
- Modify: [style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css)

**Interfaces:**
- Consumes: `#bg-3d-canvas` DOM element, project `accentHex` and `bgHex` from `PROJECT_THEMES`.
- Produces: `init3DBackground()`, `update3DTheme(accentHex, bgHex)`.

- [ ] **Step 1: Add Canvas CSS rules in style.css**

```css
.bg-3d-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1;
  pointer-events: none;
}
```

- [ ] **Step 2: Implement init3DBackground in app.js**

Build Three.js scene with a deformed organic sphere mesh using procedural vertex wave deformation, point particles, ambient and directional lights, and animation loop with camera mouse movement damping.

- [ ] **Step 3: Connect update3DTheme to IntersectionObserver**

In `setupVisualSnapObserver()` inside `app.js`, call `update3DTheme(theme.accentHex, theme.bgHex)` whenever the centered project changes.

---

### Task 3: Interactive 3D Card Hover Tilt, Depth Parallax & Liquid Wave Effect

**Files:**
- Modify: [app.js](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/app.js)
- Modify: [style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css)

**Interfaces:**
- Consumes: `.project-visual-column` and `.project-3d-stage` elements.
- Produces: Enhanced mouse 3D multi-layer depth tilt with CSS perspective and glowing dynamic accent borders.

- [ ] **Step 1: Update setup3DTilt in app.js for multi-layer depth parallax**

Calculate normalized mouse position `(xPercent, yPercent)` and apply `transform: perspective(1000px) rotateX(...) rotateY(...) scale3d(...)` while shifting internal child elements (`.project-visual-img`, `.project-title`) along the Z-axis.

- [ ] **Step 2: Add 3D card CSS variables & styling in style.css**

```css
.project-3d-stage {
  transform-style: preserve-3d;
  transition: transform 0.15s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}
.project-3d-panel {
  transform: translateZ(30px);
  box-shadow: 0 30px 60px rgba(0,0,0,0.5), 0 0 40px var(--accent-color);
}
```

---

### Task 4: Interactive 3D Model Viewer in Project Details Modal

**Files:**
- Modify: [app.js](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/app.js)
- Modify: [style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css)

**Interfaces:**
- Consumes: Project modal rendering container `.modal-body`.
- Produces: `render3DModelViewer(container)` displaying an interactive 3D WebGL mesh viewer with mouse orbit rotation and wireframe toggle buttons.

- [ ] **Step 1: Implement render3DModelViewer function in app.js**

Add Three.js WebGL canvas inside 3D project case study blocks with interactive mouse drag rotation, zoom, and wireframe mesh toggle controls.

- [ ] **Step 2: Style 3D model viewport container in style.css**

```css
.case-3d-viewport {
  width: 100%;
  height: 420px;
  border-radius: 16px;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid var(--border-muted);
  position: relative;
  overflow: hidden;
}
```

---

### Task 5: Empirical Verification & Playwright Testing

**Files:**
- Test: `C:\Users\shche\.gemini\antigravity\brain\eb93ebba-9fd7-4eba-8ef6-9b5af9b77f37\scratch\playwright_audit.js`

- [ ] **Step 1: Execute Playwright script to verify navigation and 3D canvas**

Run: `node run.js C:\Users\shche\.gemini\antigravity\brain\eb93ebba-9fd7-4eba-8ef6-9b5af9b77f37\scratch\playwright_audit.js` inside `C:\Users\shche\.gemini\antigravity\builtin\skills\playwright-skill`.
Expected: `No page errors detected!`, `#contacts-modal` verified, screenshots captured.
