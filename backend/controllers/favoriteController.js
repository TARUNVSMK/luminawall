const User = require('../models/User');
const Wallpaper = require('../models/Wallpaper');

/**
 * @route   GET /api/favorites
 * @desc    Get current user's favorite wallpapers
 * @access  Private
 */
const getFavorites = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user.id).populate({
      path: 'favorites',
      options: { skip, limit, sort: { createdAt: -1 } },
    });

    const totalFavorites = user.favorites.length;
    // For accurate total we need to count before populate+pagination
    const userRaw = await User.findById(req.user.id).select('favorites');
    const totalCount = userRaw.favorites.length;

    res.json({
      success: true,
      data: user.favorites,
      pagination: {
        current: page,
        total: Math.ceil(totalCount / limit),
        count: user.favorites.length,
        totalItems: totalCount,
        hasNext: page < Math.ceil(totalCount / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('getFavorites error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   POST /api/favorites/:wallpaperId
 * @desc    Add a wallpaper to favorites
 * @access  Private
 */
const addFavorite = async (req, res) => {
  try {
    const { wallpaperId } = req.params;

    // Verify wallpaper exists
    const wallpaper = await Wallpaper.findById(wallpaperId);
    if (!wallpaper) {
      return res.status(404).json({ success: false, message: 'Wallpaper not found' });
    }

    const user = await User.findById(req.user.id);

    // Check if already favorited
    if (user.favorites.includes(wallpaperId)) {
      return res.status(400).json({ success: false, message: 'Already in favorites' });
    }

    user.favorites.push(wallpaperId);
    await user.save();

    res.json({
      success: true,
      message: 'Added to favorites',
      favorites: user.favorites,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Invalid wallpaper ID' });
    }
    console.error('addFavorite error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   DELETE /api/favorites/:wallpaperId
 * @desc    Remove a wallpaper from favorites
 * @access  Private
 */
const removeFavorite = async (req, res) => {
  try {
    const { wallpaperId } = req.params;

    const user = await User.findById(req.user.id);
    user.favorites = user.favorites.filter((fav) => fav.toString() !== wallpaperId);
    await user.save();

    res.json({
      success: true,
      message: 'Removed from favorites',
      favorites: user.favorites,
    });
  } catch (error) {
    console.error('removeFavorite error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getFavorites, addFavorite, removeFavorite };
