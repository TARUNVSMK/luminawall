/**
 * LuminaWall Wallpaper Seed Script
 * Generates and inserts 600 wallpapers into MongoDB
 * Run: node scripts/seedWallpapers.js
 */

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Wallpaper = require('../models/Wallpaper');

// ─── Wallpaper Data Configuration ─────────────────────────────────────────────

const categories = [
  'Nature',
  'Abstract',
  'Architecture',
  'Minimalist',
  'Space',
  'Dark',
  'Anime',
  'Gaming',
  'Technology',
  'Animals',
  'Travel',
  'Art',
];

const resolutions = ['HD', '2K', '4K', '5K', '8K'];
const resolutionWeights = [0.05, 0.1, 0.5, 0.2, 0.15]; // 4K most common

const resolutionDimensions = {
  HD: { width: 1920, height: 1080 },
  '2K': { width: 2560, height: 1440 },
  '4K': { width: 3840, height: 2160 },
  '5K': { width: 5120, height: 2880 },
  '8K': { width: 7680, height: 4320 },
};

// Curated wallpaper data by category
const wallpaperData = {
  Nature: {
    titles: [
      'Misty Forest', 'Emerald Greens', 'Crystal Lake Valley', 'Tranquil Waters',
      'Autumn Serenity', 'Mountain Dawn', 'Whispering Pines', 'Golden Meadow',
      'Sacred Waterfall', 'Tropical Paradise', 'Silent Valley', 'Willow Dreams',
      'Mossy Canopy', 'River Reflection', 'Forest Mist', 'Highland Vista',
      'Coral Sunset', 'Lavender Fields', 'Desert Bloom', 'Tidal Pools',
      'Cherry Blossom Lane', 'Northern Shore', 'Wild Orchid', 'Bamboo Grove',
      'Frozen Lake', 'Sunflower Fields', 'Redwood Cathedral', 'Prairie Winds',
      'Fern Hollow', 'Misty Rapids', 'Alpine Glow', 'Meadow at Dawn',
      'Storm Rolling In', 'Cliffside Vista', 'Pebble Beach', 'Moss & Stone',
      'Rain on Leaves', 'The Green Path', 'Hidden Cove', 'Wildflower Season',
      'Morning Fog', 'Autumn Creek', 'Snowy Peaks', 'Lush Hillside',
      'Twilight Forest', 'Salt Flats', 'Rolling Dunes', 'Coastal Cliffs',
      'The Old Oak', 'Freshwater Spring',
    ],
    tags: ['nature', 'landscape', 'outdoors', 'green', 'serene', 'organic', 'earth'],
    picIds: [15, 29, 37, 62, 75, 97, 119, 138, 142, 160, 163, 167, 176, 184, 190, 202, 214, 233, 247, 257, 263, 270, 281, 290, 305, 312, 324, 339, 356, 371, 385, 399, 414, 427, 441, 453, 466, 478, 492, 504, 517, 529, 541, 553, 566, 578, 590, 603, 616, 628],
  },
  Abstract: {
    titles: [
      'Geometric Void', 'Silver Flow', 'Neon Ripple', 'Liquid Chrome',
      'Plasma Storm', 'Kaleidoscope', 'Morphic Fields', 'Synth Wave',
      'Crystal Fractal', 'Neural Bloom', 'Vortex', 'Prism Break',
      'Fluid Dynamics', 'Quantum Foam', 'Signal Noise', 'Chromatic Shift',
      'Tessellated Dreams', 'Gradient Realm', 'Angular Motion', 'Spectral Drift',
      'Color Fusion', 'Swirling Mass', 'Electric Web', 'Dark Matter',
      'Iridescent Bloom', 'Glass Shatter', 'Vapor Trail', 'Orbital Rings',
      'Holographic Layers', 'Neon Tendrils', 'Digital Rain', 'Waveform',
      'Hyperspace', 'Refraction', 'Binary Stars', 'Data Flow',
      'Circuit Dreams', 'Psychedelic Shift', 'Echo Chamber', 'Mirror World',
      'Particle Field', 'Distortion', 'Light Painting', 'Resonance',
      'Hologram', 'Phase Shift', 'Magnetic Field', 'Aurora Burst',
      'Shattered Glass', 'Dimension Fold',
    ],
    tags: ['abstract', 'digital', 'art', 'colorful', 'geometric', 'modern', 'creative'],
    picIds: [1, 20, 36, 50, 63, 80, 91, 100, 115, 127, 139, 152, 165, 178, 191, 204, 217, 230, 243, 256, 269, 282, 295, 308, 321, 334, 347, 360, 373, 386, 400, 413, 426, 439, 452, 465, 478, 491, 504, 517, 530, 543, 556, 569, 582, 595, 608, 621, 634, 647],
  },
  Architecture: {
    titles: [
      'Neon Cityscape', 'Brutal Lines', 'Glass Towers', 'Midnight Skyline',
      'Cathedral Light', 'Spiral Staircase', 'Urban Geometry', 'The Bridge',
      'Modern Villa', 'Brutalist Block', 'Corridor of Light', 'Infinite Facade',
      'Art Deco Palace', 'Rooftop Tokyo', 'Manhattan Grid', 'Venetian Arches',
      'The Skywalk', 'Desert Palace', 'Colosseum Dusk', 'Floating City',
      'Glass Pyramid', 'Night Market', 'Industrial Loft', 'Terminal One',
      'Ancient Ruins', 'Street Level', 'Penthouse View', 'Gothic Spires',
      'The Atrium', 'Steel Frame', 'Harbor District', 'Roman Forum at Night',
      'Bamboo House', 'Minimalist Villa', 'Sky Bridge', 'Brutalist Tower',
      'The Library', 'Concrete Poetry', 'City Grid', 'Phantom Passage',
      'Infinite Hallway', 'Mirror Tower', 'The Greenhouse', 'Grand Central',
      'Domed City', 'Floating Temple', 'Wire Frame', 'The Cathedral',
      'Urban Canyon', 'Crystal Palace',
    ],
    tags: ['architecture', 'city', 'urban', 'building', 'design', 'structure', 'skyline'],
    picIds: [239, 314, 377, 416, 432, 448, 460, 475, 487, 501, 515, 528, 544, 558, 572, 586, 599, 613, 627, 641, 655, 668, 682, 696, 710, 724, 738, 752, 766, 780, 794, 808, 822, 836, 850, 864, 878, 892, 906, 920, 934, 948, 962, 976, 990, 4, 18, 32, 46, 60],
  },
  Minimalist: {
    titles: [
      'Arctic Silence', 'White Space', 'The Line', 'Zen Garden',
      'Pure Form', 'Still Life', 'Empty Room', 'One Object',
      'Negative Space', 'The Curve', 'Monochrome', 'Simple Geometry',
      'Clean Desk', 'Single Petal', 'Open Sky', 'Flat Horizon',
      'The Circle', 'Breathing Room', 'Quiet Corner', 'Bare Minimum',
      'The Triangle', 'Soft Shadow', 'Muted Palette', 'The Square',
      'Less is More', 'White on White', 'Single Leaf', 'Empty Shore',
      'Minimal House', 'The Dot', 'Sand Ripple', 'Smooth Gradient',
      'Paper Fold', 'One Color', 'Morning Light', 'Clean Lines',
      'The Window', 'Gray Scale', 'Silent Room', 'Open Plane',
      'White Peak', 'The Arch', 'Single Branch', 'Quiet Space',
      'Soft Form', 'The Wall', 'Blank Canvas', 'Zero Point',
      'Clear Path', 'Still Water',
    ],
    tags: ['minimalist', 'clean', 'simple', 'white', 'zen', 'calm', 'pure'],
    picIds: [9, 22, 38, 55, 74, 88, 103, 118, 133, 148, 162, 177, 193, 208, 223, 238, 253, 268, 283, 298, 313, 328, 343, 358, 373, 388, 403, 418, 433, 448, 463, 478, 493, 508, 523, 538, 553, 568, 583, 598, 613, 628, 643, 658, 673, 688, 703, 718, 733, 748],
  },
  Space: {
    titles: [
      'Nebula Dreams', 'Galaxy Core', 'Cosmic Web', 'Stellar Nursery',
      'Black Hole Edge', 'Supernova Echo', 'Deep Space', 'Andromeda',
      'Star Field', 'Milky Way Arc', 'Aurora Cosmos', 'Comet Trail',
      'Planetary Ring', 'Solar Flare', 'Dark Nebula', 'Ion Storm',
      'Gamma Burst', 'Pulsar Glow', 'Void Walker', 'Event Horizon',
      'Red Giant', 'Blue Dwarf', 'Neutron Star', 'Gravity Well',
      'Cosmic Ray', 'Wormhole', 'Dark Energy', 'Quasar Stream',
      'The Expanse', 'Space Drift', 'Constellation Map', 'Binary System',
      'Rogue Planet', 'Moon Rise', 'Saturn Detail', 'Mars Dusk',
      'Jupiter Storm', 'Orbital View', 'Space Station', 'Spacewalk',
      'Exoplanet', 'Ice Giant', 'Magnetic Storm', 'Cosmic Fire',
      'Voyager Route', 'Deep Orbit', 'Star Cluster', 'Nebula Heart',
      'Galactic Bar', 'Photon Cloud',
    ],
    tags: ['space', 'galaxy', 'cosmos', 'stars', 'nebula', 'universe', 'astronomy'],
    picIds: [11, 25, 41, 57, 73, 89, 105, 121, 137, 153, 169, 185, 201, 217, 233, 249, 265, 281, 297, 313, 329, 345, 361, 377, 393, 409, 425, 441, 457, 473, 489, 505, 521, 537, 553, 569, 585, 601, 617, 633, 649, 665, 681, 697, 713, 729, 745, 761, 777, 793],
  },
  Dark: {
    titles: [
      'Midnight Hour', 'Shadow World', 'Black Canvas', 'Obsidian',
      'Abyss', 'Void', 'Dark Side', 'Eclipse',
      'The Darkness', 'Night Crawler', 'Shadow Cast', 'Black Ice',
      'Dark Forest', 'Midnight Storm', 'Black Market', 'Shadow Play',
      'Dark Matter', 'Night Vision', 'Black Hole Sun', 'Shadow Boxing',
      'Dark Alley', 'Midnight Blue', 'Black Rain', 'Shadow Walker',
      'Dark Water', 'Night Hawk', 'Black Pearl', 'Shadow of Doubt',
      'Dark Angel', 'Midnight Express', 'Black Swan', 'Shadow Dancer',
      'Dark Fantasy', 'Night Owl', 'Black Diamond', 'Shadow Box',
      'Dark Soul', 'Midnight Rider', 'Black Sea', 'Shadow Land',
      'Dark Star', 'Night Shift', 'Black Mirror', 'Shadow Work',
      'Dark Horse', 'Midnight Sun', 'Black List', 'Shadow Realm',
      'Dark Arts', 'Night Watch',
    ],
    tags: ['dark', 'night', 'black', 'shadow', 'moody', 'atmospheric', 'gothic'],
    picIds: [7, 23, 39, 55, 71, 87, 103, 119, 135, 151, 167, 183, 199, 215, 231, 247, 263, 279, 295, 311, 327, 343, 359, 375, 391, 407, 423, 439, 455, 471, 487, 503, 519, 535, 551, 567, 583, 599, 615, 631, 647, 663, 679, 695, 711, 727, 743, 759, 775, 791],
  },
  Anime: {
    titles: [
      'Sakura Spirit', 'Samurai Dawn', 'Cyber Tokyo', 'Dragon Sky',
      'Spirit Forest', 'Mecha Storm', 'Moonlit Temple', 'Ninja Shadows',
      'Magic Circle', 'Shrine at Dusk', 'Ancient Portal', 'Sky Ship',
      'Battle Scene', 'Cherry Festival', 'Spirit Realm', 'Katana Edge',
      'Magic Academy', 'Spirit Beast', 'Floating Islands', 'Storm Dragon',
      'Crystal Shrine', 'Fox Spirit', 'Moonrise Village', 'Ancient City',
      'Magic Forest', 'Sea Serpent', 'Cloud Palace', 'Thunder God',
      'Ice Princess', 'Fire Phoenix', 'Shadow Ninja', 'Spirit Garden',
      'Mechanical City', 'Ancient Warrior', 'Star Guardian', 'Moon Rabbit',
      'Dragon Gate', 'Wind Spirit', 'Sacred Tree', 'Battle Angel',
      'Cyber Samurai', 'Dream World', 'Water Dragon', 'Forest Sprite',
      'Thunder Strike', 'Crystal Cave', 'Night Market', 'Spirit Lake',
      'Ancient Magic', 'Starfall',
    ],
    tags: ['anime', 'manga', 'japanese', 'fantasy', 'art', 'illustration', 'digital'],
    picIds: [13, 27, 43, 59, 75, 91, 107, 123, 139, 155, 171, 187, 203, 219, 235, 251, 267, 283, 299, 315, 331, 347, 363, 379, 395, 411, 427, 443, 459, 475, 491, 507, 523, 539, 555, 571, 587, 603, 619, 635, 651, 667, 683, 699, 715, 731, 747, 763, 779, 795],
  },
  Gaming: {
    titles: [
      'Glass Bloom', 'Pixel Quest', 'Boss Arena', 'Open World',
      'Dungeon Deep', 'Space Shooter', 'Racing Neon', 'Battle Royale',
      'Character Select', 'Game Over', 'Level Up', 'Final Boss',
      'Spawn Point', 'Health Bar', 'Secret Level', 'Easter Egg',
      'Achievement Unlocked', 'Loot Drop', 'XP Gain', 'Respawn',
      'The Map', 'Quest Log', 'Inventory Screen', 'Skill Tree',
      'Crafting Table', 'The Forge', 'Dragon Lair', 'Stealth Mode',
      'Speed Run', 'Power Up', 'The Arena', 'Save Point',
      'Checkpoint', 'Loading Screen', 'Cut Scene', 'Side Quest',
      'NPC Village', 'The Castle', 'Portal Room', 'Boss Drop',
      'Legendary Item', 'Rare Find', 'Epic Quest', 'Daily Challenge',
      'Season Pass', 'DLC World', 'Patch Notes', 'Server Farm',
      'Game Jam', 'Beta Test',
    ],
    tags: ['gaming', 'game', 'neon', 'pixels', 'digital', 'retro', 'cyber'],
    picIds: [5, 19, 35, 51, 67, 83, 99, 115, 131, 147, 163, 179, 195, 211, 227, 243, 259, 275, 291, 307, 323, 339, 355, 371, 387, 403, 419, 435, 451, 467, 483, 499, 515, 531, 547, 563, 579, 595, 611, 627, 643, 659, 675, 691, 707, 723, 739, 755, 771, 787],
  },
  Technology: {
    titles: [
      'Circuit Board', 'Data Center', 'Neural Net', 'Binary Code',
      'Server Room', 'Cloud Computing', 'AI Mind', 'Crypto Hash',
      'Network Node', 'Deep Learning', 'Quantum Bit', 'CPU Core',
      'RAM Dump', 'GPU Render', 'Fiber Optic', 'Data Stream',
      'Machine Brain', 'Code Matrix', 'Digital Twin', 'Smart City',
      'IoT Web', 'Edge Computing', 'Blockchain', 'Firmware',
      'Boot Sequence', 'Memory Leak', 'Stack Overflow', 'API Call',
      'HTTP Request', 'SSL Handshake', 'Kernel Panic', 'Segfault',
      'Deploy Pipeline', 'CI/CD Flow', 'Container Ship', 'Kubernetes',
      'Microservices', 'Event Loop', 'Promise Chain', 'Async Await',
      'React Component', 'State Machine', 'Observer Pattern', 'Singleton',
      'Factory Method', 'Repository', 'Unit Test', 'Integration Test',
      'Load Balancer', 'Cache Hit',
    ],
    tags: ['technology', 'tech', 'digital', 'computer', 'code', 'cyber', 'future'],
    picIds: [3, 17, 33, 49, 65, 81, 97, 113, 129, 145, 161, 177, 193, 209, 225, 241, 257, 273, 289, 305, 321, 337, 353, 369, 385, 401, 417, 433, 449, 465, 481, 497, 513, 529, 545, 561, 577, 593, 609, 625, 641, 657, 673, 689, 705, 721, 737, 753, 769, 785],
  },
  Animals: {
    titles: [
      'Arctic Fox', 'Snow Leopard', 'Golden Eagle', 'Blue Whale',
      'Monarch Butterfly', 'Red Panda', 'Gray Wolf', 'Bengal Tiger',
      'Polar Bear', 'Humpback Song', 'Elephant Walk', 'Lion Pride',
      'Cheetah Sprint', 'Orangutan', 'Flamingo Lake', 'Penguin March',
      'Orca Pod', 'Bald Eagle', 'Manta Ray', 'African Wild Dog',
      'Snow Owl', 'Jaguar', 'Grizzly Bear', 'Mountain Goat',
      'Sea Turtle', 'Peacock Display', 'Sloth Hang', 'Capybara',
      'Komodo Dragon', 'Giant Panda', 'Clouded Leopard', 'Narwhal',
      'Mantis Shrimp', 'Axolotl', 'Quokka', 'Okapi',
      'Pangolin', 'Fennec Fox', 'Sumatran Rhino', 'Mountain Gorilla',
      'Amur Leopard', 'Vaquita', 'Tapir', 'Sun Bear',
      'Fishing Cat', 'Binturong', 'Fossa', 'Saiga Antelope',
      'Markhor', 'Pronghorn',
    ],
    tags: ['animals', 'wildlife', 'nature', 'wild', 'fauna', 'beast', 'creature'],
    picIds: [10, 24, 40, 56, 72, 88, 104, 120, 136, 152, 168, 184, 200, 216, 232, 248, 264, 280, 296, 312, 328, 344, 360, 376, 392, 408, 424, 440, 456, 472, 488, 504, 520, 536, 552, 568, 584, 600, 616, 632, 648, 664, 680, 696, 712, 728, 744, 760, 776, 792],
  },
  Travel: {
    titles: [
      'Alps Reflection', 'Santorini Blue', 'Tokyo Streets', 'Machu Picchu',
      'Sahara Dawn', 'Bali Temple', 'Fjord Vista', 'Colosseum Night',
      'Taj Mahal Dusk', 'Havana Color', 'Kyoto Garden', 'Patagonia Wind',
      'Iceland Aurora', 'Petra Treasury', 'Angkor Wat', 'Serengeti',
      'Amazon Canopy', 'Galapagos Shore', 'Himalayan Pass', 'Nile Sunset',
      'Grand Canyon', 'Yellowstone Hot Spring', 'Banff Reflection', 'Maldives Clear',
      'Prague Castle', 'Edinburgh Fog', 'Dubrovnik Walls', 'Cappadocia Balloons',
      'Rice Terraces', 'Guilin Peaks', 'Ha Long Bay', 'Dead Sea Float',
      'Atacama Salt Flat', 'Okavango Delta', 'Lofoten Islands', 'Azores Green',
      'Faroe Cliffs', 'Madagascar Baobab', 'Ethiopian Highlands', 'Borneo Rainforest',
      'Tuscany Hills', 'Scottish Highlands', 'New Zealand Fjord', 'Patagonia Towers',
      'Saharan Stars', 'Gobi Desert', 'Siberian Taiga', 'Alaskan Wild',
      'Peruvian Coast', 'Caribbean Reef',
    ],
    tags: ['travel', 'destination', 'world', 'explore', 'adventure', 'vacation', 'culture'],
    picIds: [16, 30, 46, 62, 78, 94, 110, 126, 142, 158, 174, 190, 206, 222, 238, 254, 270, 286, 302, 318, 334, 350, 366, 382, 398, 414, 430, 446, 462, 478, 494, 510, 526, 542, 558, 574, 590, 606, 622, 638, 654, 670, 686, 702, 718, 734, 750, 766, 782, 798],
  },
  Art: {
    titles: [
      'Oil on Canvas', 'Watercolor Dream', 'Acrylic Pour', 'Ink Wash',
      'Charcoal Study', 'Pastel Sunset', 'Digital Brush', 'Collage',
      'Mixed Media', 'Street Mural', 'Graffiti Art', 'Pop Art',
      'Surreal Landscape', 'Impressionist Garden', 'Cubist Portrait', 'Abstract Expressionism',
      'Art Nouveau', 'Bauhaus Design', 'Dadaism', 'Futurism',
      'Renaissance Detail', 'Baroque Drama', 'Romantic Landscape', 'Gothic Horror',
      'Ukiyo-e', 'Calligraphy', 'Mosaic', 'Stained Glass',
      'Woodcut Print', 'Lithograph', 'Etching', 'Screen Print',
      'Sculpted Form', 'Relief Carving', 'Ceramic Art', 'Glass Blown',
      'Textile Art', 'Fiber Weave', 'Paper Cut', 'Origami Form',
      'Sand Mandala', 'Ice Sculpture', 'Light Installation', 'Sound Visualization',
      'Data Art', 'Generative Design', 'Pixel Art', 'ASCII Art',
      'Glitch Art', 'Vaporwave',
    ],
    tags: ['art', 'creative', 'artistic', 'painting', 'illustration', 'design', 'gallery'],
    picIds: [2, 16, 32, 48, 64, 80, 96, 112, 128, 144, 160, 176, 192, 208, 224, 240, 256, 272, 288, 304, 320, 336, 352, 368, 384, 400, 416, 432, 448, 464, 480, 496, 512, 528, 544, 560, 576, 592, 608, 624, 640, 656, 672, 688, 704, 720, 736, 752, 768, 784],
  },
};

