# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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
- **Build tooling**: None for the site itself — no bundler, no transpiler, all 11 HTML pages are
  served as-is. One narrow exception: `scripts/build-config.js` is a zero-dependency Node.js script
  whose only job is turning `.env` into `assets/js/supabase-config.js` (see Commands). It's not a
  bundler or framework, doesn't touch any other file, and isn't required to just browse the site.
- **Auth/backend**: **Supabase Auth**. Loaded via the Supabase JS CDN script (`@supabase/supabase-js@2`,
  UMD build) — no npm install, no bundler, so the "no build tooling" rule still holds even though this
  is a real external dependency (the first one in this project). As of the session-aware nav work, this
  script now loads on **all 12 pages** (not just the auth pages) so every page's nav can reflect
  sign-in state — a deliberate tradeoff, not an oversight; see Conventions.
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

**Supabase config setup** (required once, before sign-in/sign-up will work; requires Node.js —
first non-Python prerequisite this project has had, confirmed available via `node --version`):

```powershell
Copy-Item .env.example .env   # then edit .env with your real Supabase Project URL + anon key
node scripts/build-config.js  # or: npm run generate-config
```

This writes `assets/js/supabase-config.js` (gitignored, regenerated from `.env` — don't edit it
directly, edit `.env` and re-run the script). All pages load the Supabase SDK now (see Tech stack),
but only `login.html`/`signup.html`/`dashboard.html`/`settings.html` actually require working config
to function — the rest just show "Sign In" if the auth check silently fails against placeholder
config.

## Structure

- `index.html` — Home page: hero, services overview (7 cards), 4-step process, CTA
- `about.html` — About/credibility page
- `portfolio.html` — Case studies (currently placeholder/illustrative content, not real client results),
  plus an always-visible list of 4 profitable Shopify store cards linking to the profile pages below
- `contact.html` — Contact form + contact info
- `shopify-allbirds.html`, `shopify-gymshark.html`, `shopify-kylie-cosmetics.html`,
  `shopify-fashion-nova.html` — Standalone profile pages for real, independently researched
  high-performing Shopify stores (revenue/stats + "why it works" bullets, sourced via web research,
  not fabricated). Linked from `portfolio.html`, not from the main nav. Not EcomAI Solutions clients —
  keep that distinction explicit in any copy.
- `login.html` / `signup.html` — Email/password sign-in and sign-up via Supabase Auth. `signup.html`
  handles both possible Supabase project configs (email confirmation on or off).
- `dashboard.html` — Gated page (redirects to `login.html` if not signed in via `Auth.requireAuth()`).
  Shows the signed-in user's display name (from `profiles`, falls back to email), last login (from
  Supabase's built-in `session.user.last_sign_in_at` — not a custom column), a Sign Out button, and a
  niche `<select>` (Mobile Cases, Fashion, Beauty) that renders real, researched Shopify store cards
  from `niches-data.js` — not a live search, static curated data, same honesty standard as the
  `shopify-*.html` profile pages. The selected niche is saved to `profiles.preferred_niche` and
  restored on next visit. Nav also links to `settings.html`.
- `settings.html` — Gated the same way as `dashboard.html`. One form: change password, via
  `Auth.updatePassword()`. No email/reset-link flow — works directly because the user already has an
  active session.
- `supabase-schema.sql` — Run manually in the Supabase SQL Editor (not something Claude Code can
  execute directly — no DB connection from this environment). Creates `public.profiles` (`display_name`,
  `preferred_niche`) with Row Level Security and an `on_auth_user_created` trigger that auto-inserts a
  row per new signup. Does not store passwords or login timestamps — Supabase's built-in `auth.users`
  already handles both securely; see Security below.
- `assets/css/style.css` — Single shared stylesheet for all pages (dark theme, CSS custom properties for colors/spacing at the top under `:root`)
- `assets/js/main.js` — Shared JS: mobile nav toggle (`.nav-toggle` / `body.nav-open`), the footer year, and the contact form handler
- `.env` (gitignored) / `.env.example` (committed) — real (or placeholder) `SUPABASE_URL` /
  `SUPABASE_ANON_KEY` values, in that KEY=VALUE format
- `assets/js/supabase-config.template.js` (committed) — source of truth for the generated config;
  has `__SUPABASE_URL__`/`__SUPABASE_ANON_KEY__` tokens instead of literal values
- `scripts/build-config.js` — reads `.env`, fills in the template, writes
  `assets/js/supabase-config.js` (gitignored, generated — see Commands)
