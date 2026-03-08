const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
};

let supabaseAdmin = null;

function getSupabaseUrl() {
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
}

function getSupabaseServiceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}

function getStorageBucketName() {
  return (process.env.SUPABASE_STORAGE_BUCKET || 'wallpapers').trim();
}

function getStorageFolder() {
  return (process.env.SUPABASE_STORAGE_FOLDER || 'library').replace(/^\/+|\/+$/g, '');
}

function getSupabaseAdmin() {
  if (supabaseAdmin) return supabaseAdmin;

  const supabaseUrl = getSupabaseUrl();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing Supabase configuration. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  }

  supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return supabaseAdmin;
}

function getContentType(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

async function ensureBucket() {
  const client = getSupabaseAdmin();
  const bucketName = getStorageBucketName();
  const { data: buckets, error: listError } = await client.storage.listBuckets();

  if (listError) {
    throw new Error(`Failed to list Supabase buckets: ${listError.message}`);
  }

  const existingBucket = (buckets || []).find((bucket) => bucket.name === bucketName);
  if (existingBucket) {
    if (existingBucket.public === false) {
      throw new Error(`Supabase bucket "${bucketName}" exists but is not public. This app expects a public bucket.`);
    }
    return existingBucket;
  }

  const { data, error } = await client.storage.createBucket(bucketName, {
    public: true,
    fileSizeLimit: '50MB',
    allowedMimeTypes: Object.values(MIME_TYPES),
  });

  if (error) {
    throw new Error(`Failed to create Supabase bucket "${bucketName}": ${error.message}`);
  }

  return data;
}

async function uploadFile({ buffer, filePath, storagePath, cacheControl = '31536000' }) {
  const client = getSupabaseAdmin();
  const bucketName = getStorageBucketName();
  const contentType = getContentType(filePath);

  const { error } = await client.storage.from(bucketName).upload(storagePath, buffer, {
    contentType,
    cacheControl,
    upsert: true,
  });

  if (error) {
    throw new Error(`Failed to upload ${storagePath} to Supabase: ${error.message}`);
  }

  const { data } = client.storage.from(bucketName).getPublicUrl(storagePath);
  if (!data?.publicUrl) {
    throw new Error(`Failed to resolve public URL for ${storagePath}`);
  }

  return {
    bucket: bucketName,
    path: storagePath,
    publicUrl: data.publicUrl,
    contentType,
  };
}

async function removeFiles(storagePaths) {
  const uniquePaths = [...new Set((storagePaths || []).filter(Boolean))];
  if (uniquePaths.length === 0) return;

  const client = getSupabaseAdmin();
  const bucketName = getStorageBucketName();

  for (let index = 0; index < uniquePaths.length; index += 100) {
    const batch = uniquePaths.slice(index, index + 100);
    const { error } = await client.storage.from(bucketName).remove(batch);

    if (error) {
      throw new Error(`Failed to delete Supabase objects: ${error.message}`);
    }
  }
}

module.exports = {
  ensureBucket,
  getContentType,
  getStorageBucketName,
  getStorageFolder,
  getSupabaseAdmin,
  uploadFile,
  removeFiles,
};
