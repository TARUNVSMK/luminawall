const express = require('express');
const router = express.Router();
const { getFavorites, addFavorite, removeFavorite } = require('../controllers/favoriteController');
const { protect } = require('../middleware/auth');

// All favorite routes require authentication
router.use(protect);

router.get('/', getFavorites);
router.post('/:wallpaperId', addFavorite);
router.delete('/:wallpaperId', removeFavorite);

module.exports = router;