- `assets/js/supabase-config.js` — **generated file**, defines `SUPABASE_URL` / `SUPABASE_ANON_KEY`
  for `auth.js` to use; regenerate via `scripts/build-config.js` after editing `.env`, don't hand-edit
  (see Security below on why the anon key is safe to expose but a different key is not)
- `assets/js/auth.js` — Thin wrapper around the Supabase client: `Auth.signUp(email, password,
  displayName)`, `Auth.signIn()`, `Auth.signOut()`, `Auth.requireAuth()` (redirects to `login.html` if
  no session — used by gated pages), `Auth.getCurrentSession()` (same check, returns `null` instead of
  redirecting — used by the nav auth-state check on public pages), `Auth.updatePassword(newPassword)`,
  `Auth.getProfile(userId)`, `Auth.updateNiche(userId, nicheKey)`. Loaded on every page now (see Tech
  stack), even though most of these functions are only ever called from the auth-related pages.
- `assets/js/niches-data.js` — Static niche → store-list data used by `dashboard.html`
- `assets/images/` — Empty; no images used yet, cards rely on emoji icons

## Conventions

- Every page repeats the same header/nav and footer markup by hand (no templating layer exists, now
  across 12 HTML files). When editing shared elements — nav links, footer columns, contact email —
  update every HTML file in the project, or set up a static site generator/templating step if this
  becomes error-prone.
- Nav auth state is session-aware **everywhere** now (reversed from an earlier, narrower scope
  decision). On the 8 marketing/profile pages plus `login.html`/`signup.html`, the "Sign In" link has
  `id="nav-auth-link"`; `main.js` calls `Auth.getCurrentSession()` on load and, if signed in, swaps
  that link to "Dashboard" and inserts a "Sign Out" button next to it. `dashboard.html`/`settings.html`
  are already gated, so they just hardcode "Dashboard"/"Settings"/"Sign Out" directly rather than using
  the `#nav-auth-link` pattern. The tradeoff: all 12 pages now load the Supabase SDK and make a
  session check on load, not just the 4 auth pages — accepted deliberately, don't revert without
  discussing it again.
- The 4 `shopify-*.html` profile pages have an empty `<span id="back-to-dashboard-slot">` next to the
  "← Back to Case Studies" link; the same session check in `main.js` inserts a "← Back to Dashboard"
  link into it only when signed in.
- Every page's `<head>` also carries the same boilerplate by hand: a data-URI SVG favicon (`rel=icon`,
  no real logo exists yet), and `og:title`/`og:description`/`og:type`/`twitter:card` meta tags that
  mirror that page's own `<title>`/`<meta description>`. New pages should copy this pattern too.
- Every page starts `<body>` with a `.skip-link` (`href="#main-content"`, targets the `id="main-content"`
  on `<main>`) and marks `.nav-toggle` with `aria-expanded="false"`; `main.js` keeps `aria-expanded` in
  sync and closes the mobile nav on Escape or an outside click. Footers show the year via
  `<span id="copyright-year">`, filled in by `main.js` from `new Date().getFullYear()`.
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
- Flagged but not yet resolved: `index.html`'s hero stats ("24/7", "-60% manual ops time", "Global
  clients supported") read as verified results the same way the portfolio case studies did before
  being labeled placeholder, but aren't labeled as illustrative. Don't reword this copy unilaterally —
  ask the user how they want it framed.
- Do not add new fabricated metrics or case studies to `portfolio.html`, or present the existing four
  as real client results — they're illustrative placeholders until the user supplies real data.
- Do not imply the contact form does anything beyond opening the visitor's email client — it has no
  backend, so it can't store, validate, or confirm submissions.
- Do not introduce a build tool, framework, or package manager without checking with the user first
  (the one exception, `scripts/build-config.js` + `package.json`, was explicitly discussed and scoped
  to just the `.env` → `supabase-config.js` step — don't expand it into a general bundler/build system
  without going through the same conversation).

## Security

**Current posture** (verified against the actual code, not aspirational):

- All 12 pages now load the Supabase SDK (for nav auth-state, see Conventions), but only
  `login.html`/`signup.html`/`dashboard.html`/`settings.html` actually call anything beyond
  `getSession()`/`getCurrentSession()` — the other 8 pages remain otherwise static, no other backend
  calls, no third-party scripts besides Supabase, no data collection.
- **Supabase Auth** is a managed backend for accounts only. This project does not run or host any
  server code itself — Supabase hosts the auth backend. No password ever touches this project's own
  code beyond the initial form submit/update call, which goes directly from the visitor's browser to
  Supabase over HTTPS; Supabase handles hashing/storage.
