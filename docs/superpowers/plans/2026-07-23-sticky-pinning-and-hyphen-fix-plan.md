# Sticky Viewport Pinning and Non-Breaking Hyphens Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement CSS sticky viewport pinning (`.project-sticky-section` with height `175vh`) for project cards, and add non-breaking hyphen formatting to guarantee hyphenated words (e.g. "3D-модель") never break across lines.

**Architecture:** Wrap each `.project-visual-item` in a `.project-sticky-section` container styled with `height: 175vh` and `position: sticky; top: 15vh; height: 70vh;` for cards. Add `preventHyphenBreak()` string utility in `public/app.js` replacing standard hyphens between words/numbers with Unicode non-breaking hyphens (`\u2011`).

**Tech Stack:** JavaScript (ES6+), HTML5, CSS3, Lenis Scroll (v1.1.18).

## Global Constraints
- Sticky section height: `175vh`
- Sticky card position: `top: 15vh`, `height: 70vh`
- Non-breaking hyphen replacement character: `\u2011`

---

### Task 1: Non-Breaking Hyphen Formatter in app.js & style.css

**Files:**
- Modify: [public/app.js](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/app.js)
- Modify: [public/style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css)

- [ ] **Step 1: Add `preventHyphenBreak()` function in app.js**

```javascript
function preventHyphenBreak(text) {
  if (typeof text !== 'string' || !text) return text;
  // Replace standard hyphens between alphanumeric/cyrillic characters with non-breaking hyphen (\u2011)
  return text.replace(/([a-zA-Z0-9\u0400-\u04FF])\-([a-zA-Z0-9\u0400-\u04FF])/g, '$1\u2011$2');
}
```

- [ ] **Step 2: Apply `preventHyphenBreak()` during project rendering & modal block rendering**

In `renderProjects()` and `openProjectModal()`, format `proj.title`, `proj.description`, `proj.category`, text blocks, and mobile meta content using `preventHyphenBreak(...)`.

- [ ] **Step 3: Update CSS word-break rules in style.css**

Ensure `.project-title`, `.project-desc`, and `.info-text-block` have `word-break: normal; overflow-wrap: normal;`.

- [ ] **Step 4: Commit**

```bash
git add public/app.js public/style.css
git commit -m "feat: add non-breaking hyphen formatting for titles and descriptions"
```

---

### Task 2: Sticky Viewport Pinning Layout in style.css & app.js

**Files:**
- Modify: [public/style.css](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/style.css)
- Modify: [public/app.js](file:///d:/Portfolio_site%20%E2%80%94%20%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F/public/app.js)

- [ ] **Step 1: Add CSS sticky section rules in style.css**

```css
/* Sticky Section Wrapper for Project Visual Cards */
.project-sticky-section {
  height: 175vh;
  position: relative;
  width: 100%;
}

.project-visual-item {
  height: 70vh;
  position: sticky;
  top: 15vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  padding-left: 4%;
  padding-right: 12%;
  opacity: 0.45;
  transform: scale(0.94);
  transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}
```

- [ ] **Step 2: Update renderProjects() in app.js to wrap cards in sticky sections**

In `renderProjects()`:
Create a `.project-sticky-section` element for each project, append `visualItem` inside it, and append `.project-sticky-section` to `visualGrid`.

- [ ] **Step 3: Update IntersectionObserver in setupVisualSnapObserver()**

Observe `.project-sticky-section` or `.project-visual-item` with `rootMargin: '-35% 0px -35% 0px'` so active project theme, left panel text, and pager dots transition smoothly while card is pinned in center.

- [ ] **Step 4: Remove legacy wheel interception in setupLenisMagneticEffects()**

Clean up legacy `window.addEventListener('wheel', ...)` functions from previous friction experiment so Lenis runs pure smooth scrolling.

- [ ] **Step 5: Commit**

```bash
git add public/style.css public/app.js
git commit -m "feat: implement CSS sticky viewport pinning for project cards"
```

---

### Task 3: Verification

- [ ] **Step 1: Verify syntax with `node -c public/app.js`**
- [ ] **Step 2: Commit final changes**
