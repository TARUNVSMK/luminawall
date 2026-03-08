const MIME_EXTENSION_MAP = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/heic': '.heic',
  'image/heif': '.heic',
};

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'wallpaper';
}

function sanitizeFileName(value) {
  return String(value || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function getPathTail(value) {
  if (!value) return '';

  try {
    const url = new URL(value, window.location.origin);
    return decodeURIComponent(url.pathname.split('/').pop() || '');
  } catch {
    return decodeURIComponent(
      String(value)
        .split('/')
        .pop()
        ?.split('?')[0]
        ?.split('#')[0] || ''
    );
  }
}

function getExtension(value) {
  const match = /(\.[a-z0-9]+)$/i.exec(value || '');
  return match ? match[1].toLowerCase() : '';
}

function getBlobExtension(blob) {
  return MIME_EXTENSION_MAP[blob?.type] || '';
}

function stripExtension(value) {
  const extension = getExtension(value);
  if (!extension) return value || '';
  return String(value).slice(0, -extension.length);
}

function isGenericFileName(value) {
  const normalized = stripExtension(String(value || ''))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return true;

  return (
    /^\d+(?:\s*\(\d+\))?$/.test(normalized) ||
    /^(?:img|image|wallpaper)[-_ ]?\d+(?:\s*\(\d+\))?$/.test(normalized)
  );
}

export function getWallpaperDownloadName(wallpaper, blob) {
  const originalName = sanitizeFileName(
    wallpaper?.downloadFileName ||
      wallpaper?.sourcePath?.split('/')?.pop() ||
      getPathTail(wallpaper?.imageUrl)
  );

  const extension =
    getExtension(originalName) ||
    getBlobExtension(blob) ||
    getExtension(getPathTail(wallpaper?.imageUrl)) ||
    '.jpg';

  if (originalName && getExtension(originalName) && !isGenericFileName(originalName)) {
    return originalName;
  }

  const titleName = sanitizeFileName(wallpaper?.title);
  if (titleName) {
    return `${titleName}${extension}`;
  }

  return `${slugify(wallpaper?.title || wallpaper?._id)}${extension}`;
}

export async function downloadWallpaper(wallpaper) {
  if (!wallpaper?.imageUrl) {
    throw new Error('Wallpaper image is unavailable');
  }

  const response = await fetch(wallpaper.imageUrl);
  if (!response.ok) {
    throw new Error(`Download failed with status ${response.status}`);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const fileName = getWallpaperDownloadName(wallpaper, blob);
  const link = document.createElement('a');

  link.href = objectUrl;
  link.download = fileName;
  link.rel = 'noopener';

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

  return fileName;
}
