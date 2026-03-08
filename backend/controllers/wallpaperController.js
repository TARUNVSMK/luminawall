const Wallpaper = require('../models/Wallpaper');
const NodeCache = require('node-cache');
const mongoose = require('mongoose');
const { BUCKET_NAME, getBucket } = require('../utils/gridfs');

// Cache with 5 minute TTL for wallpaper lists
const cache = new NodeCache({ stdTTL: 300 });

/**
 * @route   GET /api/wallpapers
 * @desc    Get all wallpapers with pagination and filtering
 * @access  Public
 */
const getWallpapers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50); // max 50 per request
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.resolution) filter.resolution = req.query.resolution;
    if (req.query.isPremium !== undefined) filter.isPremium = req.query.isPremium === 'true';
    if (req.query.tags) filter.tags = { $in: req.query.tags.split(',') };

    const cacheKey = `wallpapers_${JSON.stringify(filter)}_${page}_${limit}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const [wallpapers, total] = await Promise.all([
      Wallpaper.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Wallpaper.countDocuments(filter),
    ]);

    const response = {
      success: true,
      data: wallpapers,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: wallpapers.length,
        totalItems: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };

    cache.set(cacheKey, response);
    res.json(response);
  } catch (error) {
    console.error('getWallpapers error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/wallpapers/search
 * @desc    Search wallpapers by title, tags
 * @access  Public
 */
const searchWallpapers = async (req, res) => {
  try {
    const { q, category, resolution, isPremium, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    if (!q || q.trim().length < 1) {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }

    const filter = {};

    // Text search
    filter.$or = [
      { title: { $regex: q.trim(), $options: 'i' } },
      { tags: { $elemMatch: { $regex: q.trim(), $options: 'i' } } },
      { photographer: { $regex: q.trim(), $options: 'i' } },
    ];

    if (category) filter.category = category;
    if (resolution) filter.resolution = resolution;
    if (isPremium !== undefined) filter.isPremium = isPremium === 'true';

    const [wallpapers, total] = await Promise.all([
      Wallpaper.find(filter).sort({ views: -1 }).skip(skip).limit(parseInt(limit)).lean(),
      Wallpaper.countDocuments(filter),
    ]);

    res.json({
      success: true,
      query: q,
      data: wallpapers,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: wallpapers.length,
        totalItems: total,
        hasNext: parseInt(page) < Math.ceil(total / parseInt(limit)),
        hasPrev: parseInt(page) > 1,
      },
    });
  } catch (error) {
    console.error('searchWallpapers error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/wallpapers/category/:category
 * @desc    Get wallpapers by category
 * @access  Public
 */
const getByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const skip = (page - 1) * limit;

    const cacheKey = `category_${category}_${page}_${limit}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const [wallpapers, total] = await Promise.all([
      Wallpaper.find({ category }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Wallpaper.countDocuments({ category }),
    ]);

    const response = {
      success: true,
      category,
      data: wallpapers,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: wallpapers.length,
        totalItems: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };

    cache.set(cacheKey, response);
    res.json(response);
  } catch (error) {
    console.error('getByCategory error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/wallpapers/:id
 * @desc    Get single wallpaper by ID and increment views
 * @access  Public
 */
const getWallpaperById = async (req, res) => {
  try {
    const wallpaper = await Wallpaper.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).lean();

    if (!wallpaper) {
      return res.status(404).json({ success: false, message: 'Wallpaper not found' });
    }

    // If user is authenticated, include whether they've favorited it
    let isFavorited = false;
    if (req.user) {
      isFavorited = req.user.favorites.some(
        (fav) => fav.toString() === wallpaper._id.toString()
      );
    }

    res.json({ success: true, data: { ...wallpaper, isFavorited } });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Wallpaper not found' });
    }
    console.error('getWallpaperById error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/wallpapers/categories/list
 * @desc    Get all available categories with counts
 * @access  Public
 */
const getCategories = async (req, res) => {
  try {
    const cached = cache.get('categories');
    if (cached) return res.json(cached);

    const categories = await Wallpaper.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const response = { success: true, data: categories };
    cache.set('categories', response);
    res.json(response);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/wallpapers/media/:fileId
 * @desc    Stream wallpaper media stored in GridFS
 * @access  Public
 */
const streamWallpaperMedia = async (req, res) => {
  try {
    const { fileId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(fileId)) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    const objectId = new mongoose.Types.ObjectId(fileId);
    const file = await mongoose.connection.db.collection(`${BUCKET_NAME}.files`).findOne({ _id: objectId });

    if (!file) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    const disposition = req.query.download === '1' ? 'attachment' : 'inline';
    const filename = (file.filename || `${fileId}.webp`).replace(/"/g, '');

    res.setHeader('Content-Type', file.contentType || 'application/octet-stream');
    res.setHeader('Content-Length', file.length);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Content-Disposition', `${disposition}; filename="${filename}"`);

    const downloadStream = getBucket().openDownloadStream(objectId);
    downloadStream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Failed to read media file' });
      } else {
        res.end();
      }
    });

    downloadStream.pipe(res);
  } catch (error) {
    console.error('streamWallpaperMedia error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getWallpapers,
  searchWallpapers,
  getByCategory,
  getWallpaperById,
  getCategories,
  streamWallpaperMedia,
};
