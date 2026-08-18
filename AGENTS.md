# AGENTS.md

Guidance for AI coding agents working in this repository. Claude Code specifically uses
`.claude/CLAUDE.md`, which is maintained separately and self-contained.

## Project

EcomAI Solutions — a static marketing website for an AI automation service targeting international
e-commerce clients. "EcomAI Solutions" is a placeholder brand name; swap the name/logo text and
contact email throughout once finalized (see Placeholder content below).

## Tech stack

- **Markup**: HTML5, hand-written per page, no templating engine
- **Styling**: Plain CSS3, one shared stylesheet (`assets/css/style.css`), dark theme via CSS custom
  properties — no preprocessor, no CSS framework
- **Scripting**: Vanilla JavaScript, ES5-style (`var`, function expressions) — no frameworks,
  libraries, or package manager
- **Build tooling**: None — static files served as-is, no bundler, no transpiler, no dependencies
- **Local dev server** (optional, dev-only, not part of the app): Python's built-in `http.server`

## Commands

There is no build step. Simplest option: open `index.html` (or any page) directly in a browser —
all links are relative and there's no fetch/AJAX, so it works fine without a server.

If a local server is preferred:

```powershell
python -m http.server 8000   # then open http://localhost:8000
```

Note: a freshly opened PowerShell picks up `python` on PATH automatically, but if it was just
installed in the current session you may need to refresh PATH first:
`$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")`

There are no lint or test commands configured.

## Structure

- `index.html` — Home page: hero, services overview (7 cards), 4-step process, CTA
- `about.html` — About/credibility page
- `portfolio.html` — Case studies (currently placeholder/illustrative content, not real client results)
- `contact.html` — Contact form + contact info
- `assets/css/style.css` — Single shared stylesheet for all pages (dark theme, CSS custom properties for colors/spacing at the top under `:root`)
- `assets/js/main.js` — Shared JS: mobile nav toggle (`.nav-toggle` / `body.nav-open`) and the contact form handler
- `assets/images/` — Empty; no images used yet, cards rely on emoji icons

## Conventions

- Every page repeats the same header/nav and footer markup by hand (no templating layer exists). When
  editing shared elements — nav links, footer columns, contact email — update all four HTML files, or
  set up a static site generator/templating step if this becomes error-prone.
- Each page's nav marks its own link with `class="active"` (e.g. `about.html` has `active` on the About
  link). When adding a page or reordering nav items, update the `active` class per file — it's not
  derived automatically.
- The contact form (`contact.html` → `#contact-form`) is client-side only: `main.js` builds a `mailto:`
  link from the field values on submit. There is no backend/API — replace this with a real form handler
  (e.g. Formspree, a serverless function) before relying on it for real leads.
- Colors, spacing scale, and border radius are defined once as CSS custom properties in
  `assets/css/style.css` under `:root` — change the theme there rather than hardcoding values in pages.
- Placeholder content to replace before launch: brand name/logo text ("EcomAI Solutions"), contact email
  (currently `mtalha.shakeel16@gmail.com`), and all four case studies in `portfolio.html` (fabricated
  examples, not real client results).
- Do not add new fabricated metrics or case studies to `portfolio.html`, or present the existing four
  as real client results — they're illustrative placeholders until the user supplies real data.
- Do not imply the contact form does anything beyond opening the visitor's email client — it has no
  backend, so it can't store, validate, or confirm submissions.
