# Code style

- Plain HTML/CSS/JS only — no build step, no framework, no package manager. Don't introduce one
  without checking with the user first.
- CSS: use the existing custom properties in `assets/css/style.css` (`:root`) for colors, spacing,
  and radius instead of hardcoding new values. Add new tokens there if a new value is genuinely needed.
- JS: `assets/js/main.js` is vanilla ES5-style (`var`, function expressions) with no dependencies —
  match that style rather than introducing modern syntax, modules, or a bundler.
- HTML: each page hand-repeats the header/nav/footer markup (see `CLAUDE.md` conventions). When
  changing shared markup, update all four pages in the same change.
