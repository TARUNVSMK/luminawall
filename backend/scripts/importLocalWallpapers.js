require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const fs = require('fs/promises');
const path = require('path');
const mongoose = require('mongoose');
const sharp = require('sharp');

const Wallpaper = require('../models/Wallpaper');
const User = require('../models/User');
const { buildMongoUri } = require('../config/mongoUri');
const { BUCKET_NAME } = require('../utils/gridfs');
const {
  ensureBucket,
  getStorageBucketName,
  getStorageFolder,
  removeFiles,
  uploadFile,
} = require('../utils/supabaseStorage');

const DEFAULT_IMPORT_DIR = 'D:\\wallpaper';
const MONGO_URI = buildMongoUri(process.env);
const SUPPORTED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic']);
const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'background',
  'copy',
  'com',
  'desktop',
  'for',
  'hd',
  'imgur',
  'of',
  'paper',
  'pc',
  'the',
  'uhd',
  'wallpaper',
  'wallpapers',
  'wallpaperflare',
  'wallpapersden',
]);

const CATEGORY_RULES = [
  { name: 'Anime', keywords: ['anime', 'goku', 'naruto', 'tanjiro', 'zenitsu', 'dragon', 'manga', 'demon', 'reyna'] },
  { name: 'Gaming', keywords: ['game', 'gaming', 'valorant', 'witcher', 'cyberpunk', 'rainbow', 'mk3', 'watch', 'dogs', 'xbox', 'playstation'] },
  { name: 'Cars', keywords: ['car', 'cars', 'bmw', 'ferrari', 'lamborghini', 'porsche', 'mustang', 'supra'] },
  { name: 'Nature', keywords: ['nature', 'mountain', 'mountains', 'forest', 'ocean', 'sea', 'sunset', 'landscape', 'tree', 'trees', 'river', 'flower', 'desert', 'waves', 'switzerland'] },
  { name: 'Abstract', keywords: ['abstract', 'pattern', 'texture', 'gradient', 'polygon', 'shapes', 'spiral', 'neon', 'glow', 'amoled', 'macro'] },
  { name: 'Tech', keywords: ['windows', 'ubuntu', 'apple', 'acer', 'razer', 'linux', 'programmer', 'wwdc', 'mac'] },
  { name: 'Movies', keywords: ['venom', 'deadpool', 'superman', 'batman', 'disney', 'spongebob', 'tom', 'jerry', 'star', 'wars'] },
  { name: 'Space', keywords: ['space', 'cosmos', 'galaxy', 'moon', 'starry', 'stars', 'nebula'] },
  { name: 'Animals', keywords: ['tiger', 'lion', 'wolf', 'fox', 'bird', 'peacock', 'whale'] },
  { name: 'Spiritual', keywords: ['buddha', 'shiva', 'adiyogi', 'temple'] },
  { name: 'Minimal', keywords: ['minimal', 'minimalist'] },
];

