# Custom Kinematics Physics RAF Engine for Dynamic Center Friction

## Overview
This design specification details the architecture for Option A: a custom 60/120 FPS Kinematics Engine written on `requestAnimationFrame`. This engine replaces third-party scroll event handlers on the main page to provide direct, mathematically precise momentum decay and heavy friction slowdown when project cards enter a vertical 40% viewport height zone around the screen center, without any auto-centering snapping.

## Problem Statement
Standard scroll libraries (such as Lenis) accumulate wheel momentum into an internal buffer (`targetScroll`). Modifying multipliers on the fly scales new wheel inputs, but leaves previously accumulated momentum uninhibited, causing cards to float past the screen center unless sharp pixel jumps (`immediate: true`) are forced.

## Design Architecture

### 1. Kinematics Scroll Loop (60/120 FPS RAF)
- State variables:
  - `targetY`: Target vertical scroll position.
  - `currentY`: Current interpolated scroll position (`window.scrollY`).
  - `velocity`: Remaining scroll delta (`targetY - currentY`).
  - `lerpRate`: Smooth interpolation factor (`0.09`).

```javascript
function scrollLoop() {
  if (!isModalOpen) {
    const diff = targetY - currentY;
    if (Math.abs(diff) > 0.1) {
      currentY += diff * lerpRate;
      window.scrollTo(0, currentY);
    }
  }
  requestAnimationFrame(scrollLoop);
}
```

### 2. Direct Momentum Decay in 40% Viewport Height Zone
- Intercept `wheel` events on `window` (`{ passive: false }`):
  - Skip if any modal is open (`document.body.classList.contains('modal-open')`).
  - Find distance $d$ from the nearest `.project-visual-item` center to `viewportCenterY = window.innerHeight / 2`.
  - Resistance radius $R = \text{window.innerHeight} \times 0.40$.
  - When $d < R$:
    $$\text{proximity} = 1 - \frac{d}{R}$$
    $$\text{frictionFactor} = \max\left(0.03, (1 - \text{proximity})^{2.2}\right)$$
    - Scale incoming wheel delta:
      $$\text{deltaY} = e.\text{deltaY} \times \text{frictionFactor}$$
      $$\text{targetY} += \text{deltaY}$$
    - **Momentum Decay**: Directly dampen existing accumulated momentum:
      $$\text{targetY} = \text{currentY} + (\text{targetY} - \text{currentY}) \times \text{frictionFactor}$$
  - When $d \ge R$:
    $$\text{targetY} += e.\text{deltaY}$$

### 3. Features & Constraints
- **Auto-Centering Snap**: 100% disabled/removed. Cards stop exactly where the user leaves them.
- **Modal Isolation**: When a modal is open (`modal-open` class present), `targetY` is updated to match `window.scrollY` and physics calculations on the main window are bypassed. Modal content containers with `overflow-y: auto` scroll natively.

## Verification Plan
1. Test slow and fast mouse wheel scrolling.
2. Confirm card velocity heavily slows down ("heavy clay/viscous" feel) near center.
3. Confirm no auto-snap occurs when user releases wheel.
4. Verify inner modal scrolling operates without interference.
