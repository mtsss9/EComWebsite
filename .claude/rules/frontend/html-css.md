---
paths:
  - "*.html"
  - "assets/css/**"
---

# Frontend: HTML/CSS conventions

This project has no frontend framework — it's static HTML with one shared stylesheet.

- Layout primitives already exist: `.container` (max-width wrapper), `.grid`/`.grid-3`/`.grid-2`
  (card grids), `.section-head` (centered section intro). Reuse these instead of writing new layout
  CSS per page.
- Responsive behavior is handled by a single breakpoint at 900px in `assets/css/style.css` — add new
  responsive rules inside that existing `@media (max-width: 900px)` block rather than creating new
  breakpoints, unless a component genuinely needs one.
- Icons are emoji inside `.card-icon`/similar wrapper divs (`assets/images/` is currently empty).
  Keep using emoji unless the user supplies real image assets.
