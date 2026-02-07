# Content: Sorting + Full-Width Pager (clawAdmin)

Context
- Repo: /home/bob/projects/ClawdBot
- Feature: clawAdmin Content tab improvements (Content Ops dashboard).
- Constraints: minimal change, no new frontend build, avoid inline-script syntax regressions.

Goals
- Content list: click table headers for key fields to toggle server-side sorting (across pagination).
- Pager: Prev left, page info centered, Next + page size + refresh right; pager spans full width.

Plan
1) Backend (server-side sorting)
   - extensions/content-ops/src/runtime.ts
     - listContent accepts sortBy (time/source/publish) + sortDir (asc/desc).
     - ORDER BY is built from a strict whitelist (no SQL injection risk).
   - extensions/content-ops/src/http.ts
     - /api/content/list parses sortBy/sortDir query params and forwards to runtime.

2) Frontend (dashboard HTML + inline JS)
   - extensions/content-ops/src/dashboard.ts
     - Content pager layout switched to a full-width flex pager.
     - Source/Time/Status headers become clickable sort buttons with indicators.
     - Sorting state persisted in localStorage; loadContentList includes sort params.

Validation
- Render dashboard HTML with tsx, extract inline <script>, run node --check.
- Restart clawAdmin and curl /api/content/list with sort params.
- Run vitest extensions subset for content-ops.

