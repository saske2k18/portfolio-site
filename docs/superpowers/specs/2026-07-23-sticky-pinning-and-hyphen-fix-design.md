# Sticky Viewport Pinning and Non-Breaking Hyphens Design Spec

## Overview
This document specifies the design for two major improvements:
1. **Sticky Viewport Pinning**: Replacing wheel friction interception with a robust CSS `position: sticky` section structure (`.project-sticky-section` with height `175vh`). Each project card will smoothly scroll into the viewport vertical center, pin in place for ~105vh of scroll, and then smoothly unpin as the next card arrives.
2. **Non-Breaking Hyphen Formatting**: Preventing words containing hyphens (e.g., "3D-модель", "B2B-маркетинг", "3D-дизайн") from breaking across lines at hyphens by using Unicode Non-Breaking Hyphen (`\u2011`) and CSS `white-space: nowrap` wrappers.

## Requirements

### 1. Non-Breaking Hyphen Formatting
- Create `preventHyphenBreak(text)` helper function in `public/app.js`:
  ```javascript
  function preventHyphenBreak(text) {
    if (!text) return text;
    // Replace standard hyphens between letters/digits with non-breaking hyphen (\u2011)
    return text.replace(/(\w|\d|[\u0400-\u04FF])\-(\w|\d|[\u0400-\u04FF])/g, '$1\u2011$2');
  }
  ```
- Apply `preventHyphenBreak()` to all project titles, project descriptions, category labels, experience bullet items, and modal content headers.
- Update CSS in `public/style.css`:
  - Enforce `word-break: normal;` / `overflow-wrap: normal;` on `.project-title` and `.project-desc`.

### 2. Sticky Viewport Pinning (`.project-sticky-section`)
- **Structure**:
  ```html
  <div class="project-sticky-section" data-id="${proj.id}">
    <div class="project-visual-item ...">
      ...
    </div>
  </div>
  ```
- **CSS Styling (`public/style.css`)**:
  - `.projects-visual-list`: remove `scroll-snap-type` if present.
  - `.project-sticky-section`: `height: 175vh; position: relative; width: 100%;`
  - `.project-visual-item`: `position: sticky; top: 15vh; height: 70vh;`
- **Intersection Observer (`public/app.js`)**:
  - Observer targets `.project-sticky-section` or `.project-visual-item` with `rootMargin: '-40% 0px -40% 0px'` to trigger state change (background color transition, left text block cross-fade, pager dot highlight) as each section pins into center.

### 3. Cleanup
- Remove legacy `setupLenisMagneticEffects` wheel listeners.
- Lenis retains native smooth scrolling (`duration: 1.2`) without wheel interception bugs.

## Verification Plan
1. Test scrolling through main project list: confirm each project card pins cleanly in the vertical center of the screen while scrolling through its section.
2. Confirm left panel text block smoothly activates when card is pinned.
3. Check hyphenated words ("3D-модель", "B2B-маркетинг"): verify that "3D-модель" is never split into "3D-" on line 1 and "модель" on line 2.
4. Verify project details modals and experience overlay modals open and scroll normally.
