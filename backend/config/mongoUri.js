const DEFAULT_LOCAL_URI = 'mongodb://localhost:27017/luminawall';

function buildMongoUri(env = process.env) {
  if (env.MONGO_URI) return env.MONGO_URI;
  if (env.MONGODB_URI) return env.MONGODB_URI;

  const host = env.MONGO_CLUSTER_HOST;
  if (!host) return DEFAULT_LOCAL_URI;

  const dbName = env.MONGO_DB_NAME || 'luminawall';
  const query = env.MONGO_OPTIONS || 'retryWrites=true&w=majority&appName=LuminaWall';
  const username = env.MONGO_USERNAME ? encodeURIComponent(env.MONGO_USERNAME) : '';
  const password = env.MONGO_PASSWORD ? encodeURIComponent(env.MONGO_PASSWORD) : '';
  const credentials = username ? `${username}${password ? `:${password}` : ''}@` : '';

  return `mongodb+srv://${credentials}${host}/${dbName}?${query}`;
}

module.exports = {
  DEFAULT_LOCAL_URI,
  buildMongoUri,
};
