const mongoose = require('mongoose');

const BUCKET_NAME = 'wallpaperMedia';

const getBucket = () => {
  if (!mongoose.connection.db) {
    throw new Error('MongoDB connection is not ready');
  }

  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: BUCKET_NAME,
  });
};

module.exports = {
  BUCKET_NAME,
  getBucket,
};
