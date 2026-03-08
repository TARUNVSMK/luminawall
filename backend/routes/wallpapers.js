const express = require('express');
const router = express.Router();
const {
  getWallpapers,
  searchWallpapers,
  getByCategory,
  getWallpaperById,
  getCategories,
  streamWallpaperMedia,
} = require('../controllers/wallpaperController');
const { optionalAuth } = require('../middleware/auth');

// Order matters: specific routes before parameterized
router.get('/media/:fileId', streamWallpaperMedia);
router.get('/search', searchWallpapers);
router.get('/categories/list', getCategories);
router.get('/category/:category', getByCategory);
router.get('/', getWallpapers);
router.get('/:id', optionalAuth, getWallpaperById);

module.exports = router;
