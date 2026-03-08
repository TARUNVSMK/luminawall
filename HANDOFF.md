# Handoff Notes

## Current State

- Project name: `LuminaWall`
- Release: `v1.0.0`
- Repository: `https://github.com/TARUNVSMK/luminawall`
- Live site: `https://luminawall-vtarunvsmk.netlify.app`
- Production deploy model: static wallpaper library on Netlify with local auth/favorites fallback

## Completed Work

- Fixed download behavior to use real file downloads instead of opening the image in a new tab
- Preserved original wallpaper quality and file extensions during download
- Added download filename metadata to the static wallpaper manifest
- Added production-safe auth and favorites fallback for static Netlify mode
- Kept the Netlify deployment live and updated

## Important Files

- [backend/scripts/exportStaticWallpapers.js](d:/projects/wallpaper-app/backend/scripts/exportStaticWallpapers.js)
- [frontend/src/utils/downloadWallpaper.js](d:/projects/wallpaper-app/frontend/src/utils/downloadWallpaper.js)
- [frontend/src/services/api.js](d:/projects/wallpaper-app/frontend/src/services/api.js)
- [frontend/src/context/AuthContext.jsx](d:/projects/wallpaper-app/frontend/src/context/AuthContext.jsx)
- [frontend/public/wallpaper-library/wallpapers.json](d:/projects/wallpaper-app/frontend/public/wallpaper-library/wallpapers.json)

## Operational Notes

- Public browsing and download flows are ready for production use
- The live database API still depends on Atlas network access
- The local fallback keeps production usable until Atlas is opened

## Next Recommended Steps

1. Create a clean GitHub repository for `v1.0.0`
2. Push the current release contents and tag `v1.0.0`
3. If Atlas access is later opened, migrate data and switch live auth/favorites back to the backend API
4. Consider optimizing the static wallpaper library if repo size becomes a problem
