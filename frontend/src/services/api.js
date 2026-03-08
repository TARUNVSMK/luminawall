import axios from 'axios';
import { staticWallpaperAPI } from './staticWallpaperLibrary';

const api = axios.create({
  baseURL: import.meta.env.PROD ? '/.netlify/functions/api' : '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('luminawall_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('luminawall_token');
      localStorage.removeItem('luminawall_user');
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

const wallpaperSource = import.meta.env.VITE_WALLPAPER_SOURCE || (import.meta.env.PROD ? 'static' : 'api');
const isStaticMode = wallpaperSource === 'static';
const STATIC_USERS_KEY = 'luminawall_static_users';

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

function readStaticUsers() {
  try {
    const payload = JSON.parse(localStorage.getItem(STATIC_USERS_KEY) || '[]');
    return Array.isArray(payload) ? payload : [];
  } catch {
    return [];
  }
}

function writeStaticUsers(users) {
  localStorage.setItem(STATIC_USERS_KEY, JSON.stringify(users));
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizeUsername(value) {
  return String(value || '').trim();
}

function createStaticToken(userId) {
  return `static-user-${userId}`;
}

function createSessionUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    favorites: Array.isArray(user.favorites) ? user.favorites : [],
    createdAt: user.createdAt,
  };
}

function persistSessionUser(user) {
  localStorage.setItem('luminawall_user', JSON.stringify(createSessionUser(user)));
}

function getCurrentStaticUser() {
  const savedUser = localStorage.getItem('luminawall_user');
  const token = localStorage.getItem('luminawall_token');

  if (!savedUser || !token) {
    throw createApiError(401, 'Please sign in to continue');
  }

  let sessionUser;
  try {
    sessionUser = JSON.parse(savedUser);
  } catch {
    localStorage.removeItem('luminawall_token');
    localStorage.removeItem('luminawall_user');
    throw createApiError(401, 'Please sign in to continue');
  }

  const users = readStaticUsers();
  const user = users.find((entry) => entry.id === sessionUser?.id);

  if (!user) {
    localStorage.removeItem('luminawall_token');
    localStorage.removeItem('luminawall_user');
    throw createApiError(401, 'Please sign in to continue');
  }

  return { users, user };
}

function updateStaticUser(users, nextUser) {
  const updatedUsers = users.map((entry) => (entry.id === nextUser.id ? nextUser : entry));
  writeStaticUsers(updatedUsers);
  persistSessionUser(nextUser);
  return updatedUsers;
}

function generateStaticUserId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `static-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

const staticAuthAPI = {
  async register(data) {
    const username = normalizeUsername(data?.username);
    const email = normalizeEmail(data?.email);
    const password = String(data?.password || '');

    if (!username || !email || !password) {
      throw createApiError(400, 'Please provide username, email, and password');
    }

    const users = readStaticUsers();
    const existingUser = users.find(
      (entry) => entry.email === email || entry.username.toLowerCase() === username.toLowerCase()
    );

    if (existingUser) {
      const field = existingUser.email === email ? 'Email' : 'Username';
      throw createApiError(409, `${field} is already taken`);
    }

    const newUser = {
      id: generateStaticUserId(),
      username,
      email,
      password,
      favorites: [],
      createdAt: new Date().toISOString(),
    };

    writeStaticUsers([...users, newUser]);

    return createApiResponse({
      success: true,
      message: 'Account created successfully',
      token: createStaticToken(newUser.id),
      user: createSessionUser(newUser),
    });
  },

  async login(data) {
    const identifier = String(data?.identifier || '').trim();
    const password = String(data?.password || '');

    if (!identifier || !password) {
      throw createApiError(400, 'Please provide email/username and password');
    }

    const normalizedIdentifier = identifier.toLowerCase();
    const user = readStaticUsers().find(
      (entry) => entry.email === normalizedIdentifier || entry.username.toLowerCase() === normalizedIdentifier
    );

    if (!user || user.password !== password) {
      throw createApiError(401, 'Invalid credentials');
    }

    return createApiResponse({
      success: true,
      message: 'Logged in successfully',
      token: createStaticToken(user.id),
      user: createSessionUser(user),
    });
  },

  async getMe() {
    const { user } = getCurrentStaticUser();

    return createApiResponse({
      success: true,
      user: createSessionUser(user),
    });
  },
};

const staticFavoritesAPI = {
  async getAll(params = {}) {
    const { user } = getCurrentStaticUser();
    const page = Math.max(parseInt(params.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(params.limit, 10) || 20, 1), 50);
    const favoriteIds = [...(user.favorites || [])].reverse();
    const wallpapers = (
      await Promise.all(
        favoriteIds.map(async (wallpaperId) => {
          try {
            const res = await staticWallpaperAPI.getById(wallpaperId);
            return res.data.data;
          } catch {
            return null;
          }
        })
      )
    ).filter(Boolean);

    const totalItems = wallpapers.length;
    const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
    const start = (page - 1) * limit;
    const data = wallpapers.slice(start, start + limit);

    return createApiResponse({
      success: true,
      data,
      pagination: {
        current: page,
        page,
        total: totalPages,
        totalPages,
        count: data.length,
        totalItems,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  },

  async add(wallpaperId) {
    await staticWallpaperAPI.getById(wallpaperId);

    const { users, user } = getCurrentStaticUser();
    if (user.favorites.includes(wallpaperId)) {
      throw createApiError(400, 'Already in favorites');
    }

    const nextUser = {
      ...user,
      favorites: [...user.favorites, wallpaperId],
    };

    updateStaticUser(users, nextUser);

    return createApiResponse({
      success: true,
      message: 'Added to favorites',
      favorites: nextUser.favorites,
    });
  },

  async remove(wallpaperId) {
    const { users, user } = getCurrentStaticUser();
    const nextUser = {
      ...user,
      favorites: user.favorites.filter((favoriteId) => favoriteId !== wallpaperId),
    };

    updateStaticUser(users, nextUser);

    return createApiResponse({
      success: true,
      message: 'Removed from favorites',
      favorites: nextUser.favorites,
    });
  },
};

export const authAPI = {
  register: (data) => (isStaticMode ? staticAuthAPI.register(data) : api.post('/auth/register', data)),
  login: (data) => (isStaticMode ? staticAuthAPI.login(data) : api.post('/auth/login', data)),
  getMe: () => (isStaticMode ? staticAuthAPI.getMe() : api.get('/auth/me')),
};

export const wallpaperAPI =
  wallpaperSource === 'static'
    ? staticWallpaperAPI
    : {
        getAll: (params = {}) => api.get('/wallpapers', { params }),
        getById: (id) => api.get(`/wallpapers/${id}`),
        search: (params = {}) => api.get('/wallpapers/search', { params }),
        getByCategory: (category, params = {}) => api.get(`/wallpapers/category/${category}`, { params }),
        getCategories: () => api.get('/wallpapers/categories/list'),
      };

export const favoritesAPI = {
  getAll: (params = {}) => (isStaticMode ? staticFavoritesAPI.getAll(params) : api.get('/favorites', { params })),
  add: (wallpaperId) => (isStaticMode ? staticFavoritesAPI.add(wallpaperId) : api.post(`/favorites/${wallpaperId}`)),
  remove: (wallpaperId) => (isStaticMode ? staticFavoritesAPI.remove(wallpaperId) : api.delete(`/favorites/${wallpaperId}`)),
};

export default api;
