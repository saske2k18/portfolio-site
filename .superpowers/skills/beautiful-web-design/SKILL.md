---
name: beautiful-web-design
description: Use when designing or implementing web pages, visual case studies, UI component boards, or landing pages requiring high aesthetic quality, proper aspect-ratio handling, and zero placeholder text.
---

# Beautiful Web Design

## Overview
Guidelines for creating state-of-the-art web interfaces, high-impact portfolio case studies, and responsive UI layouts with strict visual craftsmanship.

## When to Use
- Building new UI layouts, portfolio case studies, or interactive landing pages.
- Presenting UI screenshots, smartwatch screens, node graphs, or design system components.
- Styling cards, typography, grid layouts, glassmorphic containers, and interactive elements.

---

## Core Rules & Design Standards

### 1. Aspect Ratio Integrity & Image Fit
- **Never crop UI screens**: Images containing text, mobile app screens, or diagrams MUST use `object-fit: contain` with container padding to prevent clipping edges.
- **Letterboxing Backgrounds**: Provide a dark or complementary card background behind contained images (`background: rgba(14, 23, 18, 0.9)`).
- **Responsive Max-Heights**: Constrain modal & card screen images with explicit maximum heights (`max-height: 480px` for mobile screens, `max-height: 200px` for smartwatch screens).

### 2. Component & Icon Sizing Constraints
- **Atomic UI Widgets**: Atomic icons, node badges, and component cutouts must be constrained (`max-height: 75px` to `80px`) inside grid cells.
- **No Stretched Components**: Never stretch tiny UI buttons or icons to fill full-width grid cards. Place them inside centered flex/grid specimen tiles with descriptive labels below.
- **Bento Grid Balance**: Combine 1-column, 2-column, and 3-column bento spans logically based on content weight.

### 3. Rich Editorial Content Extraction
- **Zero Dummy Text**: Never summarize or omit slide text with vague placeholders.
- **Presentation Text Extraction**: Convert presentation slides, problem statements, competitive analyses, and objectives into readable HTML editorial sections with bold headings, callout boxes, and comparison grids.
- **No Native PDF Embeds**: Prefer native HTML/CSS narrative sections over embedding raw PDF viewer iframes.

### 4. Color System & Glassmorphism
- **Tailored Palettes**: Use curated color palettes (e.g. Dark Olive `#131f18` background with Soft Pale Yellow `#f2e394` accents).
- **Frosted Glass Cards**: Use semi-transparent dark olive cards with backdrop blur (`backdrop-filter: blur(16px)`) and subtle glowing borders (`border: 1px solid rgba(242, 227, 148, 0.2)`).
- **Typography Scale**: Pair strong geometric display fonts for headers (e.g. `Outfit` / `Syne`) with clean sans-serif for body text (`Inter`).

### 5. Micro-interactions & State Transitions
- **Hover Easing**: Apply `transition: all 0.3s ease` to all clickable cards, buttons, and links.
- **Hover Scale & Glow**: Add subtle scale up (`transform: translateY(-2px)`) and intensified border glow on hover.

---

## Verification & Audit Checklist
1. **Automated Visual Audit**: Run Playwright test script to open page, scroll through sections, and take screenshots.
2. **Visual Inspection**: Use `view_file` on screenshots to visually verify that zero UI images are cropped, no text is clipped, and icons are cleanly proportioned.
3. **Syntax Sanity**: Run syntax checks (`node -c`) before claiming completion.
