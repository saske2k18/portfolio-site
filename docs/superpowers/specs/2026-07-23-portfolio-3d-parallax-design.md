# Design Specification: Interactive 3D & Parallax Experience for Portfolio Site

**Date:** 2026-07-23  
**Status:** Approved by User  
**Target Codebase:** `d:\Portfolio_site — копия`  

---

## 1. Overview & Objectives

The goal of this enhancement is to transform the existing portfolio website into a high-impact, premium multimedia showcase featuring interactive 3D graphics and deep parallax mechanics. The website represents Daniil Shcherbinin, a multimedia designer specializing in 3D graphics, motion design, and architectural visualization.

### Key Deliverables:
1. **Interactive WebGL Background Scene (Three.js):** Procedural 3D organic microorganisms / bio-spheres with vertex noise deformation, floating ambient micro-particles, and smooth theme-color transitions upon project scroll.
2. **Interactive 3D Card Shaders & Depth Parallax:** Liquid ripple shader effect on hover and multi-plane depth parallax for project preview cards.
3. **Scroll Parallax & UI/UX Optimization:** Clean scroll-snap alignment, removal of double snap bugs, and smooth fade/slide transitions for fixed project metadata.
4. **Interactive 3D Viewer inside Case Studies:** Three.js / WebGL 3D model viewport embedded in project detail modals for hands-on 360-degree inspection of 3D assets.
5. **Bug Fixes:** Full implementation of missing `#contacts-modal` overlay, header navigation link binding, and mobile contrast improvements.

---

## 2. Architecture & Components

```
┌────────────────────────────────────────────────────────────────────────┐
│                          SITE HEADER & NAV                             │
└────────────────────────────────────────────────────────────────────────┘
┌───────────────────────────────┬────────────────────────────────────────┐
│ FIXED LEFT PANEL              │ RIGHT SCROLLING GALLERY                │
│ • Category & Title            │ • WebGL Liquid 3D Project Cards        │
│ • Dynamic Text Crossfade      │ • Depth Parallax Layers                │
│ • Active Theme Accent Color   │ • Vertical Pager Dots Indicator        │
└───────────────────────────────┴────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────────────────┐
│ BACKGROUND WEBGL CANVAS (#bg-3d-canvas)                                │
│ • Procedural Organic 3D Microorganisms (Noise Deformation Sphere)      │
│ • Ambient Glowing Particle Cloud                                       │
│ • Lerp Color Transitions (accentHex / bgHex)                           │
│ • Interactive Mouse Follow & Damping                                   │
└────────────────────────────────────────────────────────────────────────┘
```

### Component Details

#### A. Three.js Background Canvas (`#bg-3d-canvas`)
- **Canvas Element:** Fixed position `<canvas id="bg-3d-canvas">` placed inside `.background-blobs` behind UI elements.
- **3D Geometry:** Subdivided high-density sphere (`IcosahedronGeometry`) with procedural Simplex/Perlin noise vertex displacement to create pulsing, breathing organic 3D microorganisms.
- **Particles:** 300+ glowing 3D point sprites orbiting the central organic forms.
- **Theme Binding:** Intersects with `setupVisualSnapObserver()` in `app.js`. Color uniforms morph smoothly via `THREE.Color.lerp()` to match active project `accentHex` and `bgHex`.
- **Interactivity:** Mouse motion rotates the camera view subtly; clicking or hovering accelerates vertex vibration.

#### B. Project Cards (`.project-visual-item`)
- **Shader Effects:** Custom WebGL fragment shader for liquid ripple distortion triggered on mouse hover (`pointermove`).
- **Depth Parallax:** Mouse position updates CSS 3D matrix offsets (`translateZ`, `rotateX`, `rotateY`) on separate child elements (`.project-visual-img`, `.project-title`, `.project-category`).

#### C. Project Details Modal (`#project-modal`)
- **Interactive 3D Model Viewer:** Dedicated WebGL canvas rendering a 3D model (e.g. Cologne Cathedral / Architectural assets) with orbit controls (`OrbitControls`) for 360-degree rotation and zoom.
- **Case Study Parallax:** Scroll-driven subtle vertical displacement for editorial images and bento grid elements inside the modal content viewport.

#### D. Contacts Modal (`#contacts-modal`)
- **HTML Structure:** Fully realized `#contacts-modal` slide-in panel in `index.html`.
- **Content:** Direct links to Telegram (`@Saske_2k18`), Email (`shcherbinindaniil@gmail.com`), phone, location, and interactive contact action cards.

---

## 3. Technical Stack & Dependencies

- **Frontend Core:** Vanilla HTML5, CSS3, ES Modules JavaScript.
- **3D Engine:** Three.js (`three.min.js` v0.160+ loaded via CDN).
- **Backend:** Node.js + Express (`server.js`), static database (`database/projects.json`), file upload API (`/api/upload`).
- **Performance:** 60 FPS target with automatic resolution scaling and particle count reduction for low-power GPUs/mobile devices.

---

## 4. Verification & Testing Plan

1. **Functional Verification:**
   - Verify server launches on `http://localhost:3000`.
   - Test header navigation ("Проекты", "Опыт", "Контакты") to confirm `#contacts-modal` and `#experience-modal` open and close smoothly.
   - Confirm scroll snapping operates smoothly without double snap stuttering.
2. **WebGL & 3D Testing:**
   - Inspect `#bg-3d-canvas` in Chrome DevTools to ensure Three.js context initializes without WebGL errors.
   - Verify color lerping between project transitions.
   - Test hover liquid distortion and tilt parallax on project cards.
3. **Responsive & Performance Testing:**
   - Test on Desktop (1920x1080) and Mobile (375x667) viewports using Playwright automated scripts.
