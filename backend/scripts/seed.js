/**
 * LuminaWall Seed Script
 * Generates and inserts 600 wallpapers into MongoDB.
 * Uses Picsum Photos (https://picsum.photos) for real images - no API key needed.
 *
 * Run: npm run seed
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Wallpaper = require('../models/Wallpaper');
const { buildMongoUri } = require('../config/mongoUri');

const MONGO_URI = buildMongoUri(process.env);

// ─── Data Pools ───────────────────────────────────────────────────────────────

const categories = ['Nature', 'Mountains', 'Ocean', 'Forest', 'Desert', 'Space', 'City', 'Abstract', 'Animals', 'Aerial'];

const resolutions = ['HD', '2K', '4K', '5K', '8K'];
const resolutionWeights = [10, 20, 40, 20, 10]; // weighted distribution

const photographers = [
  'Alex Riviera', 'Sophie Chen', 'Marcus Webb', 'Lena Müller', 'James Okoro',
  'Yuki Tanaka', 'Carlos Mendez', 'Fiona Blake', 'Arjun Patel', 'Nina Voronova',
  'Tom Harrington', 'Aisha Rahman', 'Dmitri Volkov', 'Clara Santos', 'Ben Nakashima',
  'Priya Sharma', 'Luke Anderson', 'Mei Lin', 'Omar Khalil', 'Zoe Williams',
];

const tagsByCategory = {
  Nature:     ['landscape', 'scenic', 'wilderness', 'flora', 'tranquil', 'sunrise', 'sunset', 'golden hour', 'misty', 'lush'],
  Mountains:  ['peaks', 'alpine', 'summit', 'snow-capped', 'rocky', 'hiking', 'elevation', 'dramatic', 'majestic', 'ridge'],
  Ocean:      ['waves', 'coastal', 'beach', 'sea', 'turquoise', 'tropical', 'tide', 'horizon', 'sailing', 'reef'],
  Forest:     ['trees', 'canopy', 'woodland', 'fog', 'moss', 'undergrowth', 'dappled light', 'ancient', 'redwood', 'birch'],
  Desert:     ['sand dunes', 'arid', 'cacti', 'dry', 'golden', 'red rock', 'heat', 'barren', 'mesa', 'oasis'],
  Space:      ['galaxy', 'nebula', 'stars', 'cosmos', 'milky way', 'planets', 'aurora', 'deep space', 'celestial', 'orbit'],
  City:       ['skyline', 'urban', 'night lights', 'architecture', 'street', 'skyscrapers', 'neon', 'bridge', 'downtown', 'aerial'],
  Abstract:   ['geometric', 'color', 'pattern', 'texture', 'minimal', 'gradient', 'fluid', 'fractal', 'digital art', 'vibrant'],
  Animals:    ['wildlife', 'safari', 'predator', 'majestic', 'habitat', 'wild', 'macro', 'endangered', 'bird', 'marine'],
  Aerial:     ['drone', 'birds eye', 'overhead', 'top down', 'landscape', 'geography', 'terrain', 'wide angle', 'panoramic', 'survey'],
};

const titlesByCategory = {
  Nature: [
    'Misty Morning Valley', 'Golden Meadow at Dusk', 'Wildflower Horizon', 'Sunlit Prairie',
    'Enchanted Glade', 'Autumn Whisper', 'Spring Bloom', 'Morning Dew', 'Verdant Plains',
    'Tranquil Basin', 'Emerald Fields', 'The Quiet Earth', 'Nature\'s Canvas',
    'Rolling Countryside', 'Silent Meadow', 'First Light', 'Amber Fields', 'The Open Land',
    'Countryside Calm', 'Pastoral Dream',
  ],
  Mountains: [
    'Snow-Capped Peaks', 'Alpine Majesty', 'The Great Divide', 'Summit at Dawn',
    'Ridge Line Silhouette', 'Rocky Spires', 'Cloud Piercing Peaks', 'Misty Summit',
    'Winter Fortress', 'The High Pass', 'Crystal Peak', 'Granite Giants',
    'Eternal Summits', 'Mountain Kingdom', 'Above the Clouds', 'Alpine Glow',
    'Ice and Stone', 'The Lonely Summit', 'Precipice', 'Where Eagles Soar',
  ],
  Ocean: [
    'Turquoise Tide', 'Wave Crest', 'Coastal Bliss', 'Endless Horizon',
    'Deep Blue Voyage', 'Tropical Shore', 'The Calm Before', 'Pacific Majesty',
    'Sunset on the Sea', 'Caribbean Crystal', 'Tidal Rhythm', 'Ocean\'s Edge',
    'Seafoam Dreams', 'Aquamarine Depth', 'The Open Water', 'Shoreline Serenity',
    'Reef Passage', 'Stormy Waters', 'Mediterranean Gold', 'Cove at Dusk',
  ],
  Forest: [
    'Ancient Canopy', 'Foggy Woods', 'Sunbeam Cathedral', 'Moss-Draped Giants',
    'Forest Corridor', 'Birch Grove Morning', 'Redwood Cathedral', 'Enchanted Grove',
    'The Deep Forest', 'Emerald Tunnel', 'Autumn Forest Floor', 'Cedar Sanctuary',
    'Misty Pines', 'Dappled Light', 'Fern Valley', 'The Old Growth',
    'Woodland Path', 'Forest of Shadows', 'Verdant Hollow', 'The Green Realm',
  ],
  Desert: [
    'Crimson Dunes', 'Desert Star Field', 'The Lone Mesa', 'Sand Sea',
    'Scorched Earth', 'Desert Sunset Fire', 'Ancient Red Rock', 'Sahara Gold',
    'Parched Plains', 'Desert Wind', 'Ochre Horizon', 'Namib at Dawn',
    'Canyon Walls', 'Arroyo at Twilight', 'The Salt Flat', 'Cactus Bloom',
    'Dust Devil Country', 'Wadi Landscape', 'The Empty Quarter', 'Erosion Art',
  ],
  Space: [
    'Nebula Storm', 'Milky Way River', 'Galactic Core', 'Aurora Borealis',
    'Deep Space Pillar', 'Supernova Remnant', 'Saturn\'s Rings', 'Orion Nebula',
    'Star Nursery', 'Cosmic Web', 'Andromeda Rising', 'The Void Between Stars',
    'Planetary Alignment', 'Binary Sunset', 'Stardust Cloud', 'Galaxy Collision',
    'Northern Lights', 'Cosmic Eye', 'The Dark Nebula', 'Solar Prominence',
  ],
  City: [
    'Neon Skyline', 'City After Rain', 'Rooftop Panorama', 'Urban Canyon',
    'Bridge at Night', 'Midnight Metropolis', 'Steel and Glass', 'Morning Commute',
    'The Golden Gate', 'Tokyo Lights', 'London Fog', 'Manhattan Dusk',
    'Shanghai Tower', 'Parisian Rooftops', 'Dubai Pinnacle', 'Chicago Architecture',
    'Hong Kong Harbor', 'Sydney at Night', 'Berlin Modern', 'Seoul Neon',
  ],
  Abstract: [
    'Chromatic Flow', 'Geometric Pulse', 'Liquid Light', 'Fractal Storm',
    'Color Theory', 'Neon Geometry', 'Digital Rain', 'Pixel Dreams',
    'Minimal Lines', 'Wave Interference', 'Holographic Surface', 'Depth Map',
    'Prism Burst', 'Neural Network', 'Data Stream', 'Vector Field',
    'Recursive Pattern', 'Gradient Horizon', 'Tessellation', 'Noise Field',
  ],
  Animals: [
    'Lion\'s Gaze', 'Eagle in Flight', 'Wolf Pack Dusk', 'Leopard Rest',
    'Elephant Migration', 'Whale Song', 'Tiger in Mist', 'Cheetah Sprint',
    'Polar Bear Journey', 'Flamingo Flock', 'Stallion Run', 'Gorilla Portrait',
    'Shark Silhouette', 'Owl at Midnight', 'Bear at Salmon Run', 'Manta Ray Flight',
    'Snow Leopard Path', 'Bison Thunder', 'Peacock Display', 'Fox in Snow',
  ],
  Aerial: [
    'River Delta from Above', 'Farmland Quilt', 'Mountain Range Survey',
    'Coastal Geometry', 'City Grid at Night', 'Glacier Aerial', 'Rainforest Canopy',
    'Sand Dune Patterns', 'Ocean Reef Map', 'Volcanic Landscape', 'River Meanders',
    'Forest Fire Aerial', 'Salt Flat Geometry', 'Flooded Fields', 'Harbor from Above',
    'Canyon Network', 'Ice Flow Patterns', 'Rice Terrace Staircase', 'Cloud Sea',
    'Mountain Pass Aerial',
  ],
};

const dominantColors = {
  Nature:     ['#4a7c59', '#7a9e5f', '#c8b87a', '#8fad6f', '#6b9e80'],
  Mountains:  ['#4a5568', '#6b7280', '#94a3b8', '#8b9bb4', '#c0ccd6'],
  Ocean:      ['#0ea5e9', '#06b6d4', '#22d3ee', '#0284c7', '#38bdf8'],
  Forest:     ['#166534', '#15803d', '#4d7c3d', '#365314', '#3d6b42'],
  Desert:     ['#c2864d', '#d4a06a', '#b8834a', '#c9944e', '#a87641'],
  Space:      ['#1e1b4b', '#312e81', '#4338ca', '#7c3aed', '#0f172a'],
  City:       ['#334155', '#475569', '#1e293b', '#374151', '#6b7280'],
  Abstract:   ['#7c3aed', '#db2777', '#0ea5e9', '#d97706', '#16a34a'],
  Animals:    ['#78350f', '#92400e', '#b45309', '#ca8a04', '#6b7280'],
  Aerial:     ['#155e75', '#164e63', '#1e40af', '#1d4ed8', '#065f46'],
};

const resolutionDimensions = {
  HD:  { w: 1920, h: 1080 },
  '2K': { w: 2560, h: 1440 },
  '4K': { w: 3840, h: 2160 },
  '5K': { w: 5120, h: 2880 },
  '8K': { w: 7680, h: 4320 },
};

// ─── Helper Functions ─────────────────────────────────────────────────────────

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function weightedResolution() {
  const total = resolutionWeights.reduce((a, b) => a + b, 0);
  let rand = Math.random() * total;
  for (let i = 0; i < resolutions.length; i++) {
    rand -= resolutionWeights[i];
    if (rand <= 0) return resolutions[i];
  }
  return '4K';
}

function randomTags(category, count = 3) {
  const pool = tagsByCategory[category] || [];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function randomColor(category) {
  const colors = dominantColors[category] || ['#334155'];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Picsum provides stable images by seed ID (1–1084)
// We map our 600 wallpapers to different Picsum IDs
function buildImageUrls(picsumId, width, height) {
  return {
    imageUrl: `https://picsum.photos/id/${picsumId}/${width}/${height}`,
    thumbnailUrl: `https://picsum.photos/id/${picsumId}/800/500`,
  };
}

// ─── Generate 600 Wallpapers ──────────────────────────────────────────────────

function generateWallpapers() {
  const wallpapers = [];
  // We'll cycle through picsum IDs 1–1000, skipping known-broken ones
  const brokenIds = new Set([86, 97, 105, 139, 148, 150, 205, 207, 224, 226, 245, 246, 262, 285, 286, 298]);
  const validIds = [];
  for (let i = 1; i <= 1000; i++) {
    if (!brokenIds.has(i)) validIds.push(i);
  }

  // Shuffle for variety
  validIds.sort(() => Math.random() - 0.5);

  let picsumIndex = 0;

  // Distribute 600 wallpapers evenly across 10 categories (60 each)
  for (const category of categories) {
    const titles = titlesByCategory[category];

    for (let i = 0; i < 60; i++) {
      const resolution = weightedResolution();
      const dims = resolutionDimensions[resolution];
      const picsumId = validIds[picsumIndex % validIds.length];
      picsumIndex++;

      const { imageUrl, thumbnailUrl } = buildImageUrls(picsumId, dims.w, dims.h);
      const titleBase = titles[i % titles.length];
      const suffix = i >= titles.length ? ` ${Math.floor(i / titles.length) + 1}` : '';

      wallpapers.push({
        title: titleBase + suffix,
        imageUrl,
        thumbnailUrl,
        category,
        tags: randomTags(category, Math.floor(Math.random() * 3) + 2),
        resolution,
        width: dims.w,
        height: dims.h,
        isPremium: Math.random() < 0.25, // 25% premium
        photographer: randomFrom(photographers),
        color: randomColor(category),
        views: Math.floor(Math.random() * 50000),
        downloads: Math.floor(Math.random() * 10000),
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
      });
    }
  }

  return wallpapers;
}

// ─── Main Seed Function ───────────────────────────────────────────────────────

async function seed() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected');

    console.log('🗑️  Clearing existing wallpapers...');
    await Wallpaper.deleteMany({});

    console.log('🌱 Generating 600 wallpapers...');
    const wallpapers = generateWallpapers();

    console.log('💾 Inserting into database...');
    await Wallpaper.insertMany(wallpapers, { ordered: false });

    const count = await Wallpaper.countDocuments();
    console.log(`✅ Successfully seeded ${count} wallpapers!`);

    // Log distribution
    const dist = await Wallpaper.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    console.log('\n📊 Category Distribution:');
    dist.forEach((d) => console.log(`   ${d._id}: ${d.count}`));

    const resDist = await Wallpaper.aggregate([
      { $group: { _id: '$resolution', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    console.log('\n📐 Resolution Distribution:');
    resDist.forEach((d) => console.log(`   ${d._id}: ${d.count}`));

  } catch (error) {
    console.error('❌ Seed failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

seed();
