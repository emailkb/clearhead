# Deployment

Clearhead is static files: build once, host anywhere. It uses relative paths (`base: './'`) and hash routing, so it works from any sub-path without server rewrites.

## GitHub Pages (included)

`.github/workflows/deploy.yml` runs on every push to `main` (or manually from the Actions tab):

1. `npm ci`
2. `npm test`
3. `npm run build` (typecheck + Vite build)
4. Upload `dist/` and deploy to Pages

**One-time setup:** in the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. Then re-run the workflow (Actions → *Deploy to GitHub Pages* → *Re-run*) or push a commit. The site will be served at:

```
https://emailkb.github.io/clearhead-/
```

If the publish step fails with a "Pages not enabled" style error, the one-time setup hasn't been done yet.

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
