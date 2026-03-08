# Backend

## Purpose

The backend provides the Express app, MongoDB models, authentication routes, favorites routes, wallpaper routes, and the Netlify serverless entrypoint.

## Main Entry Points

- [app.js](d:/projects/wallpaper-app/backend/app.js)
- [server.js](d:/projects/wallpaper-app/backend/server.js)
- [netlify-functions/api.js](d:/projects/wallpaper-app/backend/netlify-functions/api.js)

## Folder Map

- `config/` - database bootstrap and Mongo URI helpers
- `controllers/` - route handlers
- `middleware/` - auth middleware
- `models/` - Mongoose schemas
- `routes/` - Express routers
- `scripts/` - import, export, seed, and migration scripts
- `utils/` - storage helpers

## Important Scripts

- `npm run dev`
- `npm run start`
- `npm run seed`
- `npm run import:wallpapers`
- `npm run export:wallpapers`
- `npm run migrate:remote`

## Environment

Local example:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/luminawall
JWT_SECRET=change-me
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Production template:

- [backend/.env.production.example](d:/projects/wallpaper-app/backend/.env.production.example)

## Current Production Note

The Netlify serverless backend is present, but Atlas network access still needs to be opened before live MongoDB-backed API calls work end to end.
