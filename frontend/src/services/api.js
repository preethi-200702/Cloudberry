const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/+$/,
  ''
);

export const TOKEN_STORAGE_KEY = 'cloudberry_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

/**
 * Centralized JSON fetch helper that attaches the JWT token when available
 * and throws a descriptive Error when the API returns a non-2xx response.
 */
export async function apiRequest(endpoint, { method = 'GET', body, token, headers = {} } = {}) {
  const authToken = token ?? getStoredToken();
  const requestHeaders = { ...headers };

  if (body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (authToken) {
    requestHeaders.Authorization = `Bearer ${authToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Unable to reach the server. Please check your connection and try again.');
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  getMe: (token) => apiRequest('/auth/me', { token }),
};

export const userApi = {
  getPublicProfile: (userId) => apiRequest(`/users/${userId}`),
  updateMyProfile: (payload) => apiRequest('/users/me', { method: 'PUT', body: payload }),
};

export const blogApi = {
  getPublished: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, value);
      }
    });
    const query = searchParams.toString();
    return apiRequest(`/blogs${query ? `?${query}` : ''}`);
  },
  getMyBlogs: (status) => apiRequest(`/blogs/my${status ? `?status=${status}` : ''}`),
  getById: (id) => apiRequest(`/blogs/${id}`),
  create: (payload) => apiRequest('/blogs', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/blogs/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/blogs/${id}`, { method: 'DELETE' }),
};

export const commentApi = {
  getForBlog: (blogId) => apiRequest(`/comments/blog/${blogId}`),
  create: (blogId, content) =>
    apiRequest(`/comments/blog/${blogId}`, { method: 'POST', body: { content } }),
  update: (commentId, content) =>
    apiRequest(`/comments/${commentId}`, { method: 'PUT', body: { content } }),
  remove: (commentId) => apiRequest(`/comments/${commentId}`, { method: 'DELETE' }),
};
