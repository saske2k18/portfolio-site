# Custom Kinematics Physics RAF Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a custom 60/120 FPS Kinematics Physics RAF scroll engine in `public/app.js` that directly dampens accumulated scroll momentum and wheel input when project cards enter a vertical 40% viewport height zone around the screen center, with zero auto-centering snap.

**Architecture:** Remove Lenis scroll event handlers from `public/index.html` and `public/app.js`. Implement a custom `requestAnimationFrame` lerp loop (`currentY += (targetY - currentY) * lerpRate`) that intercepts `wheel` events on `window`. When a card is within $R = \text{window.innerHeight} \times 0.40$ from screen center, apply dynamic non-linear friction scaling to both incoming wheel deltas AND existing accumulated velocity.

**Tech Stack:** JavaScript (ES6+), HTML5, CSS3, `requestAnimationFrame`.

## Global Constraints
- Friction radius: `40%` of vertical viewport height (`window.innerHeight * 0.40`)
- Minimum friction factor at exact center: `0.03`
- Lerp rate for smooth animation: `0.09`
- Auto-centering snap: Completely disabled (0 snap calls)

---

### Task 1: Remove Lenis Library Script and Clean Legacy Lenis Hooks

**Files:**
- Modify: [public/index.html](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/index.html)
- Modify: [public/style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css)

- [ ] **Step 1: Remove Lenis CDN script tag from index.html**

Remove:
```html
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js"></script>
```

- [ ] **Step 2: Clean Lenis CSS overrides from style.css**

Replace Lenis helper block in `public/style.css` with clean native scroll styles:
```css
html, body {
  scroll-behavior: auto;
}
```

- [ ] **Step 3: Commit**

```bash
git add public/index.html public/style.css
git commit -m "refactor: remove Lenis library dependency"
```

---

### Task 2: Implement Custom Kinematics Physics RAF Engine in app.js

**Files:**
- Modify: [public/app.js](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/app.js)

**Interfaces:**
- Consumes: `.project-visual-item` DOM elements.
- Produces: Smooth 60/120 FPS custom physics scrolling with 40% viewport center momentum damping.

- [ ] **Step 1: Define state variables and RAF loop in app.js**

```javascript
let targetY = window.scrollY;
let currentY = window.scrollY;
let isPhysicsActive = true;

function initCustomPhysicsEngine() {
  targetY = window.scrollY;
  currentY = window.scrollY;

  // Sync targetY on native touch/keyboard scroll events
  window.addEventListener('scroll', () => {
    if (Math.abs(window.scrollY - currentY) > 50) {
      targetY = window.scrollY;
      currentY = window.scrollY;
    }
  }, { passive: true });

  function physicsLoop() {
    if (!document.body.classList.contains('modal-open') && isPhysicsActive) {
      const diff = targetY - currentY;
      if (Math.abs(diff) > 0.05) {
        currentY += diff * 0.09;
        window.scrollTo(0, currentY);
      } else {
        currentY = targetY;
      }
    } else {
      targetY = window.scrollY;
      currentY = window.scrollY;
    }
    requestAnimationFrame(physicsLoop);
  }
  requestAnimationFrame(physicsLoop);

  setupKinematicFrictionEvents();
}
```

- [ ] **Step 2: Implement setupKinematicFrictionEvents() in app.js**

```javascript
function setupKinematicFrictionEvents() {
  window.addEventListener('wheel', (e) => {
    if (document.body.classList.contains('modal-open')) return;

    const visualItems = document.querySelectorAll('.project-visual-item');
    if (!visualItems.length) return;

    const viewportCenterY = window.innerHeight / 2;
    const R = window.innerHeight * 0.40;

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

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    if (minDistance < R) {
      const proximity = 1 - (minDistance / R); // 0 at 40% boundary, 1 at center
      const factor = Math.max(0.03, Math.pow(1 - proximity, 2.2));

      // 1. Scale incoming wheel delta
      const scaledDelta = deltaY * factor;

      // 2. Direct momentum decay on existing velocity gap
      const remainingVelocity = targetY - currentY;
      targetY = currentY + (remainingVelocity * factor) + scaledDelta;
    } else {
      targetY += deltaY;
    }

    // Clamp targetY to valid scroll bounds
    targetY = Math.max(0, Math.min(maxScroll, targetY));
  }, { passive: false });
}
```

- [ ] **Step 3: Update pager dot click handler to animate targetY**

```javascript
dot.addEventListener('click', () => {
  const visualItems = document.querySelectorAll('.project-visual-item');
  if (visualItems[idx]) {
    const rect = visualItems[idx].getBoundingClientRect();
    const itemTargetY = window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
    targetY = Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, itemTargetY));
  }
});
```

- [ ] **Step 4: Invoke initCustomPhysicsEngine() on DOMContentLoaded**

Call `initCustomPhysicsEngine()` inside `DOMContentLoaded` in `app.js`.

- [ ] **Step 5: Commit**

```bash
git add public/app.js
git commit -m "feat: implement custom kinematics physics RAF engine with 40% center momentum decay"
```

---

### Task 3: Manual & Empirical Verification

- [ ] **Step 1: Verify JS compilation**
Run `node -c public/app.js` and confirm 0 syntax errors.

- [ ] **Step 2: Verify wheel slowdown**
Test wheel scrolling. Confirm scrolling becomes extremely heavy ("viscous") inside the 40% screen center zone regardless of wheel speed.

- [ ] **Step 3: Verify zero auto-snap**
Stop wheeling near center. Confirm position stays exactly where scrolling stopped (no auto-snap).

- [ ] **Step 4: Verify modal scrolling**
Open experience and project detail modals. Confirm inner modal content scrolls natively without interference.
