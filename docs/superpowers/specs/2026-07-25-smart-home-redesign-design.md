# Design Specification: Smart Home Redesign & Interactive Low-Code System

**Date**: 2026-07-25  
**Project**: Smart Home with Visual Node Scenario Processor (`smart-home-interactive-system`)  
**Scope**: Complete ground-up redesign of the Smart Home project case study on the portfolio website. All other projects remain strictly untouched.

---

## 1. Executive Overview & Goals

The goal of this redesign is to transform the static Smart Home case study into a flagship, high-impact interactive web showcase. It leverages modern web design trends (Glassmorphism, Cyber-Obsidian aesthetic, Canvas micro-simulations, CSS 3D transforms, and interactive UI widgets) while staying 100% faithful to the user's bachelor thesis project assets (MIET 2026).

### Key Features Included
1. **Interactive Cyber-Bento Hero Section**: Editorial header, badges, and animated metric cards.
2. **Interactive Market Comparison & Authorization Dual-State Showcase**: Interactive tabs comparing ecosystems (Apple/Google Home vs IFTTT vs Node-RED vs Our Node Solution) and interactive login/registration preview.
3. **Live Drag-and-Drop Node Builder & Flow Simulator**: Canvas/SVG interactive workspace where visitors can drag nodes, connect ports with Bezier curves, and click "Run Simulation" to see pulse signals flow through the logic network.
4. **Interactive 2.5D Isometric Apartment Floorplan**: Interactive map with clickable room zones (Living Room, Kitchen, Bedroom, Bathroom) and device hotspots that toggle ambient lighting, temperature gauge, and device control widgets.
5. **Interactive 3D Smartwatch Simulator (Wearable UI Wheel)**: 3D watch casing with rotating bezel ring / crown allowing smooth cycling through all 12 uploaded smartwatch PNG screens (`часы (1..12).png`).
6. **Interactive Node Component Library Deck**: Bento grid showcasing all 18 node interface elements (`компоненты интерфейса/`) with hover 3D tilt and port descriptions.
7. **Core App Screens & Device Deep-Dive Showcase**: Grid of core application screens and deep-dive control widgets for Smart Lamp & Smart Kettle.
8. **Closing Thesis Defense Summary**: Executive conclusions and contact footer.

---

## 2. Visual Design & Theme System

* **Base Palette**: Cyber Obsidian (`#090D0A`), Deep Olive Dark Panel (`#131F18`), Glassmorphism overlay (`rgba(18, 31, 24, 0.75)` with `backdrop-filter: blur(16px)`).
* **Accent Colors**: Pale Neon Gold (`#F2E394`), Emerald Signal Green (`#10B981`), Logic Purple (`#A78BFA`), Amber Warning (`#F59E0B`).
* **Typography**: Primary font `Outfit` / `Inter`, monospace accents for node parameters.
* **Borders & Lighting**: Glowing border highlights (`border: 1px solid rgba(242, 227, 148, 0.25)`), dynamic drop-shadows, animated signal pulses.

---

## 3. Component Architecture & Technical Details

### 3.1 Data Source (`database/projects.json`)
The project object with `id: "smart-home-interactive-system"` will be completely replaced with clean, modular HTML blocks structured with dedicated custom data attributes and component containers (`data-smart-home-widget`).

### 3.2 Client Scripting (`public/app.js` & `public/style.css`)
Dedicated client-side initializer modules attached to project render events:

1. `initLiveNodeSimulator(container)`:
   * HTML5 Canvas / SVG workspace.
   * Draggable node cards (`Schedule Node`, `Temperature Sensor`, `IF > 20°C Gate`, `Smart Heater Relay`, `Smart Kettle`).
   * Dynamic Bezier connector drawing on mouse drag (`M x1 y1 C x1+dx y1, x2-dx y2, x2 y2`).
   * "Run Test" pulse animation engine: animates glowing glowing dot along path and triggers active glowing state on output nodes.

2. `initIsometricApartmentMap(container)`:
   * SVG/CSS 2.5D Isometric floorplan map.
   * Hotspot pins for Living Room (Lamps), Kitchen (Kettle/CO2), Bedroom (Thermostat), Entrance (Smart Locks).
   * Interactive click handlers to toggle room illumination states, light color picker, and temperature dial.

3. `initSmartwatch3DSimulator(container)`:
   * CSS 3D / Canvas interactive watch frame.
   * Crown drag / bezel rotation events.
   * Smooth screen slider switching through image array (`/uploads/умный дом с нодовым редактором сценариев/мокапы/часы (1..12).png`).

4. `initNodeComponentDeck(container)`:
   * Interactive bento grid for the 18 interface icons in `/uploads/.../компоненты интерфейса/`.
   * Category filter buttons (Triggers, Logic Gates, Actuators).
   * 3D Card tilt on hover (`transform: perspective(600px) rotateX(...) rotateY(...)`).

---

## 4. Asset Mapping & Verification

All files referenced will strictly use the existing uploaded asset paths under `/uploads/умный дом с нодовым редактором сценариев/`:
- **Cover Image**: `/uploads/умный дом с нодовым редактором сценариев/мокапы/все 3 основных экрана вместе.png`
- **3D Render**: `/uploads/умный дом с нодовым редактором сценариев/мокапы/нодовый редактор + сценарии.png`
- **Login Screens**: `экраны/экран входа (1).png`, `экраны/экран входа (2).png`
- **Core Screens**: `экраны/нодовый редактор.png`, `экраны/окно мониторинга.png`, `экраны/окно настройки.png`, `экраны/список сценариев.png`
- **Device Detail Screens**: `экраны/экран устройства (1).png`, `экраны/экран устройства (2).png`
- **Watch Screens**: `мокапы/часы (1).png` through `мокапы/часы (12).png`
- **18 Interface Components**: `компоненты интерфейса/Group 1000012472.png`, `Frame 137.png`, `Property 1=Variant5.png`, etc.

---

## 5. Risk Assessment & Controls

* **Scope Control**: Modifies ONLY `database/projects.json`, `public/app.js`, and `public/style.css` (scoped exclusively to `.smart-home-*` classes and project ID `smart-home-interactive-system`).
* **Performance**: All canvas animations use `requestAnimationFrame` with passive event listeners and lazy initialization (only runs when the project modal/case study is open).

---

## 6. Verification Plan

1. Verify JSON validity of `database/projects.json`.
2. Start server (`node server.js`).
3. Open portfolio site, navigate to Smart Home project modal/page.
4. Verify node simulator drag-and-drop & wire connection.
5. Verify apartment floorplan room clicks & light toggles.
6. Verify 3D smartwatch bezel rotation & 12-screen switching.
7. Verify 18-node component grid filtering & 3D tilt effects.
8. Verify no console errors or regressions on other projects.
