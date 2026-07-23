# Lenis Smooth Scroll with Magnetic Snap and Friction Damping

## Overview
This design specification defines the implementation of a smooth scrolling system for project cards using Lenis Scroll, featuring vertical auto-centering magnetic snap and dynamic scroll friction/damping when project cards approach the vertical center of the viewport.

## Key Requirements
1. **Vertical Auto-Centering (Автодоведение к центру по вертикали)**: Automatically snap project cards (`.project-visual-item`) so their vertical center aligns with the viewport's vertical center (`window.innerHeight / 2`) when scrolling pauses or slows down.
2. **Scroll Slowdown near Center (Принудительное замедление прокрутки)**: Dynamically dampen/slow down wheel input velocity as a project card approaches the viewport center (reducing multiplier down to `0.3`), preventing fast runaway scrolling across multiple cards.
3. **Modal Isolation**: Gracefully pause Lenis scrolling when overlay modals (Experience Modal or Project Case Details Modal) are open, restoring full native scrolling within modal viewports.

## System Architecture

### 1. Library Dependencies
- **Library**: `Lenis` (v1.1.18) via CDN in `public/index.html`.
- **Script Tag**: `<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js"></script>` included before `app.js`.

### 2. Lenis Controller Initialization (`public/app.js`)
- Initialize global Lenis instance with config:
  ```js
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.5
  });
  ```
- Continuously drive Lenis in the `requestAnimationFrame` loop.

### 3. Dynamic Magnetic Friction & Damping (Замедление)
- On each scroll tick in `lenis.on('scroll')`:
  - Calculate distance $d$ from the center of each `.project-visual-item` to `viewportCenterY = window.innerHeight / 2`.
  - Identify closest card distance $d_{\min}$.
  - Proximity threshold radius $R = 280\text{px}$.
  - When $d_{\min} < R$:
    $$\text{proximityFactor} = 1 - \frac{d_{\min}}{R}$$
    $$\text{targetMultiplier} = 1.0 - \text{proximityFactor} \times (1.0 - 0.3)$$
    - `lenis.options.wheelMultiplier` dynamically scales down from `1.0` to `0.3` at exact center.
  - When $d_{\min} \ge R$:
    - `lenis.options.wheelMultiplier` resets to `1.0`.

### 4. Auto-Centering Magnetic Snap (Автодоведение)
- Detect when user wheel / touch activity stops using debounced scroll state & velocity check (`Math.abs(lenis.velocity) < 0.1`):
  - Find the target scroll position $Y_{\text{target}}$ for the nearest card:
    $$Y_{\text{target}} = \text{card.offsetTop} + \frac{\text{card.offsetHeight}}{2} - \frac{\text{window.innerHeight}}{2}$$
  - Trigger `lenis.scrollTo(Y_{\text{target}}, { duration: 0.85, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })`.
  - Prevent lock loops by setting a flag `isSnapping` during auto-centering.

### 5. Integration Hooks
- **Modal Triggering**:
  - In `openProjectModal()` and `openExperienceModal()`: call `lenis.stop()`.
  - In modal close handlers (`closeModal()`, `modal-close-btn` click): call `lenis.start()`.
- **Dashboard Pager Dots**:
  - Clicking on a pager dot calls `lenis.scrollTo(targetCardScrollY, { duration: 1.0 })`.

## Verification Plan
1. Test wheel scrolling through projects on desktop browser.
2. Confirm friction resistance kicks in near card centers (scroll feels heavy/sticky around center, preventing fast multi-card skipping).
3. Confirm auto-centering snaps cards precisely to screen center when scrolling stops.
4. Verify modal popups open and scroll normally inside their modal content area without Lenis interference.
5. Verify right-hand pager dots navigate smoothly to each project.