function toTitleCase(value) {
  return value
    .split(' ')
    .filter(Boolean)
    .map((word) => {
      if (/^\d+$/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function normalizeName(value) {
  return value
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b\d{3,}x\d{3,}\b/gi, ' ')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter((token) => token && !STOP_WORDS.has(token) && !/^\d+$/.test(token) && !/^\d+x\d+$/.test(token));
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function deriveTitle(fileName, index) {
  const normalized = normalizeName(path.parse(fileName).name);
  if (!normalized || /^\d+$/.test(normalized)) {
    return `Wallpaper ${index}`;
  }

  return toTitleCase(normalized);
}

function deriveCategory(relativePath, tokens) {
  const dirName = path.dirname(relativePath);
  if (dirName && dirName !== '.') {
    const folderName = path.basename(dirName).trim();
    if (folderName) return toTitleCase(normalizeName(folderName));
  }

  let winner = 'General';
  let highestScore = 0;

  for (const rule of CATEGORY_RULES) {
    const score = rule.keywords.reduce((count, keyword) => count + (tokens.includes(keyword) ? 1 : 0), 0);
    if (score > highestScore) {
      highestScore = score;
      winner = rule.name;
    }
  }

  return winner;
}

function deriveTags(tokens, category) {
  const uniqueTokens = [...new Set(tokens)].slice(0, 6);
  if (category && category !== 'General') {
    const categoryToken = category.toLowerCase();
    if (!uniqueTokens.includes(categoryToken)) {
      uniqueTokens.unshift(categoryToken);
    }
  }

  return uniqueTokens.slice(0, 8);
}

function deriveResolution(width, height) {
  const longEdge = Math.max(width || 0, height || 0);
  const shortEdge = Math.min(width || 0, height || 0);

  if (longEdge >= 7680 || shortEdge >= 4320) return '8K';
  if (longEdge >= 5120 || shortEdge >= 2880) return '5K';
  if (longEdge >= 3840 || shortEdge >= 2160) return '4K';
  if (longEdge >= 2560 || shortEdge >= 1440) return '2K';
  return 'HD';
}

function rgbToHex(color) {
  if (!color) return '#334155';
  return `#${[color.r, color.g, color.b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function getOrientedDimensions(metadata) {
  const width = metadata.width || 0;
  const height = metadata.height || 0;
  const rotatedOrientations = new Set([5, 6, 7, 8]);

  if (rotatedOrientations.has(metadata.orientation)) {
    return { width: height, height: width };
  }

  return { width, height };
}

function buildStoragePath(relativePath, fileName) {
  const folder = getStorageFolder();
  const relativeDir = path.dirname(relativePath);
  const segments = [
    folder,
    ...relativeDir
      .split(path.sep)
      .map((segment) => slugify(segment))
      .filter(Boolean),
    fileName,
  ].filter(Boolean);

  return segments.join('/');
}

async function listFiles(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) return listFiles(fullPath);
      return fullPath;
    })
  );

  return nested.flat();
}

async function clearExistingData() {
  const existingWallpapers = await Wallpaper.find({}, { storageProvider: 1, storagePath: 1, thumbnailStoragePath: 1 }).lean();
  const supabasePaths = existingWallpapers
    .filter((wallpaper) => wallpaper.storageProvider === 'supabase' || wallpaper.storagePath || wallpaper.thumbnailStoragePath)
    .flatMap((wallpaper) => [wallpaper.storagePath, wallpaper.thumbnailStoragePath])
    .filter(Boolean);

  if (supabasePaths.length > 0) {
    console.log(`Removing ${supabasePaths.length} Supabase objects...`);
    await removeFiles(supabasePaths);
  }

  await Wallpaper.deleteMany({});
  await User.updateMany({}, { $set: { favorites: [] } });
  await mongoose.connection.db.collection(`${BUCKET_NAME}.files`).deleteMany({});
  await mongoose.connection.db.collection(`${BUCKET_NAME}.chunks`).deleteMany({});
}

async function importWallpapers() {
  const sourceDir = path.resolve(process.argv[2] || process.env.WALLPAPER_IMPORT_DIR || DEFAULT_IMPORT_DIR);
  const skipped = [];
  const documents = [];

  console.log(`Import source: ${sourceDir}`);
  await fs.access(sourceDir);
  await ensureBucket();

  const allFiles = await listFiles(sourceDir);
  const imageFiles = allFiles
    .filter((filePath) => SUPPORTED_EXTENSIONS.has(path.extname(filePath).toLowerCase()))
    .sort((left, right) => left.localeCompare(right));

  console.log(`Found ${imageFiles.length} supported image files`);
  console.log(`Supabase bucket: ${getStorageBucketName()}`);

  for (let index = 0; index < imageFiles.length; index += 1) {
    const filePath = imageFiles[index];
    const relativePath = path.relative(sourceDir, filePath);

    try {
      const sourceBuffer = await fs.readFile(filePath);
      const transformer = sharp(sourceBuffer, { failOn: 'none', limitInputPixels: false }).rotate();
      const metadata = await transformer.metadata();
      const stats = await transformer.stats();
      const { width, height } = getOrientedDimensions(metadata);

      if (!width || !height) {
        throw new Error('missing dimensions');
      }

      const title = deriveTitle(path.basename(filePath), index + 1);
      const tokens = tokenize(`${relativePath} ${title}`);
      const category = deriveCategory(relativePath, tokens);
      const tags = deriveTags(tokens, category);
      const resolution = deriveResolution(width, height);
      const slugBase = slugify(title) || `wallpaper-${index + 1}`;
      const extension = path.extname(filePath).toLowerCase();
      const objectName = `${String(index + 1).padStart(4, '0')}-${slugBase}${extension}`;
      const storagePath = buildStoragePath(relativePath, objectName);
      const createdAt = (await fs.stat(filePath)).mtime;

      const uploaded = await uploadFile({
        buffer: sourceBuffer,
        filePath,
        storagePath,
      });

      documents.push({
        title,
        imageUrl: uploaded.publicUrl,
        imageFileId: null,
        thumbnailUrl: uploaded.publicUrl,
        thumbnailFileId: null,
        storageProvider: 'supabase',
        storageBucket: uploaded.bucket,
        storagePath: uploaded.path,
        thumbnailStoragePath: uploaded.path,
        category,
        tags,
        resolution,
        width,
        height,
        isPremium: resolution === '5K' || resolution === '8K',
        downloads: 0,
        views: 0,
        photographer: 'Local Library',
        color: rgbToHex(stats.dominant),
        sourcePath: relativePath.replace(/\\/g, '/'),
        createdAt,
        updatedAt: createdAt,
      });

      if ((index + 1) % 25 === 0 || index === imageFiles.length - 1) {
        console.log(`Processed ${index + 1}/${imageFiles.length}`);
      }
    } catch (error) {
      skipped.push({ filePath: relativePath, reason: error.message });
    }
  }

  if (documents.length === 0) {
    throw new Error('No wallpapers could be imported from the folder');
  }

  await Wallpaper.insertMany(documents, { ordered: false });

  const byCategory = await Wallpaper.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
  ]);

  console.log(`Imported ${documents.length} wallpapers into MongoDB`);
  console.log(`Skipped ${skipped.length} files`);
  byCategory.forEach((entry) => console.log(`  ${entry._id}: ${entry.count}`));

  if (skipped.length > 0) {
    console.log('Skipped files:');
    skipped.slice(0, 20).forEach((entry) => console.log(`  ${entry.filePath} -> ${entry.reason}`));
    if (skipped.length > 20) {
      console.log(`  ...and ${skipped.length - 20} more`);
    }
  }
}

async function run() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected');

    console.log('Clearing existing wallpapers and storage references...');
    await clearExistingData();

    await importWallpapers();
  } catch (error) {
    console.error('Import failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

run();
