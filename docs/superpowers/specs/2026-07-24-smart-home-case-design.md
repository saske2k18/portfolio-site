# Design Spec: Smart Home with Node-Based Scenario Editor Case Study

**Date**: 2026-07-24  
**Project ID**: `smart-home-interactive-system`  
**Target Scope**: Add new project entry to `database/projects.json` and configure `PROJECT_THEMES` in `public/app.js` without altering any existing projects.

---

## 1. Overview & Objective

The goal is to create a breakthrough, high-impact case study for the **"Smart Home with Node-Based Scenario Editor"** (Умный дом с нодовым редактором сценариев) bachelor project (MIET 2026) on the user's portfolio site.

### Key Guidelines & Guardrails
- **Color Scheme**: Dark Olive background (`#121b14` / `#17231b`) with soft pale yellow accents (`#f2e394` / `#e6d385`) and subtle golden-yellow glow glassmorphism borders.
- **Zero Regression**: Do NOT modify, edit, or delete any existing project entries in `database/projects.json` or existing styles for other projects.
- **Asset Utilization**: Maximize usage of all uploaded assets across the 3 subdirectories (`мокапы`, `экраны`, `компоненты интерфейса`) and the presentation PDF (`умный_дом_презентация.pptx.pdf`).

---

## 2. Design System & Theme Configuration

### Theme Specification (`smart-home-interactive-system`)
- **`bgHex`**: `#131f18` (Dark Olive)
- **`accentHex`**: `#f2e394` (Soft Pale Yellow)
- **`fontClass`**: `font-display-outfit`
- **`isDark`**: `true`

### Color Swatches for UI Section
1. **Dark Olive Glass** (`#131f18` / `#1a2920`) — Background & Card base
2. **Deep Emerald Slate** (`#0e1712`) — Secondary container background
3. **Soft Pale Yellow** (`#f2e394`) — Primary accent, titles, highlights
4. **Muted Gold / Cream** (`#e8db7d`) — Secondary text, tags, active node borders

---

## 3. Structural Breakdown & Content Blocks

The project entry in `database/projects.json` will contain the following structured blocks:

### Block 1: Editorial Intro Header
- **Label**: `БАКАЛАВРСКАЯ РАБОТА • МИЭТ 2026 • UX/UI & LOW-CODE`
- **Title**: `УМНЫЙ ДОМ С НОДОВЫМ РЕДАКТОРОМ СЦЕНАРИЕВ`
- **Lead Text**: Detailed narrative introducing the smart home ecosystem, low-code visual programming interface, and multi-device interaction (Web, Mobile, Smartwatch).

### Block 2: Ecosystem Metrics Grid
- **Card 1**: `3 ЭКРАНА` — Главный интерфейс, мониторинг и редактор сценариев
- **Card 2**: `LOW-CODE` — Визуальный граф нод для построения автоматизаций
- **Card 3**: `12 ЭКРАНОВ` — Адаптивный интерфейс для смарт-часов (Wearable UI)
- **Card 4**: `0.1 сек` — Скорость отклика датчиков и выполнения триггеров

### Block 3: High-Res Screens Showcase
- Grid displaying `все 3 основных экрана вместе.png`, `экраны/нодовый редактор.png`, `экраны/окно мониторинга.png`, `экраны/окно настройки.png` with zoomable container cards.

### Block 4: Node Logic & UI Components Bento Grid
- Detailed breakdown of visual node components using `компоненты интерфейса`:
  - Triggers & Input Nodes (`Group 1000012472.png`, `Property 1=Frame 119.png`)
  - Condition Gates & Logical Operators (`Frame 137.png`, `Property 1=Variant...`)
  - Action Execuion & Output Devices (`Group 1000012473.png`, `Frame 138.png`)
- Explanatory callouts on how node connecting wires function.

### Block 5: Smartwatch UI Extension (12 Mockups Gallery)
- Dedicated 12-card grid showcasing `мокапы/часы (1).png` through `мокапы/часы (12).png` with status badges (Температура, Освещение, Охрана, Климат, Замки, Энергопотребление и др.).

### Block 6: UI Design System & Component Library
- Typography breakdown (Outfit Bold for headings, Inter for descriptions, Space Mono for node parameters).
- Color swatches with HEX codes and usage rules.
- Interactive UI element state cards.

### Block 7: Full Presentation PDF Showcase
- `{ "type": "pdf", "url": "/uploads/умный дом с нодовым редактором сценариев/умный_дом_презентация.pptx.pdf" }`

### Block 8: Closing Contact Block
- Standardized portfolio closing section formatted with Telegram, Email, and Phone contacts.

---

## 4. Verification & Testing Plan

### Automated & Sanity Checks
- Verify `database/projects.json` is valid JSON and contains the new entry.
- Ensure all relative image URLs in `database/projects.json` point to valid files under `/uploads/умный дом с нодовым редактором сценариев/`.
- Validate JS syntax of updated `public/app.js`.

### Visual & Functional Checks
- Check portfolio grid rendering on local dev server.
- Verify clicking the new project card opens the modal overlay.
- Confirm background changes dynamically to Dark Olive (`#131f18`) with Pale Yellow accents (`#f2e394`).
- Confirm other existing project cards retain their respective themes and data without any regressions.
