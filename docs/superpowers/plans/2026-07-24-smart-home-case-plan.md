# Smart Home Case Study Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a breakthrough case study for "Smart Home with Node-Based Scenario Editor" on the portfolio website with Dark Olive background (`#131f18`) and Soft Pale Yellow accents (`#f2e394`), using all image assets and presentation PDF, while preserving all existing projects intact.

**Architecture:** Add a new project entry to `database/projects.json` and update theme mapping in `public/app.js`. Use rich HTML layout blocks (editorial intro, metrics grid, screen showcase, node bento grid, smartwatch gallery, design system swatches, PDF viewer, closing contacts).

**Tech Stack:** JavaScript (ES6+), HTML5, CSS3 (CSS Variables & Flexbox/Grid), Express.js, PDF.js.

## Global Constraints
- **Color Scheme**: Dark Olive background (`#131f18`), Soft Pale Yellow accent (`#f2e394`).
- **Regression Constraint**: Zero changes to existing projects in `database/projects.json` or `public/app.js`.
- **Paths**: All uploaded assets are under `/uploads/умный дом с нодовым редактором сценариев/`.

---

### Task 1: Theme & Category Configuration in `public/app.js`

**Files:**
- Modify: `public/app.js`
- Test command: `node -c public/app.js`

**Interfaces:**
- Consumes: Existing `PROJECT_THEMES` and `CATEGORY_MAP` objects in `public/app.js`.
- Produces: Theme configuration for `smart-home-interactive-system` ID.

- [ ] **Step 1: Check existing `public/app.js` CATEGORY_MAP and PROJECT_THEMES**

Ensure `smart-home-interactive-system` is present in `PROJECT_THEMES` with:
```javascript
'smart-home-interactive-system': { bgHex: '#131f18', accentHex: '#f2e394', fontClass: 'font-display-outfit', isDark: true },
```
And `'ui-ux': 'UI/UX & Интерактивные системы'` is in `CATEGORY_MAP`.

- [ ] **Step 2: Modify `public/app.js`**

Add `'ui-ux': 'UI/UX & Интерактивные системы'` to `CATEGORY_MAP` and verify `PROJECT_THEMES['smart-home-interactive-system']` is set with `#131f18` and `#f2e394`.

- [ ] **Step 3: Verify JS syntax**

Run: `node -c public/app.js`  
Expected: Clean exit with zero syntax errors.

- [ ] **Step 4: Commit Task 1**

```bash
git add public/app.js
git commit -m "feat: add theme and category mapping for Smart Home case study"
```

---

### Task 2: Build Complete Data Record in `database/projects.json`

**Files:**
- Modify: `database/projects.json`
- Test command: `node -e "JSON.parse(fs.readFileSync('database/projects.json'))"`

**Interfaces:**
- Consumes: Uploaded images in `/uploads/умный дом с нодовым редактором сценариев/`.
- Produces: Complete project object with 8 content blocks inserted at index 0 of `database/projects.json`.

- [ ] **Step 1: Construct the JSON object for `smart-home-interactive-system`**

Construct the project object containing:
- `id`: `"smart-home-interactive-system"`
- `title`: `"Умный дом с нодовым редактором сценариев"`
- `category`: `"ui-ux"`
- `description`: `"Интерактивная экосистема умного дома с визуальным нодовым процессором сценариев, веб/мобильным интерфейсом и 12 экранами смарт-часов (Wearable UI)."`
- `coverImage`: `"/uploads/умный дом с нодовым редактором сценариев/мокапы/все 3 основных экрана вместе.png"`
- `client`: `"Бакалаврская работа, МИЭТ"`
- `date`: `"2026-06"`
- `blocks`: 8 rich content blocks:
  1. `project-editorial-intro`
  2. `metrics-editorial-grid`
  3. `project-editorial-grid-1` (Main screens)
  4. Bento grid of 18 UI components (`компоненты интерфейса`)
  5. 12 Wearable UI smartwatch cards (`часы (1).png` .. `часы (12).png`)
  6. UI Design System swatches and typography scale
  7. Embedded PDF presentation block (`умный_дом_презентация.pptx.pdf`)
  8. Closing contacts block

- [ ] **Step 2: Update `database/projects.json`**

Read existing projects array, prepend the new project object at position 0, and save formatted JSON.

- [ ] **Step 3: Validate JSON syntax and assets existence**

Run: `node -e "const fs = require('fs'); const p = JSON.parse(fs.readFileSync('database/projects.json')); console.log('Projects count:', p.length); console.log('Top project:', p[0].id);"`  
Expected: `Projects count: 4`, `Top project: smart-home-interactive-system`.

- [ ] **Step 4: Commit Task 2**

```bash
git add database/projects.json
git commit -m "feat: insert Smart Home case study into projects database"
```

---

### Task 3: Runtime & Visual Verification with Playwright

**Files:**
- Test script: `scratch/test_smart_home_case.js`

- [ ] **Step 1: Write Playwright verification script**

Create `scratch/test_smart_home_case.js` that:
1. Starts node server or checks `http://localhost:3000`.
2. Opens browser page to `http://localhost:3000`.
3. Asserts the "Умный дом с нодовым редактором сценариев" card is visible on the page.
4. Clicks the project card to open the modal overlay.
5. Verifies modal content blocks render properly (metrics grid, bento UI grid, smartwatch gallery, PDF canvas/container).
6. Captures a screenshot to `scratch/smart_home_modal_preview.png`.

- [ ] **Step 2: Execute verification script**

Run: `node scratch/test_smart_home_case.js`  
Expected: PASS, screenshot created demonstrating clean render.

- [ ] **Step 3: Commit final changes**

```bash
git add docs/superpowers/plans/2026-07-24-smart-home-case-plan.md
git commit -m "docs: complete Smart Home case study implementation plan"
```
