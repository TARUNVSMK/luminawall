require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const mongoose = require('mongoose');

const WallpaperModel = require('../models/Wallpaper');
const UserModel = require('../models/User');
const { BUCKET_NAME } = require('../utils/gridfs');
const { buildMongoUri, DEFAULT_LOCAL_URI } = require('../config/mongoUri');

const COLLECTIONS_TO_COPY = [
  `${BUCKET_NAME}.files`,
  `${BUCKET_NAME}.chunks`,
  'wallpapers',
  'users',
];

function buildTargetMongoUri(env = process.env, cliUri = process.argv[2]) {
  if (cliUri) return cliUri;
  if (env.TARGET_MONGO_URI) return env.TARGET_MONGO_URI;
  if (env.TARGET_MONGODB_URI) return env.TARGET_MONGODB_URI;

  const host = env.TARGET_MONGO_CLUSTER_HOST;
  if (!host) return null;

  return buildMongoUri({
    MONGO_USERNAME: env.TARGET_MONGO_USERNAME,
    MONGO_PASSWORD: env.TARGET_MONGO_PASSWORD,
    MONGO_CLUSTER_HOST: host,
    MONGO_DB_NAME: env.TARGET_MONGO_DB_NAME || 'luminawall',
    MONGO_OPTIONS: env.TARGET_MONGO_OPTIONS || 'retryWrites=true&w=majority&appName=LuminaWall',
  });
}

async function copyCollection(sourceDb, targetDb, collectionName, batchSize = 200) {
  const sourceCollection = sourceDb.collection(collectionName);
  const targetCollection = targetDb.collection(collectionName);
  const total = await sourceCollection.countDocuments();

  await targetCollection.deleteMany({});

  if (total === 0) {
    console.log(`Copied ${collectionName}: 0 documents`);
    return;
  }

  const cursor = sourceCollection.find({});
  let batch = [];
  let inserted = 0;

  while (await cursor.hasNext()) {
    batch.push(await cursor.next());

    if (batch.length >= batchSize) {
      await targetCollection.insertMany(batch, { ordered: false });
      inserted += batch.length;
      console.log(`Copied ${collectionName}: ${inserted}/${total}`);
      batch = [];
    }
  }

  if (batch.length > 0) {
    await targetCollection.insertMany(batch, { ordered: false });
    inserted += batch.length;
  }

  console.log(`Copied ${collectionName}: ${inserted}/${total}`);
}

async function ensureIndexes(targetConnection) {
  const TargetWallpaper = targetConnection.model('Wallpaper', WallpaperModel.schema);
  const TargetUser = targetConnection.model('User', UserModel.schema);

  await TargetWallpaper.syncIndexes();
  await TargetUser.syncIndexes();
  await targetConnection.db.collection(`${BUCKET_NAME}.files`).createIndex({ filename: 1, uploadDate: 1 });
  await targetConnection.db.collection(`${BUCKET_NAME}.chunks`).createIndex({ files_id: 1, n: 1 }, { unique: true });
}

async function run() {
  let sourceConnection;
  let targetConnection;

  try {
    const sourceMongoUri = process.env.SOURCE_MONGO_URI || buildMongoUri(process.env);
    const targetMongoUri = buildTargetMongoUri(process.env, process.argv[2]);

    if (!targetMongoUri) {
      throw new Error(
        'Missing remote MongoDB target. Provide TARGET_MONGO_URI or TARGET_MONGO_CLUSTER_HOST with target credentials.'
      );
    }

    if (sourceMongoUri === targetMongoUri) {
      throw new Error('Source and target MongoDB URIs are identical. Refusing to migrate into the same database.');
    }

    if (sourceMongoUri === DEFAULT_LOCAL_URI) {
      console.log('Source MongoDB: local luminawall database');
    } else {
      console.log('Source MongoDB: custom URI from environment');
    }
    console.log('Target MongoDB: remote URI provided');

    sourceConnection = await mongoose.createConnection(sourceMongoUri).asPromise();
    targetConnection = await mongoose.createConnection(targetMongoUri).asPromise();

    for (const collectionName of COLLECTIONS_TO_COPY) {
      await copyCollection(sourceConnection.db, targetConnection.db, collectionName);
    }

    await ensureIndexes(targetConnection);
    console.log('Remote migration completed successfully');
  } catch (error) {
    console.error('Remote migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (sourceConnection) await sourceConnection.close();
    if (targetConnection) await targetConnection.close();
  }
}

run();
