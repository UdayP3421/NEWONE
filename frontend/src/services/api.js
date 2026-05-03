const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
export const TOKEN_KEY = 'token';
const LEGACY_TOKEN_KEY = 'love_album_token';
export const USER_KEY = 'love_album_user';

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_KEY) || window.localStorage.getItem(LEGACY_TOKEN_KEY);
}

function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  return window.atob(padded);
}

export function decodeJwt(token) {
  if (!token) {
    return null;
  }

  try {
    const [, payload] = token.split('.');
    return payload ? JSON.parse(decodeBase64Url(payload)) : null;
  } catch {
    return null;
  }
}

export function getRoleFromJwt(token) {
  return decodeJwt(token)?.role || null;
}

async function readErrorMessage(response) {
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json') || contentType.includes('application/problem+json')) {
    const error = await response.json().catch(() => null);
    return error?.detail || error?.message || error?.title || error?.error;
  }

  const text = await response.text().catch(() => '');
  return text || response.statusText;
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await readErrorMessage(response);
    if (response.status === 401 || response.status === 403) {
      throw new Error(message || 'Authentication required');
    }
    throw new Error(message || 'Request failed');
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function saveAuthSession(authResponse) {
  if (!authResponse.accessToken) {
    return;
  }
  const tokenPayload = decodeJwt(authResponse.accessToken);
  const savedUser = {
    id: authResponse.userId || tokenPayload?.sub,
    email: authResponse.email || tokenPayload?.email,
    role: tokenPayload?.role || authResponse.role,
    status: authResponse.status,
    expiresAt: authResponse.expiresAt,
  };
  window.localStorage.setItem(TOKEN_KEY, authResponse.accessToken);
  window.localStorage.removeItem(LEGACY_TOKEN_KEY);
  window.localStorage.setItem(USER_KEY, JSON.stringify(savedUser));
  return savedUser;
}

export function saveUserSession(user) {
  if (!user) {
    return null;
  }
  const current = getSavedUser() || {};
  const nextUser = { ...current, ...user };
  window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  return nextUser;
}

export function getSavedUser() {
  try {
    return JSON.parse(window.localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(LEGACY_TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function hasAuthToken() {
  return Boolean(getStoredToken());
}

export function normalizeImage(image) {
  const createdAt = image.createdAt ? new Date(image.createdAt) : null;
  const safeDate = createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt : null;
  const url = image.secureUrl || image.url || '';
  const title = image.originalFilename || image.publicId || 'Uploaded image';
  const captionParts = [image.ownerEmail, image.format?.toUpperCase(), image.contentType].filter(Boolean);
  const sourceHeight = Number(image.height);

  return {
    ...image,
    url,
    title,
    caption: captionParts.join(' - ') || 'Uploaded to your album',
    date: safeDate ? safeDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently uploaded',
    height: Number.isFinite(sourceHeight) && sourceHeight > 0 ? Math.min(Math.max(sourceHeight, 360), 720) : 520,
    sizeLabel: image.sizeBytes ? `${(image.sizeBytes / 1024 / 1024).toFixed(2)} MB` : 'Unknown size',
  };
}

export const authApi = {
  signup: (payload) => request('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
};

export const userApi = {
  me: () => request('/api/users/me'),
  updateMe: (payload) => request('/api/users/me', { method: 'PATCH', body: JSON.stringify(payload) }),
  listAll: () => request('/api/users'),
  available: () => request('/api/users/available'),
};

export const adminApi = {
  listUsers: () => request('/api/admin/users'),
  approveUser: (id) => request(`/api/admin/approve/${id}`, { method: 'PUT' }),
  rejectUser: (id) => request(`/api/admin/reject/${id}`, { method: 'PUT' }),
};

export const connectionApi = {
  list: () => request('/api/connections'),
  request: (receiverId) => request('/api/connections/request', { method: 'POST', body: JSON.stringify({ receiverId }) }),
  accept: (id) => request(`/api/connections/accept/${id}`, { method: 'PUT' }),
  reject: (id) => request(`/api/connections/reject/${id}`, { method: 'PUT' }),
};

export const imageApi = {
  listMine: async () => (await request('/api/images')).map(normalizeImage),
  upload: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return normalizeImage(await request('/api/images', { method: 'POST', body: formData }));
  },
  delete: (id) => request(`/api/images/${id}`, { method: 'DELETE' }),
  listAll: async () => (await request('/api/images/admin/all')).map(normalizeImage),
};
