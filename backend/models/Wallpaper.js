const mongoose = require('mongoose');

const WallpaperSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
    },
    imageFileId: {
      type: mongoose.Schema.Types.ObjectId,
      index: true,
      default: null,
    },
    thumbnailUrl: {
      type: String,
      required: true,
    },
    thumbnailFileId: {
      type: mongoose.Schema.Types.ObjectId,
      index: true,
      default: null,
    },
    storageProvider: {
      type: String,
      enum: ['gridfs', 'supabase', 'static'],
      default: 'supabase',
      index: true,
    },
    storageBucket: {
      type: String,
      default: null,
    },
    storagePath: {
      type: String,
      default: null,
      index: true,
    },
    thumbnailStoragePath: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    resolution: {
      type: String,
      enum: ['HD', '2K', '4K', '5K', '8K'],
      required: true,
      index: true,
    },
    width: { type: Number },
    height: { type: Number },
    isPremium: {
      type: Boolean,
      default: false,
      index: true,
    },
    downloads: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    photographer: {
      type: String,
      default: 'Unknown',
    },
    color: {
      type: String,
      default: '#334155', // dominant color for placeholder
    },
    sourcePath: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Text index for search
WallpaperSchema.index({ title: 'text', tags: 'text', photographer: 'text' });

// Compound index for category + resolution filtering
WallpaperSchema.index({ category: 1, resolution: 1, isPremium: 1 });

module.exports = mongoose.model('Wallpaper', WallpaperSchema);