// ─── Helper Functions ──────────────────────────────────────────────────────────

function weightedRandom(items, weights) {
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let random = Math.random() * totalWeight;
  for (let i = 0; i < items.length; i++) {
    random -= weights[i];
    if (random <= 0) return items[i];
  }
  return items[items.length - 1];
}

function generateColor() {
  const colors = [
    '#1a1a2e', '#16213e', '#0f3460', '#e94560', '#533483',
    '#2b8cee', '#00b4d8', '#06d6a0', '#ffd60a', '#ff6b6b',
    '#845ec2', '#d65db1', '#ff9671', '#f9f871', '#008f7a',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Generate wallpaper documents for a category
 */
function generateWallpapersForCategory(category, count) {
  const data = wallpaperData[category];
  const wallpapers = [];

  for (let i = 0; i < count; i++) {
    const title = data.titles[i % data.titles.length];
    const picId = data.picIds[i % data.picIds.length];
    const resolution = weightedRandom(resolutions, resolutionWeights);
    const dims = resolutionDimensions[resolution];

    // Use Picsum Photos for reliable placeholder images
    // Each wallpaper gets a unique image via seed parameter
    const uniqueSeed = picId + i;
    const imageUrl = `https://picsum.photos/seed/${category.toLowerCase()}-${uniqueSeed}/3840/2160`;
    const thumbnailUrl = `https://picsum.photos/seed/${category.toLowerCase()}-${uniqueSeed}/800/500`;

    // Generate 3-5 tags
    const numTags = 3 + Math.floor(Math.random() * 3);
    const shuffledTags = [...data.tags].sort(() => Math.random() - 0.5);
    const tags = shuffledTags.slice(0, numTags);

    // Add some extra descriptive tags
    const extraTags = ['hd', 'wallpaper', 'background', 'desktop', 'premium'];
    tags.push(extraTags[Math.floor(Math.random() * extraTags.length)]);

    // 20% chance of being premium
    const isPremium = Math.random() < 0.2;

    wallpapers.push({
      title: i < data.titles.length ? title : `${title} ${Math.floor(i / data.titles.length) + 2}`,
      imageUrl,
      thumbnailUrl,
      category,
      tags,
      resolution,
      width: dims.width,
      height: dims.height,
      isPremium,
      downloads: Math.floor(Math.random() * 10000),
      views: Math.floor(Math.random() * 50000),
      color: generateColor(),
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Random date in last year
    });
  }

  return wallpapers;
}

// ─── Main Seed Function ────────────────────────────────────────────────────────

async function seedDatabase() {
  try {
    console.log('\n🌱 LuminaWall Database Seeder');
    console.log('━'.repeat(50));

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/luminawall');
    console.log('✅ Connected to MongoDB');

    // Clear existing wallpapers
    const existing = await Wallpaper.countDocuments();
    if (existing > 0) {
      console.log(`⚠️  Found ${existing} existing wallpapers. Clearing...`);
      await Wallpaper.deleteMany({});
      console.log('✅ Cleared existing wallpapers');
    }

    // Generate 600 wallpapers across 12 categories (50 each)
    const wallpapersPerCategory = 50;
    let allWallpapers = [];

    console.log('\n📦 Generating wallpapers...');
    for (const category of categories) {
      const wallpapers = generateWallpapersForCategory(category, wallpapersPerCategory);
      allWallpapers = [...allWallpapers, ...wallpapers];
      console.log(`   ✓ ${category}: ${wallpapers.length} wallpapers`);
    }

    // Shuffle all wallpapers so categories are mixed
    allWallpapers.sort(() => Math.random() - 0.5);

    console.log(`\n💾 Inserting ${allWallpapers.length} wallpapers into MongoDB...`);

    // Insert in batches of 100 for efficiency
    const batchSize = 100;
    for (let i = 0; i < allWallpapers.length; i += batchSize) {
      const batch = allWallpapers.slice(i, i + batchSize);
      await Wallpaper.insertMany(batch, { ordered: false });
      console.log(`   ✓ Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(allWallpapers.length / batchSize)}`);
    }

    // Verify
    const count = await Wallpaper.countDocuments();
    console.log(`\n✅ Successfully seeded ${count} wallpapers!`);

    // Print category breakdown
    console.log('\n📊 Category Breakdown:');
    for (const category of categories) {
      const catCount = await Wallpaper.countDocuments({ category });
      console.log(`   ${category}: ${catCount}`);
    }

    console.log('\n🚀 Database ready! You can now start the server.');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB\n');
    process.exit(0);
  }
}

seedDatabase();
