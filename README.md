# HUWA Enterprises | Player Cards

This repository contains the original editable HUWA player-card and team-builder design, plus a foundation for future secure, cross-device read-only reports.

## Existing owner prototype
Open `index.html` to edit sample records, design cards, build teams, use automatic calculations, generate local read-only reports, print to PDF and export/import browser-local JSON backups. **This editor still uses browser-local storage only.** Edits are not automatically synced to another device or the Netlify API.

## New Netlify groundwork
- `report.html?id=EMPLOYEE_ID`: standalone, mobile-friendly, read-only card viewer.
- `/.netlify/functions/card-public?id=EMPLOYEE_ID`: API exposing **only approved public fields** on explicitly published cards. Disabled by default.
- `/.netlify/functions/cards-admin?id=EMPLOYEE_ID`: protected server-side storage API scaffold, with bearer token authentication. **Not connected to the browser owner editor. Do not use a bearer token in frontend JavaScript.**
- `netlify/lib/card-data.mjs`: shared validation, strong-consistency Netlify Blobs store and public field allowlisting.
- `tests/card-data.test.mjs` and GitHub Actions workflow: basic security regression checks.
- `scripts/build.mjs`: copies only approved static pages to `dist/`. Netlify hosts `dist/` rather than publishing the whole repository.

## Important security and rollout status
The existing owner editor has **no login**, and the original local live report shows internal details. A static GitHub Pages or Netlify deployment does **not** protect that owner editor. Never enter real employee data, publish real card links, or encode TwiceMe hardhat tags until the secure system is completed and verified.

No database or live Netlify deployment is connected yet. No data has been migrated from the browser.

## Deployment preparation
1. Connect this GitHub repository to Netlify. The build command and publish directory are already in `netlify.toml` (`npm run build` -> `dist`).
2. Set up production-grade owner authentication (OAuth or managed identity) and server-enforced role checks. **Do not expose `HUWA_ADMIN_API_TOKEN` in the website; the temporary admin API is backend-only.**
3. Agree upon an explicit public card schema. The initial public API only allows: name, role, division, markets, bestFit, card ID, and updated timestamp. Everything else remains private by default.
4. Connect the owner editor to authenticated API routes, add approval/publish controls, audit history, and safe photo handling.
5. Configure the server-only environment variable `HUWA_ADMIN_API_TOKEN` (minimum 32 unpredictable characters). Only when reviewed and ready for public reports, set `HUWA_ENABLE_PUBLIC_CARDS=true` in the Netlify environment.
6. Confirm that a published report works on a separate phone and updates after a change, and that unauthorized users cannot edit cards or access internal fields.
7. Only then encode canonical `https://YOUR_DOMAIN/report.html?id=EMPLOYEE_ID` links into TwiceMe tags.

## Development tests
```sh
npm install
npm test
npm run build
```

Netlify Blobs is used as a preliminary shared-data store. For a larger multi-editor workforce system, review whether a relational database with access-control policies and audit history would be more appropriate.
