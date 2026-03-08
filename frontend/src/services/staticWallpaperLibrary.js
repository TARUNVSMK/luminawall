const LIBRARY_URL = '/wallpaper-library/wallpapers.json';

let libraryPromise = null;

function createApiResponse(payload) {
  return { data: payload };
}

function createApiError(status, message) {
  const error = new Error(message);
  error.response = {
    status,
    data: {
      success: false,
      message,
    },
  };
  return error;
}

async function loadLibrary() {
  if (!libraryPromise) {
    libraryPromise = fetch(LIBRARY_URL, { cache: 'force-cache' })
      .then(async (response) => {
        if (!response.ok) {
          throw createApiError(response.status, 'Failed to load wallpaper library');
        }

        const payload = await response.json();
        const wallpapers = Array.isArray(payload) ? payload : payload.wallpapers;
        return Array.isArray(wallpapers) ? wallpapers : [];
      })
      .then((wallpapers) =>
        [...wallpapers].sort((left, right) => {
          const leftTime = new Date(left.createdAt || 0).getTime();
          const rightTime = new Date(right.createdAt || 0).getTime();
          return rightTime - leftTime;
        })
      );
  }

  return libraryPromise;
}

function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags;
  if (typeof tags === 'string') {
    return tags.split(',').map((value) => value.trim()).filter(Boolean);
  }

  return [];
}

function applyFilters(wallpapers, params = {}) {
  const tags = normalizeTags(params.tags).map((value) => value.toLowerCase());

  return wallpapers.filter((wallpaper) => {
    if (params.category && wallpaper.category !== params.category) return false;
    if (params.resolution && wallpaper.resolution !== params.resolution) return false;
    if (params.isPremium !== undefined && params.isPremium !== null) {
      const premiumValue = params.isPremium === true || params.isPremium === 'true';
      if (premiumValue !== wallpaper.isPremium) return false;
    }
    if (tags.length > 0) {
      const wallpaperTags = (wallpaper.tags || []).map((value) => value.toLowerCase());
      if (!tags.some((tag) => wallpaperTags.includes(tag))) return false;
    }

    return true;
  });
}

function buildPagination(totalItems, currentPage, limit) {
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);

  return {
    current: currentPage,
    page: currentPage,
    total: totalPages,
    totalPages,
    count: Math.min(limit, Math.max(totalItems - (currentPage - 1) * limit, 0)),
    totalItems,
    hasNext: currentPage < totalPages,
    hasPrev: currentPage > 1,
  };
}

function paginate(wallpapers, page = 1, limit = 20) {
  const currentPage = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
  const start = (currentPage - 1) * pageSize;
  const data = wallpapers.slice(start, start + pageSize);
  const pagination = buildPagination(wallpapers.length, currentPage, pageSize);

  pagination.count = data.length;

  return { data, pagination };
}

function matchesQuery(wallpaper, query) {
  const haystack = [
    wallpaper.title,
    wallpaper.category,
    wallpaper.photographer,
    ...(wallpaper.tags || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(query.toLowerCase());
}

export const staticWallpaperAPI = {
  async getAll(params = {}) {
    const wallpapers = await loadLibrary();
    const filtered = applyFilters(wallpapers, params);
    const { data, pagination } = paginate(filtered, params.page, params.limit);

    return createApiResponse({
      success: true,
      data,
      pagination,
    });
  },

  async getById(id) {
    const wallpapers = await loadLibrary();
    const wallpaper = wallpapers.find((entry) => entry._id === id);

    if (!wallpaper) {
      throw createApiError(404, 'Wallpaper not found');
    }

    return createApiResponse({
      success: true,
      data: wallpaper,
    });
  },

  async search(params = {}) {
    const query = String(params.q || '').trim();
    if (!query) {
      throw createApiError(400, 'Search query is required');
    }

    const wallpapers = await loadLibrary();
    const filtered = applyFilters(wallpapers, params).filter((wallpaper) => matchesQuery(wallpaper, query));
    const { data, pagination } = paginate(filtered, params.page, params.limit);

    return createApiResponse({
      success: true,
      query,
      data,
      pagination,
    });
  },

  async getByCategory(category, params = {}) {
    const wallpapers = await loadLibrary();
    const filtered = applyFilters(wallpapers, { ...params, category });
    const { data, pagination } = paginate(filtered, params.page, params.limit);

    return createApiResponse({
      success: true,
      category,
      data,
      pagination,
    });
  },

  async getCategories() {
    const wallpapers = await loadLibrary();
    const counts = wallpapers.reduce((accumulator, wallpaper) => {
      if (!wallpaper.category) return accumulator;
      accumulator.set(wallpaper.category, (accumulator.get(wallpaper.category) || 0) + 1);
      return accumulator;
    }, new Map());

    const data = [...counts.entries()]
      .map(([name, count]) => ({ _id: name, count }))
      .sort((left, right) => right.count - left.count || left._id.localeCompare(right._id));

    return createApiResponse({
      success: true,
      data,
    });
  },
};
