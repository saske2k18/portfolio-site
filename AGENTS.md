# Portfolio Site — Knowledge Base & AI Agent Instructions

## Workspace Structure
- **Active Working Repository**: `Portfolio_site/` (all project code, assets, and config reside here).
- **Backups**: `cobra-backup-20260906-before-editorial/`, `Portfolio_site-backup-20260903-214635/`, `backups/`. Do not edit backups directly unless restoring.

## Project Overview
This repository is the source of truth for **Daniil Shcherbinin's** (Даниил Щербинин) public portfolio.
- **Design Philosophy**: Minimalist, editorial, Robin Noguier-inspired aesthetic. Split screen: fixed left info panel (`#project-info-container`) + right scrolling visual column (`#portfolio-grid`), smooth kinetic friction physics scroll, Three.js 3D background mesh particles, animated organic SVG blobs, and custom dual-ring cursor.
- **Architecture**: 100% static Jamstack site. Zero backend in production (NO database, NO Supabase, NO admin panel, NO server-side API, NO authentication).
- **Production Pipeline**: `Local (database/ + uploads/)` -> `npm run optimize:media` -> `GitHub` -> `Vercel Static CDN`.

## Directory Map (inside `Portfolio_site/`)
- `database/projects.json` — Source database for all 5 portfolio projects. Always edit this file. Media paths must reference `/uploads/...`.
- `uploads/` — Local source raw media (images, PDFs, MP4s). Ignored by Git, never committed as-is.
- `scripts/optimize-media.js` — Compiles and optimizes media from `uploads/` into `public/media/` (WebP conversion via Sharp, hash-slug naming) and generates `public/data/projects.json`.
- `scripts/check-site.js` — Linter/validator (`npm test`). Verifies that no forbidden paths (`/uploads/`, `/admin`, `/api/`) exist in production, all media references resolve, and required files exist.
- `public/data/projects.json` — Generated production JSON. **DO NOT edit manually**.
- `public/media/` — Generated, optimized, content-addressed WebP/MP4/PDF files.
- `public/index.html` — Base shell, SEO, modals ("Опыт", "Контакты", "Детали проекта"), background SVG blobs.
- `public/app.js` — Main client application: project rendering, kinematic physics engine, 3D particle background, modal management, smart-home interactive modules.
- `public/style.css` — Global styles, layout, responsive design, bento skill grid.
- `public/cobra.css` — Dedicated editorial styles for "Project Cobra".
- `public/smart-home.css` — Dedicated styles for "Smart Home" case, interactive node simulator, and wearable watch UI.
- `public/vniizht.js` & `public/vniizht.css` — Interactive 3D flip-book virtual reader engine for the VNIIZHT catalog case.
- `server.js` — Express development server for local testing (`http://localhost:3000`).
- `vercel.json` — Deployment configuration with immutable caching headers for `/media/`.

## Portfolio Projects (5 Cases)
1. **`smart-home-interactive-system`** (Category: `ui-ux`)
   - *Master's Thesis (MIET, 2026)*: Interactive Smart Home automation ecosystem.
   - Has an interactive **No-Code Node Graph Simulator** (`initSmartHomeNodeCanvas` in `public/app.js`): drag-and-drop nodes, dynamic SVG bezier connectors, connection validation engine, categorized node library.
   - Has a **Wearable UI 3D Smartwatch Simulator** (`initSmartHomeWatch3D`): 12 screen states, rotatable interactive bezel, full thumbnail gallery.
   - 18 3D floating interface components stage.
   - Styles: `public/smart-home.css`, modal class: `modal-smart-home`.

2. **`vniizht-services-catalog`** (Category: `Разработка полиграфии`)
   - *Corporate Services Catalog for AO "VNIIZHT" (Russian Railways)*: 148 pages, 7 color-coded service directions.
   - Rendered by dedicated module `public/vniizht.js`.
   - Features an interactive **3D book-flip reader** (page-turning animation, book mode vs flat mode), filmstrip preview, high-res zoomable modal dialog, and color-coded design system navigation.
   - Styles: `public/vniizht.css`, modal class: `modal-vniizht`.

3. **`project-cobra-3d-pipeline`** (Category: `3d`)
   - *Project Cobra*: Hard-surface weapon design and 3D modeling/rendering pipeline.
   - Styled via `public/cobra.css`, modal class: `modal-cobra`.
   - Technical metrics grid, stage cards, split layouts, video showcase.

4. **`gothic-architecture-interactive-app`** (Category: `3d`)
   - *Bachelor's Thesis (MIET, 2025)*: Interactive UE5 educational app, cathedral architecture, 3D modeling, texturing, drawings, and demo video.

5. **`moscow-3-architectural-visualization`** (Category: `3d`)
   - *Moscow-3 Territory*: Architectural 3D visualization and territory improvement concept for VNIIZHT.

## Core Commands

### Approved Smart Home presentation (September 2026)

The Smart Home simulator description above is historical. Its approved public presentation is now a standalone case at `/projects/smart-home-interactive-system/`; the legacy hash link redirects there. Edit `src/smart-home/`, build with `scripts/build-smart-home.cjs` through `npm run build`. Do not restore the removed node simulator or watch switcher. Models and lossless screens live beside the generated case; editable Blender sources are in `design/smart-home/`. Design decisions and release workflow are documented in `docs/SMART-HOME-DESIGN-PROCESS.md`. The local `artifacts/smart-concept` prototype is no longer the production source of truth.
```bash
npm install              # Install dependencies (express, sharp)
npm run dev              # Run local preview at http://localhost:3000
npm run optimize:media   # Process uploads/, generate public/media/ and public/data/projects.json
npm test                 # Run scripts/check-site.js (validates all links, data, and assets)
```

## Mandatory Editing Rules
1. **Never edit `public/data/projects.json` directly.** Edit `database/projects.json`, then run `npm run optimize:media`.
2. **Never commit raw files from `uploads/` directly to Git.**
3. **Never add backend services, admin panels, Supabase, authentication, or `.env` secrets.**
4. **Stable Project IDs:** Never change existing project IDs (`smart-home-interactive-system`, `vniizht-services-catalog`, `project-cobra-3d-pipeline`, `gothic-architecture-interactive-app`, `moscow-3-architectural-visualization`), as deep links rely on `#project/<id>`.
5. **Always test responsiveness**: Desktop and mobile (390px viewport width).
6. **Always run `npm test` before concluding any work.** Fix any validation issues reported by `scripts/check-site.js`.
