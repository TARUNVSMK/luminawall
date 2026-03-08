# LuminaWall

LuminaWall is a full-stack wallpaper application with a React/Vite frontend, an Express backend, and a Netlify production deployment.

## Live

- Repository: `https://github.com/TARUNVSMK/luminawall`
- Production: `https://luminawall-vtarunvsmk.netlify.app`
- Current release: `v1.0.0`

## Release Highlights

- Browse and search a large wallpaper library from a static exported manifest on Netlify
- Download original-quality wallpapers with the correct source extension
- Use sign-in, registration, and favorites in production through a browser-local fallback while Atlas access is unavailable
- Support local development with the Express API and MongoDB

## Tech Stack

- Frontend: React 18, Vite, Tailwind CSS, React Router, Axios
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
- Deployment: Netlify
- Media pipeline: static wallpaper export from a local source folder

## Production Status

What works in production today:

- Public browsing
- Search
- Wallpaper preview
- Original-quality downloads
- Local browser-based auth and favorites fallback

What is still infrastructure-limited:

- Atlas-backed Netlify functions require MongoDB Atlas network access before the live database API can be used end to end

## Project Layout

```text
wallpaper-app/
|-- backend/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- netlify-functions/
|   |-- routes/
|   |-- scripts/
|   |-- utils/
|   `-- README.md
|-- frontend/
|   |-- public/
|   |   `-- wallpaper-library/
|   |-- src/
|   `-- README.md
|-- CHANGELOG.md
|-- DEPLOYMENT.md
|-- HANDOFF.md
|-- netlify.toml
`-- package.json
```

## Key Files

- [package.json](d:/projects/wallpaper-app/package.json)
- [netlify.toml](d:/projects/wallpaper-app/netlify.toml)
- [backend/app.js](d:/projects/wallpaper-app/backend/app.js)
- [backend/netlify-functions/api.js](d:/projects/wallpaper-app/backend/netlify-functions/api.js)
- [backend/scripts/exportStaticWallpapers.js](d:/projects/wallpaper-app/backend/scripts/exportStaticWallpapers.js)
- [frontend/src/services/api.js](d:/projects/wallpaper-app/frontend/src/services/api.js)
- [frontend/src/utils/downloadWallpaper.js](d:/projects/wallpaper-app/frontend/src/utils/downloadWallpaper.js)

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- MongoDB for local API development

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

### Build

```bash
npm run build
```

## Useful Scripts

- `npm run dev` - run frontend and backend together
- `npm run build` - build the frontend for production
- `npm run start` - run the backend production server
- `npm run export:wallpapers` - export the static wallpaper library
- `npm run migrate:remote` - migrate local MongoDB data to a remote database

## Documentation

- [DEPLOYMENT.md](d:/projects/wallpaper-app/DEPLOYMENT.md)
- [HANDOFF.md](d:/projects/wallpaper-app/HANDOFF.md)
- [CHANGELOG.md](d:/projects/wallpaper-app/CHANGELOG.md)
- [backend/README.md](d:/projects/wallpaper-app/backend/README.md)
- [frontend/README.md](d:/projects/wallpaper-app/frontend/README.md)