- The Supabase **anon/public key** ends up in `assets/js/supabase-config.js` (generated, gitignored)
  and is intentionally shipped to the browser — this is by design, not a leak. Supabase's real access
  control is Row Level Security policies enforced server-side, not secrecy of this key. It's kept in
  `.env`/gitignored purely so the user's specific project values don't end up in version control, not
  because the key itself is secret. The separate **`service_role`** key is genuinely secret and must
  never appear in `.env`, `supabase-config.js`, or any other client-side file in this repo — there is
  currently no reason this project would ever need it, since the only backend usage is plain
  email/password auth.
- The niche store directory (`dashboard.html`) is a login gate for UX/lead-capture purposes, not data
  protection — the store data itself (`niches-data.js`) is public information, same as the
  `shopify-*.html` profile pages. Don't describe this gate as protecting sensitive data; it doesn't.
- The project now stores real user-generated data: `public.profiles` (`display_name`,
  `preferred_niche`), defined in `supabase-schema.sql`. Row Level Security (`auth.uid() = id` on
  select/insert/update) is the actual access control — every user can only ever read/write their own
  row, enforced server-side by Postgres regardless of what client-side code does. This is different
  from (and more important than) the dashboard login gate mentioned above.
- No password, login timestamp, or any auth credential is duplicated into `profiles` or anywhere else
  in this project's own tables — Supabase's built-in `auth.users` already stores the (hashed) password
  and `last_sign_in_at`, and that's the only place they exist. `dashboard.html` reads
  `session.user.last_sign_in_at` directly rather than tracking logins itself.
- Password changes (`settings.html`) go through Supabase's `auth.updateUser({ password })` on an
  already-authenticated session — this project's own code never sees, stores, or logs the new password
  beyond the one `Auth.updatePassword()` call that forwards it straight to Supabase over HTTPS.
- `supabase-schema.sql`'s `handle_new_user()` trigger function runs `security definer` — intentional
  and standard for this exact pattern (auto-creating a profile row the instant a user signs up, before
  they're "logged in" enough for RLS's `auth.uid()` to resolve to them yet). It only ever inserts a row
  scoped to `new.id` (the just-created user), it doesn't grant broader access to anything else.
- No `localStorage`, `sessionStorage`, or manual cookie handling is used — Supabase's client library
  manages its own session storage internally.
- Every `target="_blank"` link uses `rel="noopener noreferrer"`, preventing reverse-tabnabbing.
- No hardcoded secrets, API keys, tokens, or passwords anywhere in the repo other than the intentionally-
  public Supabase anon key described above.
- `.gitignore` excludes `.claude/settings.local.json` and `.claude/CLAUDE.local.md` from version
  control, so personal/machine-local notes never get committed.

**Known, accepted exposure**:

- The contact email (`mtalha.shakeel16@gmail.com`) appears in plain text on every page — scrapable by
  spam bots, acceptable for the current placeholder; consider obfuscation or a form service before
  real launch.
- `.env` (and the `supabase-config.js` generated from it) ship with placeholder values
  (`YOUR-PROJECT-REF`, etc.) until the user creates a real Supabase project and fills them in — auth
  will not function until then.

**Do not** (rules to keep this posture intact):

- Do not ever put the Supabase `service_role` key, or any other genuinely secret credential, in a
  client-side file. Only the anon/public key belongs in `supabase-config.js`.
- Do not write custom server-side logic (Supabase Edge Functions, a separate backend, etc.) without
  checking with the user first — the current scope is client-side-only calls to Supabase's hosted
  Auth API, nothing more.
- Do not add any other third-party script (analytics, chat widgets, ad pixels, additional CDN
  libraries) without checking with the user first — same reasoning as before, now with one
  already-approved exception (the Supabase SDK).
- Do not replace the `mailto:`-based contact form (`contact.html`, unrelated to the new auth system)
  with a real submission endpoint without validating and sanitizing input server-side over HTTPS.
- Do not present the niche directory's login gate as protecting sensitive data — it's a UX gate on
  public information, not real data protection; be accurate about this if describing the feature.

**Recommended before going live** (not yet done, hosting-dependent):

- Add a `Content-Security-Policy` meta tag once a hosting provider is chosen (none is set today) —
  will need to allowlist the Supabase CDN and API domains if added.
- Serve exclusively over HTTPS (a hosting-level decision, not something this repo controls).
- Consider whether Supabase's default "require email confirmation" setting should stay on or off for
  this use case — currently the user's choice, not hardcoded here.

## Claude Code specifics

- Project rules load automatically from `.claude/rules/` (`code-style.md`, `frontend/html-css.md`) —
  no need to repeat their content here.
- No subagents or skills are defined yet (`.claude/agents/`, `.claude/skills/` are placeholders).
