# Deployment Guide

## Live Deployment

- Netlify site: `https://luminawall-vtarunvsmk.netlify.app`
- Release version: `v1.0.0`
- Netlify site name: `luminawall-vtarunvsmk`

## Netlify Configuration

- Build command: `npm run build`
- Publish directory: `frontend/dist`
- Functions directory: `backend/netlify-functions`
- Config file: [netlify.toml](d:/projects/wallpaper-app/netlify.toml)

## Deployment Model

The production app currently uses a split model:

- Public wallpaper browsing is served from the static library in [frontend/public/wallpaper-library](d:/projects/wallpaper-app/frontend/public/wallpaper-library)
- The Netlify function exists for API routes, but Atlas connectivity still blocks the live database-backed API
- Production auth and favorites currently fall back to browser-local storage so the site remains usable without Atlas

## Commands

Install dependencies:

```bash
npm install
```

Build the frontend:

```bash
npm run build
```

Run local Netlify dev:

```bash
npm run netlify:dev
```

Deploy to production:

```bash
npm run netlify:deploy
```

Export the static wallpaper library:

```bash
npm run export:wallpapers
```

## Environment

Use [backend/.env.production.example](d:/projects/wallpaper-app/backend/.env.production.example) for production backend configuration.

Important values:

- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRE`
- `NODE_ENV=production`
- `FRONTEND_URL`

## Atlas Blocker

Atlas network access still needs to be opened before the live Netlify function can use MongoDB directly.

Expected Atlas-side action:

- allow inbound access for the deployment environment
- the practical catch-all option is `0.0.0.0/0`

After Atlas access is fixed:

1. Run `npm run migrate:remote`
2. Verify `https://luminawall-vtarunvsmk.netlify.app/api/wallpapers?limit=1`
3. If desired, remove the production browser-local auth/favorites fallback

## Media Notes

- Current downloads preserve original-quality source files
- Current downloads keep the original file extension where available
- The static wallpaper library is large and should be treated as release content
