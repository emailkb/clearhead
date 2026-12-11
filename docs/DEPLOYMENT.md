# Deployment

Clearhead is static files: build once, host anywhere. It uses relative paths (`base: './'`) and hash routing, so it works from any sub-path without server rewrites.

## GitHub Pages and Cloudflare Pages (included)

`.github/workflows/deploy.yml` (*Deploy*) runs on every push to `main` (or manually from the Actions tab):

1. `npm ci`
2. `npm test`
3. `npm run build` (typecheck + Vite build)
4. Upload `dist/` and deploy it to GitHub Pages and, once its secrets exist, to Cloudflare Pages. Both get the same tested build.

**One-time setup:** in the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. Then re-run the workflow (Actions → *Deploy* → *Re-run*) or push a commit. The site will be served at:

```
https://emailkb.github.io/clearhead/
```

If the publish step fails with a "Pages not enabled" style error, the one-time setup hasn't been done yet.

### Cloudflare Pages

The `cloudflare` job uploads the build to the Cloudflare Pages project **clearhead** as a production deployment, served at `https://clearhead-f52.pages.dev`. Until both secrets below exist, the job is skipped and leaves a notice in the run, so GitHub Pages deploys aren't affected.

**One-time setup:**

1. In the Cloudflare dashboard, open **My Profile → API Tokens → Create Token → Create Custom Token**. Give it one permission, **Account → Cloudflare Pages → Edit**, limited to your account, and create it.
2. Copy your **Account ID** from **Workers & Pages** (right-hand column) or from the dashboard URL.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add two repository secrets: `CLOUDFLARE_API_TOKEN` (the token) and `CLOUDFLARE_ACCOUNT_ID`. Or from a terminal, where each command prompts for its value:

   ```bash
   gh secret set CLOUDFLARE_API_TOKEN --repo emailkb/clearhead
   gh secret set CLOUDFLARE_ACCOUNT_ID --repo emailkb/clearhead
   ```

4. Re-run the latest *Deploy* run, or push to `main`.

To deploy by hand instead: `npm run build`, then `npx wrangler pages deploy dist --project-name=clearhead --branch=main`.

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
