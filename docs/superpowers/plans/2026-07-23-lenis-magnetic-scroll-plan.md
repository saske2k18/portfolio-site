# Lenis Smooth Scroll with Magnetic Snap and Friction Damping Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate Lenis smooth scrolling with magnetic vertical auto-centering and dynamic friction slowdown (reducing wheel multiplier down to 0.3) for project cards in the portfolio website.

**Architecture:** Include Lenis library via CDN script tag, initialize the Lenis controller in `public/app.js`, attach a scroll event handler that dynamically calculates distance from project cards to viewport center, scales `wheelMultiplier` down to 0.3 within proximity zone (±280px), triggers smooth auto-centering snap on scroll stop, and hooks modal open/close functions to pause/resume Lenis.

**Tech Stack:** JavaScript (ES6+), HTML5, CSS3, Lenis Scroll (v1.1.18).

## Global Constraints
- Lenis library version: `1.1.18`
- Proximity radius: `280px`
- Wheel multiplier at center: `0.3` (normal: `1.0`)
- Auto-centering animation duration: `0.85s`

---

### Task 1: Add Lenis CDN Script to index.html

**Files:**
- Modify: [public/index.html](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/index.html)

**Interfaces:**
- Produces: `window.Lenis` constructor global.

- [ ] **Step 1: Inspect script inclusion area in index.html**

Verify location in `<head>` or before `<script type="module" src="app.js"></script>`.

- [ ] **Step 2: Add Lenis script tag to index.html**

In `public/index.html`, add:
```html
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js"></script>
```
right before `<script type="module" src="app.js"></script>`.

- [ ] **Step 3: Commit**

```bash
git add public/index.html
git commit -m "feat: add Lenis scroll library script tag"
```

---

### Task 2: Implement Lenis Scroll Engine, Friction Damping, Snap, and Modal Hooks in app.js & style.css

**Files:**
- Modify: [public/style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css)
- Modify: [public/app.js](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/app.js)

**Interfaces:**
- Consumes: `window.Lenis` constructor from Task 1.
- Produces: `window.lenis` instance, magnetic friction damping, auto-centering snap, modal scroll isolation.

- [ ] **Step 1: Add CSS scroll fixes for Lenis in style.css**

Ensure `html.lenis, body.lenis` styles permit Lenis smooth scrolling without layout breaks or native smooth-scroll conflicts:
```css
html.lenis, html.lenis body {
  height: auto;
}
.lenis.lenis-smooth {
  scroll-behavior: auto !important;
}
.lenis.lenis-smooth [data-lenis-prevent] {
  overscroll-behavior: contain;
}
.lenis.lenis-stopped {
  overflow: hidden;
}
```

- [ ] **Step 2: Initialize Lenis and RAF loop in app.js**

In `public/app.js`, add `initLenis()` function:
```javascript
let lenis = null;
let isSnapping = false;
let snapTimeout = null;

function initLenis() {
  if (typeof Lenis === 'undefined') return;

  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.5
  });

  window.lenis = lenis;

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  setupLenisMagneticEffects();
}
```

- [ ] **Step 3: Implement setupLenisMagneticEffects() in app.js**

Add dynamic friction damping and auto-centering snap logic:
```javascript
function setupLenisMagneticEffects() {
  if (!lenis) return;

  lenis.on('scroll', (e) => {
    const visualItems = document.querySelectorAll('.project-visual-item');
    if (visualItems.length === 0) return;

    const viewportCenterY = window.innerHeight / 2;
    let minDistance = Infinity;
    let closestItem = null;
    let closestTargetY = 0;

    visualItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const itemCenterY = rect.top + rect.height / 2;
      const dist = Math.abs(itemCenterY - viewportCenterY);

      if (dist < minDistance) {
        minDistance = dist;
        closestItem = item;
        // Calculate document target Y position to align card center with viewport center
        closestTargetY = window.scrollY + rect.top + rect.height / 2 - viewportCenterY;
      }
    });

    // 1. Dynamic Friction Damping (Slowdown near center down to 0.3)
    const R = 280; // Proximity radius in px
    if (minDistance < R) {
      const proximityFactor = 1 - (minDistance / R); // 0 at edge, 1 at center
      // Scale wheelMultiplier from 1.0 down to 0.3 at exact center
      lenis.options.wheelMultiplier = 1.0 - proximityFactor * (1.0 - 0.3);
    } else {
      lenis.options.wheelMultiplier = 1.0;
    }

    // 2. Auto-Centering Magnetic Snap when scrolling stops
    if (!isSnapping) {
      clearTimeout(snapTimeout);
      snapTimeout = setTimeout(() => {
        if (closestItem && minDistance > 5 && minDistance < R && Math.abs(lenis.velocity) < 0.2) {
          isSnapping = true;
          lenis.scrollTo(closestTargetY, {
            duration: 0.85,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            onComplete: () => {
              isSnapping = false;
            }
          });
        }
      }, 120);
    }
  });
}
```

- [ ] **Step 4: Update pager dot navigation to use lenis.scrollTo**

Update pager dot click handler in `renderProjects()` to call `lenis.scrollTo` when available:
```javascript
dot.addEventListener('click', () => {
  const visualItems = document.querySelectorAll('.project-visual-item');
  if (visualItems[idx]) {
    if (lenis) {
      const rect = visualItems[idx].getBoundingClientRect();
      const targetY = window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
      lenis.scrollTo(targetY, { duration: 1.0 });
    } else {
      visualItems[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
});
```

- [ ] **Step 5: Add lenis.stop() and lenis.start() hooks for modals**

In modal opening functions (`openProjectModal`, `openExperienceModal`), add `if (lenis) lenis.stop();`.
In modal closing functions (`closeModal`, `info-modal-close`, `modal-close-btn`), add `if (lenis) lenis.start();`.

- [ ] **Step 6: Invoke initLenis() on DOMContentLoaded / App init**

Ensure `initLenis()` is called in the initialization section of `app.js`.

- [ ] **Step 7: Commit**

```bash
git add public/style.css public/app.js
git commit -m "feat: implement Lenis magnetic auto-centering snap and friction damping"
```

---

### Task 3: Manual & Empirical Verification

- [ ] **Step 1: Check website loading and console errors**

Run a local test server if needed or test syntax in browser. Verify no JS error on startup.

- [ ] **Step 2: Verify magnetic friction slowdown near vertical center**

Test wheel scrolling. Confirm scroll speed slows down when approaching card center (`wheelMultiplier` drops to 0.3).

- [ ] **Step 3: Verify auto-centering snap**

Stop scrolling near a card. Confirm card smoothly snaps to exact vertical center.

- [ ] **Step 4: Verify modal isolation**

Open experience/project modal. Confirm Lenis is paused and modal content scrolls normally.

- [ ] **Step 5: Final Commit**

```bash
git add .
git commit -m "chore: complete Lenis magnetic scroll implementation and verification"
```
