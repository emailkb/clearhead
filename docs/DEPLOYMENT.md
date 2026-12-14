# Deployment

Clearhead is static files: build once, host anywhere. It uses relative paths (`base: './'`) and hash routing, so it works from any sub-path without server rewrites.

## GitHub Pages (included)

`.github/workflows/deploy.yml` runs on every push to `main`, when another branch is pushed or deleted (see [Branch previews](#branch-previews)), or manually from the Actions tab. It always runs on `main`:

1. `npm ci`
2. `npm test`
3. `npm run build` (typecheck + Vite build)
4. `scripts/build-previews.sh dist/preview` (branch previews)
5. Upload `dist/` and deploy to Pages

**One-time setup:** in the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. Then re-run the workflow (Actions → *Deploy to GitHub Pages* → *Re-run*) or push a commit. The site will be served at:

```
https://emailkb.github.io/clearhead/
```

If the publish step fails with a "Pages not enabled" style error, the one-time setup hasn't been done yet.

### Branch previews

A repository has one Pages site, so every deploy rebuilds all of it: `main` at the root, and every other branch under `preview/<branch>/`.

```
https://emailkb.github.io/clearhead/preview/            list of current previews
https://emailkb.github.io/clearhead/preview/<branch>/   one branch
```

- Pushing to any branch other than `main` runs `.github/workflows/preview.yml`, which starts the deploy workflow on `main`. Deploys never run from other branches, so the `github-pages` environment needs no extra deployment rules.
- Deleting a branch redeploys the site without its preview.
- Previews share the live app's address, and with it browser storage. Each preview is built with `VITE_PREVIEW=<branch>` (see `src/lib/preview.ts`), which:
  - keeps its data under its own keys (`preview:<branch>:clearhead:v1`) and never touches the live app's;
  - skips the service worker, so previews don't work offline;
  - shows a banner on every page and titles the tab *Preview · Clearhead*.

  To try a preview with your real data, export JSON from the live app and import it in the preview.
- The live app's service worker leaves `preview/` to the network, so previews never fill its offline cache.
- A branch is skipped, with a warning in the workflow log, if its build fails or its code predates `VITE_PREVIEW` (merge `main` into it). A skipped preview never blocks the live site's deploy.
- In a branch's preview path, characters other than letters, digits, `.`, `_`, `/` and `-` become `-`.
- The repository is public, so its branches, and their previews, are public too.

## Any static host

```bash
npm ci
npm run build      # outputs dist/
```

Upload `dist/` to Netlify, Vercel, Cloudflare Pages, S3 + CloudFront, an nginx folder, etc. No environment variables or server config needed.

## Demo build

```bash
VITE_DEMO=1 npx vite build --outDir dist-demo
```

Opens on the sample week for first-time visitors, with a banner that it's sample data. This is the build used for embedded previews.

## PWA notes

- `public/manifest.webmanifest`: name, icons, theme colour, and `share_target` (the phone Share menu, where supported).
- `public/sw.js`: a small service worker. Network-first for pages, cache-first for built assets, so it loads offline after the first visit. It's registered only in production builds.
- When you change cached assets, Vite's hashed filenames handle cache-busting. Bump `CACHE` in `sw.js` if you change its strategy.

## Feature availability by host

| Feature | Own site (Pages etc.) | Embedded preview |
|---|---|---|
| Printing | ✅ | hidden |
| Notifications for alarms | ✅ with permission | chime + toast only |
| Install / share sheet | ✅ where supported | ❌ |
| mailto / tel / sms links | ✅ | may not open |
| Offline (service worker) | ✅ | ❌ |
